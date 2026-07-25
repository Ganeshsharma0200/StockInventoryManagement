"""
Scheduler module for AI Desktop Assistant.
Handles scheduling tasks and running them at specified times.
"""
import os
import time
import logging
import threading
import datetime
from typing import Dict, Any, List, Optional, Callable, Union
import json
import re

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class SchedulerModule:
    """Scheduler module for running tasks at specified times."""
    
    def __init__(self, memory_module):
        """
        Initialize the scheduler module.
        
        Args:
            memory_module: The memory module instance for storing and retrieving tasks
        """
        self.memory_module = memory_module
        self.running = False
        self.scheduler_thread = None
        
        # Dictionary to store registered callback functions
        self.callbacks = {}
        
        logger.info("Scheduler module initialized")
    
    def start(self) -> bool:
        """
        Start the scheduler.
        
        Returns:
            True if started successfully, False otherwise
        """
        if self.running:
            logger.warning("Scheduler is already running")
            return False
        
        self.running = True
        self.scheduler_thread = threading.Thread(target=self._scheduler_loop, daemon=True)
        self.scheduler_thread.start()
        
        logger.info("Scheduler started")
        return True
    
    def stop(self) -> bool:
        """
        Stop the scheduler.
        
        Returns:
            True if stopped successfully, False otherwise
        """
        if not self.running:
            logger.warning("Scheduler is not running")
            return False
        
        self.running = False
        if self.scheduler_thread:
            self.scheduler_thread.join(timeout=1.0)
            self.scheduler_thread = None
        
        logger.info("Scheduler stopped")
        return True
    
    def is_running(self) -> bool:
        """
        Check if the scheduler is running.
        
        Returns:
            True if running, False otherwise
        """
        return self.running
    
    def _scheduler_loop(self) -> None:
        """Main scheduler loop that checks for and runs scheduled tasks."""
        logger.debug("Scheduler loop started")
        
        while self.running:
            try:
                # Get all scheduled tasks
                tasks = self.memory_module.get_scheduled_tasks()
                
                # Check each task
                for task in tasks:
                    if not task["enabled"]:
                        continue
                    
                    # Check if the task should run now
                    if self._should_run_task(task):
                        # Update last run time
                        self.memory_module.update_task_last_run(task["id"])
                        
                        # Run the task
                        self._run_task(task)
                
                # Sleep for a bit to avoid high CPU usage
                # Check every 10 seconds
                time.sleep(10)
                
            except Exception as e:
                logger.error(f"Error in scheduler loop: {str(e)}")
                time.sleep(30)  # Sleep longer after an error
    
    def _should_run_task(self, task: Dict[str, Any]) -> bool:
        """
        Check if a task should run now based on its schedule.
        
        Args:
            task: The task dictionary
            
        Returns:
            True if the task should run now, False otherwise
        """
        # Get the current time
        now = datetime.datetime.now()
        
        # Get the task's schedule
        schedule = task["schedule"]
        
        # Get the last run time
        last_run_str = task["last_run"]
        if last_run_str:
            try:
                last_run = datetime.datetime.strptime(last_run_str, "%Y-%m-%d %H:%M:%S")
            except ValueError:
                logger.warning(f"Invalid last run time format for task {task['id']}: {last_run_str}")
                last_run = None
        else:
            last_run = None
        
        # Parse the schedule
        if schedule.startswith("every "):
            # Format: "every X minutes/hours/days"
            match = re.match(r"every (\d+) (minute|minutes|hour|hours|day|days)", schedule)
            if match:
                amount = int(match.group(1))
                unit = match.group(2)
                
                # Calculate the next run time
                if not last_run:
                    return True  # Never run before, run now
                
                if unit in ["minute", "minutes"]:
                    next_run = last_run + datetime.timedelta(minutes=amount)
                elif unit in ["hour", "hours"]:
                    next_run = last_run + datetime.timedelta(hours=amount)
                elif unit in ["day", "days"]:
                    next_run = last_run + datetime.timedelta(days=amount)
                else:
                    logger.warning(f"Unknown time unit for task {task['id']}: {unit}")
                    return False
                
                # Check if it's time to run
                return now >= next_run
        
        elif schedule.startswith("at "):
            # Format: "at HH:MM"
            match = re.match(r"at (\d{1,2}):(\d{2})", schedule)
            if match:
                hour = int(match.group(1))
                minute = int(match.group(2))
                
                # Create a datetime for today at the specified time
                today_run_time = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
                
                # Check if we've already run today
                if last_run and last_run.date() == now.date() and last_run.time() >= today_run_time.time():
                    return False
                
                # Check if it's past the run time for today
                return now >= today_run_time
        
        elif schedule.startswith("on "):
            # Format: "on Monday/Tuesday/etc at HH:MM"
            match = re.match(r"on (\w+) at (\d{1,2}):(\d{2})", schedule)
            if match:
                day_name = match.group(1).lower()
                hour = int(match.group(2))
                minute = int(match.group(3))
                
                # Map day names to numbers (0 = Monday, 6 = Sunday)
                day_map = {
                    "monday": 0, "tuesday": 1, "wednesday": 2, "thursday": 3,
                    "friday": 4, "saturday": 5, "sunday": 6
                }
                
                if day_name not in day_map:
                    logger.warning(f"Unknown day name for task {task['id']}: {day_name}")
                    return False
                
                day_number = day_map[day_name]
                
                # Check if today is the right day
                if now.weekday() != day_number:
                    return False
                
                # Create a datetime for today at the specified time
                today_run_time = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
                
                # Check if we've already run today
                if last_run and last_run.date() == now.date() and last_run.time() >= today_run_time.time():
                    return False
                
                # Check if it's past the run time for today
                return now >= today_run_time
        
        elif schedule.startswith("after "):
            # Format: "after idle for X minutes"
            match = re.match(r"after idle for (\d+) (minute|minutes)", schedule)
            if match:
                # This is a bit tricky, we'd need to track system idle time
                # For now, we'll just return False
                logger.warning(f"Idle time scheduling not yet implemented for task {task['id']}")
                return False
        
        # If we get here, we don't understand the schedule format
        logger.warning(f"Unknown schedule format for task {task['id']}: {schedule}")
        return False
    
    def _run_task(self, task: Dict[str, Any]) -> None:
        """
        Run a scheduled task.
        
        Args:
            task: The task dictionary
        """
        task_name = task["task_name"]
        command = task["command"]
        
        logger.info(f"Running scheduled task: {task_name}")
        
        try:
            # Check if there's a registered callback for this task
            if task_name in self.callbacks:
                callback = self.callbacks[task_name]
                callback(task)
            else:
                # Default action: add the command to the command history
                # and let the main loop process it next time
                self.memory_module.add_command_to_history(
                    command=command,
                    action_type="scheduled",
                    result_summary=f"Scheduled task: {task_name}"
                )
                
                # Also set a flag in the session context to indicate
                # that there's a command to process
                self.memory_module.set_session_context("pending_command", command)
            
            logger.info(f"Scheduled task completed: {task_name}")
            
        except Exception as e:
            logger.error(f"Error running scheduled task {task_name}: {str(e)}")
    
    def add_task(self, task_name: str, command: str, schedule: str) -> bool:
        """
        Add a new scheduled task.
        
        Args:
            task_name: The name of the task
            command: The command to execute
            schedule: The schedule expression (e.g., "every 30 minutes", "at 14:00")
            
        Returns:
            True if added successfully, False otherwise
        """
        return self.memory_module.add_scheduled_task(task_name, command, schedule)
    
    def register_callback(self, task_name: str, callback: Callable[[Dict[str, Any]], None]) -> None:
        """
        Register a callback function for a specific task.
        
        Args:
            task_name: The name of the task
            callback: The callback function to call when the task runs
        """
        self.callbacks[task_name] = callback
        logger.debug(f"Callback registered for task: {task_name}")
    
    def get_tasks(self) -> List[Dict[str, Any]]:
        """
        Get all scheduled tasks.
        
        Returns:
            List of task dictionaries
        """
        return self.memory_module.get_scheduled_tasks()
    
    def enable_task(self, task_id: int) -> bool:
        """
        Enable a scheduled task.
        
        Args:
            task_id: The ID of the task
            
        Returns:
            True if enabled successfully, False otherwise
        """
        return self.memory_module.enable_disable_task(task_id, True)
    
    def disable_task(self, task_id: int) -> bool:
        """
        Disable a scheduled task.
        
        Args:
            task_id: The ID of the task
            
        Returns:
            True if disabled successfully, False otherwise
        """
        return self.memory_module.enable_disable_task(task_id, False)