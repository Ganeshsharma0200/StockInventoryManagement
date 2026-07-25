# Evro Download Manager Chrome Extension

This Chrome extension allows you to send downloads directly from your browser to Evro Download Manager for faster, segmented downloading.

## Features

- Intercept browser downloads and send them to Evro
- Add downloads via context menu on links
- Configure connection to your Evro Download Manager instance
- Easily access your download manager from the browser

## Installation

1. Download the extension files
2. Go to chrome://extensions in your Chrome browser
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your browser toolbar

## Configuration

1. Click the extension icon to open the popup
2. Set the server URL to your Evro Download Manager instance (default: http://localhost:5000)
3. Enable or disable the extension as needed
4. Click "Save Settings"

## Usage

- Click on the extension icon and enter a URL to download
- Right-click on any link and select "Download with Evro"
- When you start a download in Chrome, it may be intercepted and sent to Evro (for large files)

## Requirements

- Evro Download Manager must be running on your computer
- Chrome browser version 88 or newer