/**
 * Download Management functionality for Evro Download Manager
 */

// Initialize the download manager features
function initDownloadManager() {
    // Set up event handlers for download actions
    setupActionHandlers();
    
    // Initial download list update
    updateDownloadsList();
}

// Set up event handlers for download action buttons
function setupActionHandlers() {
    // Use event delegation for dynamically created elements
    document.addEventListener('click', function(event) {
        // Pause button
        if (event.target.closest('.btn-pause')) {
            const btn = event.target.closest('.btn-pause');
            const downloadId = btn.dataset.downloadId;
            pauseDownload(downloadId);
        }
        
        // Resume button
        if (event.target.closest('.btn-resume')) {
            const btn = event.target.closest('.btn-resume');
            const downloadId = btn.dataset.downloadId;
            resumeDownload(downloadId);
        }
        
        // Cancel button
        if (event.target.closest('.btn-cancel')) {
            const btn = event.target.closest('.btn-cancel');
            const downloadId = btn.dataset.downloadId;
            
            if (confirm('Are you sure you want to cancel this download?')) {
                cancelDownload(downloadId);
            }
        }
        
        // Info button
        if (event.target.closest('.btn-info')) {
            const btn = event.target.closest('.btn-info');
            const downloadId = btn.dataset.downloadId;
            showDownloadInfo(downloadId);
        }
    });
    
    // Clear completed downloads button
    document.getElementById('clearCompletedBtn').addEventListener('click', function() {
        if (confirm('Are you sure you want to clear all completed downloads from the list?')) {
            // In a real application, this would call an API endpoint
            alert('This feature will be implemented in a future version.');
        }
    });
}

