"""
Multi-step task executor for AI Desktop Assistant.
Breaks complex commands into sequences of individual steps.
"""
import logging
import time
import json
from typing import Dict, Any, List, Optional, Tuple, Callable
from threading import Thread, Event
import queue
from openai import OpenAI

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class MultiStepExecutor:
    """Module for executing complex multi-step tasks."""
    
    def __init__(self, api_key: str, command_executor: Callable[[Dict[str, Any]], Dict[str, Any]]):
        """
        Initialize the multi-step executor.
        
        Args:
            api_key: OpenAI API key
            command_executor: Function to execute individual commands
        """
        self.openai_client = OpenAI(api_key=api_key)
        self.command_executor = command_executor
        self.current_execution = None
        self.execution_thread = None
        self.stop_event = Event()
        self.result_queue = queue.Queue()
        
        logger.info("Multi-step executor initialized")
    
    def break_down_task(self, task_description: str) -> Dict[str, Any]:
        """
        Break down a complex task into individual steps.
        
        Args:
            task_description: Description of the complex task
            
        Returns:
            Dictionary with steps and metadata
        """
        logger.info(f"Breaking down task: {task_description}")
        
        try:
            # Create the prompt for breaking down the task
            system_prompt = """
            You are an expert at breaking down complex tasks into simple, executable steps.
            Your job is to convert a high-level task description into a sequence of specific commands.
            
            Each step should be a single, atomic action that can be executed by the AI Desktop Assistant.
            
            Respond with a JSON object containing:
            1. "steps": An array of command objects, where each command has:
               - "action_type": The type of action (automation, system, vision, etc.)
               - "command": The specific command to execute
               - "parameters": Parameters for the command
               - "description": Human-readable description of the step
            2. "task_metadata": Information about the task, including:
               - "estimated_duration": Estimated time to complete (in seconds)
               - "success_criteria": How to determine if the task was successful
               - "fallback": What to do if the task fails
            
            Be specific, precise, and ensure steps are in logical order.
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Break down this task into specific steps: {task_description}"}
                ],
                response_format={"type": "json_object"},
                temperature=0.2,
                max_tokens=2000
            )
            
            # Parse the response
            content = response.choices[0].message.content
            
            if content:
                task_breakdown = json.loads(content)
                
                # Validate the breakdown
                if "steps" not in task_breakdown or not isinstance(task_breakdown["steps"], list):
                    return {
                        "success": False,
                        "message": "Invalid task breakdown format - missing steps array"
                    }
                
                # Add task description to the result
                task_breakdown["task_description"] = task_description
                
                logger.info(f"Task broken down into {len(task_breakdown['steps'])} steps")
                
                return {
                    "success": True,
                    "message": f"Task broken down into {len(task_breakdown['steps'])} steps",
                    "task_breakdown": task_breakdown
                }
            else:
                return {
                    "success": False,
                    "message": "Failed to break down task - empty response"
                }
        
        except Exception as e:
            logger.error(f"Error breaking down task: {str(e)}")
            return {
                "success": False,
                "message": f"Error breaking down task: {str(e)}"
            }
    
    def execute_task(self, task_breakdown: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute a multi-step task.
        
        Args:
            task_breakdown: Dictionary with steps and metadata from break_down_task
            
        Returns:
            Dictionary with execution results
        """
        # Check if there's already a task running
        if self.current_execution and self.execution_thread and self.execution_thread.is_alive():
            return {
                "success": False,
                "message": "Another task is already running"
            }
        
        # Validate the task breakdown
        if not isinstance(task_breakdown, dict) or "steps" not in task_breakdown:
            return {
                "success": False,
                "message": "Invalid task breakdown format"
            }
        
        steps = task_breakdown.get("steps", [])
        if not steps:
            return {
                "success": False,
                "message": "No steps to execute"
            }
        
        # Create task execution info
        self.current_execution = {
            "task_breakdown": task_breakdown,
            "current_step": 0,
            "step_results": [],
            "status": "starting",
            "start_time": time.time()
        }
        
        # Clear the stop event
        self.stop_event.clear()
        
        # Clear the result queue
        while not self.result_queue.empty():
            self.result_queue.get()
        
        # Start the execution thread
        self.execution_thread = Thread(target=self._execute_task_thread, daemon=True)
        self.execution_thread.start()
        
        # Return immediately with status
        return {
            "success": True,
            "message": f"Started executing task with {len(steps)} steps",
            "task_id": id(task_breakdown),
            "status": "started",
            "step_count": len(steps)
        }
    
    def _execute_task_thread(self) -> None:
        """Execute the task in a background thread."""
        if not self.current_execution:
            logger.error("No current execution found in thread")
            return
        
        task_breakdown = self.current_execution["task_breakdown"]
        steps = task_breakdown.get("steps", [])
        
        self.current_execution["status"] = "running"
        
        try:
            # Execute each step
            for i, step in enumerate(steps):
                # Check if we should stop
                if self.stop_event.is_set():
                    self.current_execution["status"] = "stopped"
                    logger.info("Task execution stopped by user")
                    
                    # Put result in the queue
                    self.result_queue.put({
                        "success": False,
                        "message": "Task execution stopped by user",
                        "task_id": id(task_breakdown),
                        "steps_completed": i,
                        "step_count": len(steps),
                        "step_results": self.current_execution["step_results"]
                    })
                    
                    return
                
                # Update current step
                self.current_execution["current_step"] = i
                
                # Log step execution
                logger.info(f"Executing step {i + 1}/{len(steps)}: {step.get('description', 'Unknown step')}")
                
                # Execute the step
                step_result = self.command_executor(step)
                
                # Record the result
                self.current_execution["step_results"].append({
                    "step": step,
                    "result": step_result,
                    "timestamp": time.time()
                })
                
                # Check if the step failed
                if not step_result.get("success", False):
                    self.current_execution["status"] = "failed"
                    logger.warning(f"Step {i + 1} failed: {step_result.get('message', 'Unknown error')}")
                    
                    # Try to handle the failure based on task metadata
                    fallback = task_breakdown.get("task_metadata", {}).get("fallback")
                    if fallback:
                        logger.info(f"Executing fallback: {fallback}")
                        # TODO: Implement fallback execution
                    
                    # Put result in the queue
                    self.result_queue.put({
                        "success": False,
                        "message": f"Task failed at step {i + 1}: {step_result.get('message', 'Unknown error')}",
                        "task_id": id(task_breakdown),
                        "failed_step": i,
                        "steps_completed": i,
                        "step_count": len(steps),
                        "step_results": self.current_execution["step_results"]
                    })
                    
                    return
                
                # Short pause between steps for stability
                time.sleep(0.5)
            
            # All steps completed successfully
            self.current_execution["status"] = "completed"
            execution_time = time.time() - self.current_execution["start_time"]
            
            logger.info(f"Task completed successfully in {execution_time:.2f} seconds")
            
            # Put result in the queue
            self.result_queue.put({
                "success": True,
                "message": f"Task completed successfully in {execution_time:.2f} seconds",
                "task_id": id(task_breakdown),
                "steps_completed": len(steps),
                "step_count": len(steps),
                "execution_time": execution_time,
                "step_results": self.current_execution["step_results"]
            })
        
        except Exception as e:
            # Handle unexpected exceptions
            self.current_execution["status"] = "error"
            logger.error(f"Error during task execution: {str(e)}")
            
            # Put result in the queue
            self.result_queue.put({
                "success": False,
                "message": f"Error during task execution: {str(e)}",
                "task_id": id(task_breakdown),
                "steps_completed": self.current_execution["current_step"],
                "step_count": len(steps),
                "step_results": self.current_execution["step_results"]
            })
    
    def get_execution_status(self) -> Dict[str, Any]:
        """
        Get the status of the current task execution.
        
        Returns:
            Dictionary with execution status
        """
        if not self.current_execution:
            return {
                "success": False,
                "message": "No task execution in progress",
                "status": "none"
            }
        
        # Check if there's a result available
        try:
            result = self.result_queue.get_nowait()
            
            # Clear the current execution if it's completed or failed
            if result.get("success") or result.get("status") in ["completed", "failed", "stopped", "error"]:
                self.current_execution = None
            
            return result
        except queue.Empty:
            # No result yet, return current status
            task_breakdown = self.current_execution.get("task_breakdown", {})
            steps = task_breakdown.get("steps", [])
            current_step = self.current_execution.get("current_step", 0)
            status = self.current_execution.get("status", "unknown")
            
            return {
                "success": True,
                "message": f"Task execution in progress - Step {current_step + 1}/{len(steps)}",
                "task_id": id(task_breakdown),
                "current_step": current_step,
                "step_count": len(steps),
                "status": status,
                "elapsed_time": time.time() - self.current_execution.get("start_time", time.time())
            }
    
    def stop_execution(self) -> Dict[str, Any]:
        """
        Stop the current task execution.
        
        Returns:
            Dictionary with stop result
        """
        if not self.current_execution or not self.execution_thread or not self.execution_thread.is_alive():
            return {
                "success": False,
                "message": "No task execution in progress"
            }
        
        # Set the stop event
        self.stop_event.set()
        
        # Wait a moment for the thread to notice
        time.sleep(0.5)
        
        return {
            "success": True,
            "message": "Task execution stop requested"
        }
    
    def is_task_running(self) -> bool:
        """
        Check if a task is currently running.
        
        Returns:
            True if a task is running, False otherwise
        """
        return (self.current_execution is not None and 
                self.execution_thread is not None and 
                self.execution_thread.is_alive())