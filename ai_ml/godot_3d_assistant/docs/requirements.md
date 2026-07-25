# 3D AI Desktop Assistant - Requirements

## Project Name

3D AI Desktop Assistant

## Goal

Build a Windows `.exe` desktop assistant that opens with a 3D MetaHuman-style avatar and can communicate with the user through text and voice.

The assistant should:

- Understand voice input
- Generate AI replies
- Speak answers aloud
- Control basic Windows actions
- Display a 3D avatar that can idle, talk, and show emotions

## Problem Statement

Normal AI chatbots usually answer only through text. This project will create a desktop AI assistant that works locally, talks to the user, remembers basic details, performs simple Windows tasks, and later connects to a 3D avatar interface.

## Target Users

- Windows laptop/PC users
- Students
- Developers
- Data analysts
- Personal assistant users

## Version Roadmap

### Version 1 - MVP

- Text input
- AI reply
- Local Qwen model
- Basic memory
- Simple desktop console/app

### Version 2 - Voice Assistant

- Microphone input
- Whisper speech-to-text
- Piper text-to-speech
- Voice conversation

### Version 3 - Smart Assistant

- Open apps
- Read files
- Create files
- Search folders
- Remember user details
- Task planning

### Version 4 - 3D Avatar

- Unreal Engine 5
- MetaHuman character
- Idle animation
- Talking animation
- Emotion animation
- Lip sync

### Version 5 - Final Software

- `Assistant.exe`
- Setup installer
- Desktop shortcut
- Auto-start backend
- Full offline use

## Functional Requirements

| ID | Requirement |
| --- | --- |
| FR-01 | User can enter text input |
| FR-02 | Assistant can answer using a local AI model |
| FR-03 | Chat history is saved |
| FR-04 | Assistant remembers the user's name |
| FR-05 | Assistant can receive microphone voice input |
| FR-06 | Voice input is converted to text |
| FR-07 | AI answer is spoken aloud |
| FR-08 | Assistant can open Notepad/apps |
| FR-09 | Assistant can read and create files |
| FR-10 | 3D avatar is shown on screen |
| FR-11 | Avatar plays talking animation |
| FR-12 | Avatar emotion can change |
| FR-13 | Software can be packaged as an `.exe` |
| FR-14 | Software can be installed with an installer |

## Non-Functional Requirements

| ID | Requirement |
| --- | --- |
| NFR-01 | Support Windows 10/11 |
| NFR-02 | Support local/offline AI |
| NFR-03 | Simple startup process |
| NFR-04 | Fast response target: 2-8 seconds |
| NFR-05 | Store local data in SQLite |
| NFR-06 | Include basic security permissions |
| NFR-07 | Include restart option after crash |
| NFR-08 | Include low/medium PC mode option |

## Required Modules

1. Core Assistant
2. LLM Connector
3. Memory Manager
4. Tool Manager
5. Voice Input
6. Voice Output
7. Agent System
8. Avatar Controller
9. Unreal Engine App
10. WebSocket Bridge
11. Launcher
12. EXE Builder
13. Installer
14. Testing Module

## Inputs

- Keyboard text
- Microphone voice
- File path
- User commands

## Outputs

- AI text reply
- AI voice reply
- Avatar animation
- Windows action
- Saved memory

## Example User Commands

- Hello assistant
- Open Notepad
- Create a file named `notes.txt`
- Remember my name is Ben
- What is my name?
- Explain Python
- Read this PDF
- Start coding mode
- Show system info

## Hardware Requirements

### Minimum

| Component | Requirement |
| --- | --- |
| RAM | 8 GB |
| CPU | i5 / Ryzen 5 |
| Storage | 20 GB free |
| GPU | Optional |
| OS | Windows 10/11 |

### Recommended

| Component | Requirement |
| --- | --- |
| RAM | 16 GB+ |
| CPU | i7 / Ryzen 7 |
| GPU | 4 GB VRAM+ |
| Storage | 50 GB free |
| OS | Windows 11 |

## Software Requirements

- Python 3.11
- Ollama
- Qwen model
- SQLite
- Whisper
- Piper TTS
- Unreal Engine 5
- MetaHuman Creator
- Visual Studio Build Tools
- PyInstaller
- Inno Setup

## Project Scope

### In Scope

- Local AI assistant
- Voice input/output
- Basic Windows control
- Memory
- 3D MetaHuman avatar
- EXE software
- Installer

### Out of Scope for First Version

- Mobile app
- Web app
- Cloud sync
- Payment system
- Multi-user login
- Online dashboard
- Advanced automation

## Build Order

1. Create project folder structure.
2. Set up Python 3.11 virtual environment.
3. Build the Version 1 text assistant.
4. Connect local Qwen model through Ollama.
5. Add SQLite chat history and basic memory.
6. Add command handling for basic Windows actions.
7. Add file read/create tools with permission checks.
8. Add Whisper speech-to-text.
9. Add Piper text-to-speech.
10. Create a desktop launcher/app shell.
11. Add WebSocket bridge for avatar communication.
12. Build Unreal Engine 5 avatar scene.
13. Add idle, talking, emotion, and later lip-sync animation.
14. Package Python backend as an `.exe`.
15. Create installer with desktop shortcut and startup flow.
16. Run acceptance testing against success criteria.

## Testing Criteria

- Text input returns an AI response.
- Local Qwen model is used instead of a cloud model.
- Chat history is saved in SQLite.
- The assistant remembers the user's name.
- Voice input is correctly converted to text.
- AI replies are spoken through Piper TTS.
- Command `Open Notepad` opens Notepad.
- Assistant can create a file.
- Assistant can read an allowed file.
- 3D avatar appears on screen.
- Avatar plays idle animation.
- Avatar animates while speaking.
- Avatar emotion can change from assistant state.
- Application can be launched as `Assistant.exe`.
- Installer creates a usable installed app and shortcut.

## Success Criteria

The project is successful when:

- `Assistant.exe` opens successfully.
- AI replies in text.
- User can talk through voice.
- Memory is saved and recalled.
- Notepad can be opened by command.
- 3D avatar is visible.
- Avatar animates while speaking.
- Installer installs the software successfully.

## Risks and Mitigations

| Risk | Mitigation |
| --- | --- |
| PC may be slow | Use a smaller model first |
| Unreal Engine 5 may be heavy | Build avatar module last |
| Voice response may be delayed | Use faster Whisper model options |
| Lip sync may be difficult | Start with a simple talking animation, then add real lip sync |
| `.exe` size may become large | Use an installer and keep heavy assets separate where possible |