// Fetch and update the downloads list
function updateDownloadsList() {
    fetch('/api/downloads')
        .then(response => response.json())
        .then(downloads => {
            const tbody = document.getElementById('downloadsTableBody');
            
            // Clear "no downloads" message if present
            if (tbody.querySelector('.empty-state')) {
                tbody.innerHTML = '';
            }
            
            // If no downloads and tbody is empty, show empty state
            if (downloads.length === 0 && tbody.children.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center py-4">
                            <div class="empty-state">
                                <i class="fas fa-download fa-3x mb-3 text-muted"></i>
                                <h5>No Downloads Yet</h5>
                                <p class="text-muted">Click the "New Download" button to add your first download</p>
                            </div>
                        </td>
                    </tr>
                `;
                return;
            }
            
            // Update existing rows or add new ones
            downloads.forEach(download => {
                updateDownloadRow(download);
            });
            
            // Update download counts
            updateDownloadCounts(downloads);
        })
        .catch(error => console.error('Error fetching downloads:', error));
}

// Update a specific download row
function updateDownloadRow(download) {
    const tbody = document.getElementById('downloadsTableBody');
    let row = tbody.querySelector(`tr[data-download-id="${download.id}"]`);
    
    // Format the size information
    const downloadedSize = download.downloaded_size ? (download.downloaded_size / (1024 * 1024)).toFixed(2) : 0;
    const totalSize = download.total_size ? (download.total_size / (1024 * 1024)).toFixed(2) : 0;
    const sizeInfo = download.total_size ? `${downloadedSize} MB / ${totalSize} MB` : '-- / --';
    
    // Determine status class
    const statusClass = 
        download.status === 'completed' ? 'success' :
        download.status === 'active' ? 'primary' :
        download.status === 'pending' ? 'warning' :
        download.status === 'paused' ? 'secondary' : 'danger';
    
    if (row) {
        // Update existing row
        row.querySelector('.download-filename').textContent = download.filename;
        row.querySelector('.download-filename').title = download.filename;
        row.querySelector('.badge').className = `badge bg-${statusClass}`;
        row.querySelector('.badge').textContent = download.status.charAt(0).toUpperCase() + download.status.slice(1);
        row.querySelector('.progress-bar').style.width = `${download.progress}%`;
        row.querySelector('.progress-bar').classList.toggle('progress-bar-animated', download.status === 'active');
        row.querySelector('.download-size').textContent = sizeInfo;
        
        const etaElement = row.querySelector('.download-eta');
        if (etaElement) {
            if (download.eta && download.status === 'active') {
                etaElement.textContent = `ETA: ${download.eta}`;
                etaElement.style.display = 'inline';
            } else {
                etaElement.style.display = 'none';
            }
        }
        
        row.querySelector('.download-speed').textContent = download.status === 'active' ? download.speed : '0 KB/s';
        
        // Update action buttons
        const actionsCell = row.querySelector('td:last-child');
        actionsCell.innerHTML = getActionButtonsHTML(download);
    } else {
        // Create new row
        const newRow = document.createElement('tr');
        newRow.dataset.downloadId = download.id;
        newRow.innerHTML = `
            <td>${download.id}</td>
            <td>
                <div class="download-filename text-truncate" title="${download.filename}">
                    ${download.filename}
                </div>
                <small class="text-muted">${download.url}</small>
            </td>
            <td>
                <span class="badge bg-${statusClass}">
                    ${download.status.charAt(0).toUpperCase() + download.status.slice(1)}
                </span>
            </td>
            <td>
                <div class="progress download-progress" role="progressbar" aria-label="Download Progress" aria-valuenow="${download.progress}" aria-valuemin="0" aria-valuemax="100">
                    <div class="progress-bar progress-bar-striped ${download.status === 'active' ? 'progress-bar-animated' : ''}" style="width: ${download.progress}%"></div>
                </div>
                <small class="download-info">
                    <span class="download-size">${sizeInfo}</span>
                    ${download.eta && download.status === 'active' ? 
                        `<span class="download-eta ms-2">ETA: ${download.eta}</span>` : ''}
                </small>
            </td>
            <td class="download-speed">
                ${download.status === 'active' ? download.speed : '0 KB/s'}
            </td>
            <td>
                ${getActionButtonsHTML(download)}
            </td>
        `;
        tbody.appendChild(newRow);
    }
}

// Generate HTML for action buttons based on download status
function getActionButtonsHTML(download) {
    let html = '<div class="btn-group btn-group-sm">';
    
    if (download.status === 'active') {
        html += `
            <button class="btn btn-sm btn-warning btn-pause" data-download-id="${download.id}">
                <i class="fas fa-pause"></i>
            </button>
        `;
    } else if (download.status === 'paused' || download.status === 'error') {
        html += `
            <button class="btn btn-sm btn-primary btn-resume" data-download-id="${download.id}">
                <i class="fas fa-play"></i>
            </button>
        `;
    }
    
    if (download.status !== 'completed') {
        html += `
            <button class="btn btn-sm btn-danger btn-cancel" data-download-id="${download.id}">
                <i class="fas fa-times"></i>
            </button>
        `;
    }
    
    html += `
        <button class="btn btn-sm btn-info btn-info" data-download-id="${download.id}" data-bs-toggle="tooltip" title="More Info">
            <i class="fas fa-info-circle"></i>
        </button>
    </div>`;
    
    return html;
}

// Update download count indicators
function updateDownloadCounts(downloads) {
    const activeCount = downloads.filter(d => d.status === 'active').length;
    const pausedCount = downloads.filter(d => d.status === 'paused').length;
    const completedCount = downloads.filter(d => d.status === 'completed').length;
    const failedCount = downloads.filter(d => d.status === 'error').length;
    
    document.getElementById('activeCount').textContent = activeCount;
    document.getElementById('pausedCount').textContent = pausedCount;
    document.getElementById('completedCount').textContent = completedCount;
    document.getElementById('failedCount').textContent = failedCount;
}

// Pause a download
function pauseDownload(downloadId) {
    fetch(`/api/downloads/${downloadId}/action/pause`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Update UI immediately for responsiveness
            const row = document.querySelector(`tr[data-download-id="${downloadId}"]`);
            if (row) {
                const statusBadge = row.querySelector('.badge');
                statusBadge.className = 'badge bg-secondary';
                statusBadge.textContent = 'Paused';
                
                const progressBar = row.querySelector('.progress-bar');
                progressBar.classList.remove('progress-bar-animated');
                
                const actionsCell = row.querySelector('td:last-child');
                actionsCell.innerHTML = getActionButtonsHTML({
                    id: downloadId,
                    status: 'paused'
                });
            }
            
            // Refresh the download list
            updateDownloadsList();
        } else {
            alert('Failed to pause download: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error pausing download:', error);
        alert('Failed to pause download. Please try again.');
    });
}

// Resume a download
function resumeDownload(downloadId) {
    fetch(`/api/downloads/${downloadId}/action/resume`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Update UI immediately for responsiveness
            const row = document.querySelector(`tr[data-download-id="${downloadId}"]`);
            if (row) {
                const statusBadge = row.querySelector('.badge');
                statusBadge.className = 'badge bg-primary';
                statusBadge.textContent = 'Active';
                
                const progressBar = row.querySelector('.progress-bar');
                progressBar.classList.add('progress-bar-animated');
                
                const actionsCell = row.querySelector('td:last-child');
                actionsCell.innerHTML = getActionButtonsHTML({
                    id: downloadId,
                    status: 'active'
                });
            }
            
            // Refresh the download list
            updateDownloadsList();
        } else {
            alert('Failed to resume download: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error resuming download:', error);
        alert('Failed to resume download. Please try again.');
    });
}

// Cancel a download
function cancelDownload(downloadId) {
    fetch(`/api/downloads/${downloadId}/action/cancel`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Update UI immediately for responsiveness
            const row = document.querySelector(`tr[data-download-id="${downloadId}"]`);
            if (row) {
                const statusBadge = row.querySelector('.badge');
                statusBadge.className = 'badge bg-danger';
                statusBadge.textContent = 'Cancelled';
                
                const progressBar = row.querySelector('.progress-bar');
                progressBar.classList.remove('progress-bar-animated');
                
                const actionsCell = row.querySelector('td:last-child');
                actionsCell.innerHTML = getActionButtonsHTML({
                    id: downloadId,
                    status: 'cancelled'
                });
            }
            
            // Refresh the download list
            updateDownloadsList();
        } else {
            alert('Failed to cancel download: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error cancelling download:', error);
        alert('Failed to cancel download. Please try again.');
    });
}

// Show detailed download information
function showDownloadInfo(downloadId) {
    const modal = new bootstrap.Modal(document.getElementById('downloadInfoModal'));
    const contentDiv = document.getElementById('downloadInfoContent');
    
    // Show loading state
    contentDiv.innerHTML = `
        <div class="d-flex justify-content-center">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
        </div>
    `;
    
    modal.show();
    
    // Fetch download details
    fetch(`/api/downloads`)
        .then(response => response.json())
        .then(downloads => {
            const download = downloads.find(d => d.id == downloadId);
            
            if (!download) {
                contentDiv.innerHTML = '<div class="alert alert-danger">Download not found</div>';
                return;
            }
            
            // Format size information
            const downloadedSize = download.downloaded_size ? formatFileSize(download.downloaded_size) : '0 Bytes';
            const totalSize = download.total_size ? formatFileSize(download.total_size) : 'Unknown';
            
            // Create formatted content
            contentDiv.innerHTML = `
                <table class="table table-bordered">
                    <tr>
                        <th width="30%">Filename</th>
                        <td>${download.filename}</td>
                    </tr>
                    <tr>
                        <th>URL</th>
                        <td><a href="${download.url}" target="_blank">${download.url}</a></td>
                    </tr>
                    <tr>
                        <th>Status</th>
                        <td>
                            <span class="badge bg-${
                                download.status === 'completed' ? 'success' :
                                download.status === 'active' ? 'primary' :
                                download.status === 'pending' ? 'warning' :
                                download.status === 'paused' ? 'secondary' : 'danger'
                            }">
                                ${download.status.charAt(0).toUpperCase() + download.status.slice(1)}
                            </span>
                        </td>
                    </tr>
                    <tr>
                        <th>Progress</th>
                        <td>
                            <div class="progress">
                                <div class="progress-bar" role="progressbar" style="width: ${download.progress}%" 
                                     aria-valuenow="${download.progress}" aria-valuemin="0" aria-valuemax="100">
                                    ${download.progress.toFixed(1)}%
                                </div>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <th>Size</th>
                        <td>${downloadedSize} of ${totalSize}</td>
                    </tr>
                    <tr>
                        <th>Speed</th>
                        <td>${download.speed || '0 KB/s'}</td>
                    </tr>
                    <tr>
                        <th>ETA</th>
                        <td>${download.eta || '--'}</td>
                    </tr>
                    <tr>
                        <th>Created</th>
                        <td>${new Date(download.created_at).toLocaleString()}</td>
                    </tr>
                    ${download.error_message ? `
                    <tr>
                        <th>Error</th>
                        <td class="text-danger">${download.error_message}</td>
                    </tr>
                    ` : ''}
                </table>
                
                <div class="mt-3">
                    <h6>Download Actions</h6>
                    <div class="btn-group">
                        ${download.status === 'active' ? `
                            <button class="btn btn-warning" onclick="pauseDownload(${download.id}); bootstrap.Modal.getInstance(document.getElementById('downloadInfoModal')).hide();">
                                <i class="fas fa-pause"></i> Pause
                            </button>
                        ` : ''}
                        
                        ${download.status === 'paused' || download.status === 'error' ? `
                            <button class="btn btn-primary" onclick="resumeDownload(${download.id}); bootstrap.Modal.getInstance(document.getElementById('downloadInfoModal')).hide();">
                                <i class="fas fa-play"></i> Resume
                            </button>
                        ` : ''}
                        
                        ${download.status !== 'completed' && download.status !== 'cancelled' ? `
                            <button class="btn btn-danger" onclick="if(confirm('Are you sure you want to cancel this download?')) { cancelDownload(${download.id}); bootstrap.Modal.getInstance(document.getElementById('downloadInfoModal')).hide(); }">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        })
        .catch(error => {
            console.error('Error fetching download details:', error);
            contentDiv.innerHTML = `
                <div class="alert alert-danger">
                    Error loading download information: ${error.message}
                </div>
            `;
        });
}

// Format file size for display
function formatFileSize(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
}
