# Vy AI Desktop Assistant for Windows

A Windows-based AI desktop assistant that interprets natural language commands to automate tasks across applications.

## Features

- **Minimalist Floating Interface**: Clean, unobtrusive search bar similar to Vercept's Vy
- **Natural Language Understanding**: Process commands like "open Chrome and go to Gmail" or "take a screenshot of this window"
- **Multi-language Support**: Understand commands in multiple languages
- **Command Ambiguity Detection**: Asks clarifying questions if your intent is unclear
- **Custom Trigger Phrases**: Customize activation phrases like "Hey Vy" or create your own
- **Command Learning**: Adapts based on your feedback and corrections
- **Visual Preview**: Shows what will change before taking action
- **Cross-application Automation**: Works across your entire Windows system
- **Human-like Typing**: Simulates natural keyboard input to avoid triggering bot detection
- **Undo Support**: Easily reverse previous actions if needed
- **Privacy-focused**: All processing happens locally when possible, with sensitive data never stored

## Installation

### Option 1: Download the Executable (Recommended)

1. Download the latest release from the [Releases page](https://github.com/yourusername/vy-assistant/releases)
2. Extract the ZIP file to a folder of your choice
3. Run `Vy_AI_Assistant.exe`

### Option 2: Build from Source

#### Prerequisites

- Python 3.9 or higher
- Windows 10 or higher

#### Setup

1. Clone this repository:
   ```
   git clone https://github.com/yourusername/vy-assistant.git
   cd vy-assistant
   ```

2. Install required packages:
   ```
   pip install -r requirements.txt
   ```

3. Run the build script to create an executable:
   ```
   python build_windows_exe.py
   ```
   
4. Find the compiled executable in the `dist` folder

### OpenAI API Key

Vy requires an OpenAI API key to function. You can:

1. Set it as an environment variable: `OPENAI_API_KEY=your_key_here`
2. Or enter it in the application settings the first time you run Vy

You can get an API key from [OpenAI's platform](https://platform.openai.com/api-keys).

## Usage

### Starting Vy

1. Run the executable file
2. Vy will appear as a minimalist search bar at the top of your screen
3. You can also find Vy in your system tray

### Basic Commands

Start commands with "Hey Vy" (or your custom trigger phrase) followed by what you want:

- "Hey Vy, open Chrome and go to gmail.com"
- "Hey Vy, take a screenshot and save it to my desktop"
- "Hey Vy, summarize the text on this page"
- "Hey Vy, what's the weather in New York?"

### Keyboard Shortcuts

- **Ctrl+Alt+Space**: Show/hide the Vy interface
- **Escape**: Minimize Vy
- **Enter**: Execute command

### Settings

Click the gear icon (⚙) or right-click the system tray icon to access settings:

- Change appearance (theme, opacity)
- Customize trigger phrases
- Set your preferred language
- Configure your OpenAI API key
- Adjust window position

## Building the Executable

To build the standalone executable:

```
python build_windows_exe.py
```

Options:
- `--console`: Include a console window for debugging
- `--no-icon`: Skip icon creation
- `--no-deps`: Skip installing dependencies
- `--no-cleanup`: Skip cleanup after building

## Privacy & Security

- Your OpenAI API key is stored locally on your computer
- Screenshots are processed temporarily and not stored permanently
- Command history is stored locally
- No telemetry or usage data is collected

## Troubleshooting

### API Key Issues

If you see "API Key Required" errors:
1. Click the settings icon (⚙)
2. Enter your OpenAI API key in the API tab
3. Click Save

### Performance Issues

If Vy is running slowly:
1. Check the assistant.log file for errors
2. Make sure your OpenAI API key has sufficient quota
3. Try restarting the application

### Other Problems

For other issues:
1. Check the logs in the application folder
2. Ensure you have the latest version
3. Try reinstalling the application

## License

This project is licensed under the MIT License - see the LICENSE file for details.