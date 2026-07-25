// Background service worker for Evro Download Manager Chrome Extension

// Configuration
let serverUrl = 'http://localhost:5000'; // Default server URL
let isEnabled = true;

// Initialize context menu items
chrome.runtime.onInstalled.addListener(() => {
  // Create context menu for links
  chrome.contextMenus.create({
    id: 'downloadWithEvro',
    title: 'Download with Evro',
    contexts: ['link']
  });
  
  // Load saved settings
  chrome.storage.local.get(['serverUrl', 'isEnabled'], (result) => {
    if (result.serverUrl) {
      serverUrl = result.serverUrl;
    }
    if (result.isEnabled !== undefined) {
      isEnabled = result.isEnabled;
    }
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'downloadWithEvro' && info.linkUrl) {
    sendToEvro(info.linkUrl);
  }
});

// Handle download interception
chrome.downloads.onCreated.addListener((downloadItem) => {
  if (!isEnabled) return;
  
  // Get file size and MIME type information
  const fileSize = downloadItem.fileSize;
  const mimeType = downloadItem.mime;
  
  // Skip small files (less than 1MB) and certain file types
  const skipTypes = ['text/html', 'text/plain', 'text/css', 'application/javascript'];
  if (fileSize < 1024 * 1024 || skipTypes.includes(mimeType)) return;
  
  // Ask user if they want to use Evro for this download
  chrome.tabs.create({
    url: `popup.html?url=${encodeURIComponent(downloadItem.url)}&filename=${encodeURIComponent(downloadItem.filename)}&fileSize=${fileSize}&autoStart=true`
  });
  
  // Cancel the browser download
  chrome.downloads.cancel(downloadItem.id);
});

// Send download to Evro server
function sendToEvro(url) {
  fetch(`${serverUrl}/api/extension/add`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ url: url })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      // Show notification
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: 'Evro Download Manager',
        message: 'Download added successfully!',
        buttons: [{ title: 'Show Downloads' }]
      });
    } else {
      throw new Error(data.message || 'Unknown error');
    }
  })
  .catch(error => {
    console.error('Error sending download to Evro:', error);
    
    // Show error notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Evro Download Manager',
      message: `Error: ${error.message}. Check if Evro is running.`,
      buttons: [{ title: 'Open Settings' }]
    });
  });
}

// Message listener for popup communication
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getSettings') {
    sendResponse({ serverUrl, isEnabled });
  } else if (message.action === 'saveSettings') {
    serverUrl = message.serverUrl;
    isEnabled = message.isEnabled;
    
    // Save settings
    chrome.storage.local.set({ serverUrl, isEnabled }, () => {
      sendResponse({ success: true });
    });
    return true; // Keep the message channel open for the async response
  } else if (message.action === 'addDownload') {
    sendToEvro(message.url);
    sendResponse({ success: true });
  }
});