// Popup script for Evro Download Manager Chrome Extension

document.addEventListener('DOMContentLoaded', function() {
    // Get elements
    const serverUrlInput = document.getElementById('serverUrl');
    const isEnabledCheckbox = document.getElementById('isEnabled');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const addDownloadBtn = document.getElementById('addDownloadBtn');
    const downloadUrlInput = document.getElementById('downloadUrl');
    const openManagerBtn = document.getElementById('openManagerBtn');
    
    // Load current settings from background
    chrome.runtime.sendMessage({action: 'getSettings'}, function(response) {
        if (response) {
            serverUrlInput.value = response.serverUrl;
            isEnabledCheckbox.checked = response.isEnabled;
        }
    });
    
    // Parse URL parameters for direct download
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('url')) {
        const url = urlParams.get('url');
        const filename = urlParams.get('filename');
        const fileSize = urlParams.get('fileSize');
        const autoStart = urlParams.get('autoStart') === 'true';
        
        // Populate URL field
        downloadUrlInput.value = url;
        
        // Show file info if available
        if (filename && fileSize) {
            const fileSizeMB = Math.round(fileSize / (1024 * 1024) * 100) / 100;
            // Create info element before download button
            const infoDiv = document.createElement('div');
            infoDiv.className = 'alert alert-info mb-3';
            infoDiv.innerHTML = `<strong>${filename}</strong><br>Size: ${fileSizeMB} MB`;
            
            // Insert before the button
            downloadUrlInput.parentNode.parentNode.insertBefore(infoDiv, addDownloadBtn.parentNode);
        }
        
        // Auto-start download if specified
        if (autoStart) {
            setTimeout(() => {
                addDownloadBtn.click();
            }, 500);
        }
    }
    
    // Save settings button click handler
    saveSettingsBtn.addEventListener('click', function() {
        const serverUrl = serverUrlInput.value.trim();
        const isEnabled = isEnabledCheckbox.checked;
        
        // Validate server URL
        if (!serverUrl) {
            alert('Please enter a valid server URL');
            return;
        }
        
        // Save settings
        chrome.runtime.sendMessage(
            { 
                action: 'saveSettings', 
                serverUrl: serverUrl,
                isEnabled: isEnabled 
            }, 
            function(response) {
                if (response && response.success) {
                    const saveBtn = document.getElementById('saveSettingsBtn');
                    saveBtn.innerHTML = 'Saved!';
                    setTimeout(() => {
                        saveBtn.innerHTML = 'Save Settings';
                    }, 2000);
                } else {
                    alert('Failed to save settings');
                }
            }
        );
    });
    
    // Add download button click handler
    addDownloadBtn.addEventListener('click', function() {
        const url = downloadUrlInput.value.trim();
        
        // Validate URL
        if (!url) {
            alert('Please enter a valid URL');
            return;
        }
        
        // Send to background script
        chrome.runtime.sendMessage({action: 'addDownload', url: url}, function(response) {
            if (response && response.success) {
                downloadUrlInput.value = '';
                
                // Create success message
                const successDiv = document.createElement('div');
                successDiv.className = 'alert alert-success mt-3';
                successDiv.textContent = 'Download added successfully!';
                document.getElementById('urlPrompt').appendChild(successDiv);
                
                // Remove after a delay
                setTimeout(() => {
                    successDiv.remove();
                }, 3000);
            } else {
                alert('Failed to add download. Make sure Evro Download Manager is running.');
            }
        });
    });
    
    // Open manager button click handler
    openManagerBtn.addEventListener('click', function() {
        const serverUrl = serverUrlInput.value.trim();
        if (!serverUrl) {
            alert('Please enter a valid server URL');
            return;
        }
        
        // Open manager in new tab
        chrome.tabs.create({url: serverUrl});
    });
});