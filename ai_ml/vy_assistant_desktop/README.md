# Vy-Inspired AI Desktop Assistant

A Windows-based AI desktop assistant that interprets natural language commands to automate tasks across applications with a minimalist floating interface similar to Vercept's Vy.

![Vy-inspired interface](attached_assets/Screenshot%202025-05-08%20155214.png)

## Features

- **Minimalist floating search bar** similar to Vy's interface
- **Natural language command interpretation** using OpenAI's GPT-4o model
- **Desktop automation** (mouse movements, clicks, keyboard input)
- **Cross-application integration** without requiring additional licenses
- **Application control** (open, close applications)
- **Information retrieval** and virtual actions (calculations, weather, translations)

## Requirements

- Windows operating system
- Python 3.8+
- OpenAI API key with available quota
- Required Python packages:
  - openai
  - pyautogui
  - pillow
  - keyboard

## Getting Started

1. Ensure Python is installed on your system
2. Clone this repository
3. Install required packages:
   ```
   pip install openai pyautogui pillow keyboard
   ```
4. Set your OpenAI API key as an environment variable:
   ```
   # Windows
   set OPENAI_API_KEY=your_api_key_here
   
   # macOS/Linux
   export OPENAI_API_KEY=your_api_key_here
   ```
   Alternatively, you'll be prompted to enter the API key when you run the application

5. Run the assistant:
   ```
   python minimal_interface.py
   ```

## Usage

1. The floating search bar appears at the top of your screen
2. Type your command and press Enter or click the green "↑" button
3. Results appear in a popup below the search bar

### Example Commands

- **Open applications:** "Open Notepad"
- **Take screenshots:** "Take a screenshot and save it to my desktop"
- **System control:** "Increase system volume"
- **Mouse automation:** "Move the mouse to position x=500, y=300"
- **Keyboard input:** "Type 'Hello, world!'"
- **Information retrieval:** "Tell me about Python programming"
- **Calculations:** "Calculate the square root of 144 plus 25"
- **Virtual actions:** "What's the weather in New York?"

## Creating an Executable (.exe)

To create a standalone executable, use PyInstaller:

1. Install PyInstaller:
   ```
   pip install pyinstaller
   ```

2. Create the executable:
   ```
   pyinstaller --onefile --windowed minimal_interface.py
   ```

3. Find the executable in the `dist` folder

## Security Note

This application can control your mouse and keyboard, which can be potentially dangerous if misused. Always review and confirm actions before executing them.

## Credit

Inspired by Vercept's Vy AI desktop assistant.