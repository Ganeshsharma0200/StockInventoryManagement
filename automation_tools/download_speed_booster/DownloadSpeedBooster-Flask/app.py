import os
import logging
from flask import Flask, render_template, request, jsonify, flash, redirect, url_for, session
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase
from werkzeug.middleware.proxy_fix import ProxyFix

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# Database setup
class Base(DeclarativeBase):
    pass

db = SQLAlchemy(model_class=Base)
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "evro_download_manager_secret")
app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

# Configure SQLite database
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///downloads.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
    "pool_recycle": 300,
    "pool_pre_ping": True,
}
db.init_app(app)

# Import routes after app is initialized to avoid circular imports
from models import Download
from download_manager import DownloadManager

# Initialize download manager
download_manager = DownloadManager()

@app.route('/')
def index():
    """Home page with active downloads and download form"""
    downloads = Download.query.all()
    return render_template('index.html', downloads=downloads)

@app.route('/extension')
def extension():
    """Chrome extension download and information page"""
    return render_template('extension.html')

@app.route('/exe_download')
def exe_download():
    """Download the desktop application"""
    # This would typically serve a pre-built executable file
    # For this example, we'll just show a "coming soon" page
    return render_template('exe_download.html')

@app.route('/add_download', methods=['POST'])
def add_download():
    """Add a new download to the queue"""
    url = request.form.get('url')
    if not url:
        flash('Please provide a valid URL', 'danger')
        return redirect(url_for('index'))
    
    # Check if URL is valid
    if not url.startswith(('http://', 'https://', 'ftp://')):
        flash('URL must start with http://, https://, or ftp://', 'danger')
        return redirect(url_for('index'))
    
    try:
        # Start the download
        download_id = download_manager.add_download(url)
        flash(f'Download added to queue', 'success')
    except Exception as e:
        logger.error(f"Error adding download: {str(e)}")
        flash(f'Error adding download: {str(e)}', 'danger')
    
    return redirect(url_for('index'))

@app.route('/settings')
def settings():
    """Settings page for configuring download parameters"""
    return render_template('settings.html')

@app.route('/api/downloads', methods=['GET'])
def get_downloads():
    """Get all downloads as JSON"""
    downloads = Download.query.all()
    downloads_list = []
    for download in downloads:
        downloads_list.append({
            'id': download.id,
            'url': download.url,
            'filename': download.filename,
            'status': download.status,
            'progress': download.progress,
            'speed': download.speed,
            'total_size': download.total_size,
            'downloaded_size': download.downloaded_size,
            'eta': download.eta,
            'created_at': download.created_at.isoformat()
        })
    return jsonify(downloads_list)

@app.route('/api/downloads/<int:download_id>/action/<action>', methods=['POST'])
def download_action(download_id, action):
    """Perform actions on a download (pause, resume, cancel)"""
    download = Download.query.get_or_404(download_id)
    
    if action == 'pause':
        download_manager.pause_download(download_id)
        return jsonify({'success': True, 'message': 'Download paused'})
    elif action == 'resume':
        download_manager.resume_download(download_id)
        return jsonify({'success': True, 'message': 'Download resumed'})
    elif action == 'cancel':
        download_manager.cancel_download(download_id)
        return jsonify({'success': True, 'message': 'Download cancelled'})
    else:
        return jsonify({'success': False, 'message': 'Invalid action'}), 400

@app.route('/api/settings', methods=['GET', 'POST'])
def api_settings():
    """API endpoint for getting/updating settings"""
    if request.method == 'POST':
        data = request.get_json()
        # Update settings
        max_connections = int(data.get('max_connections', 3))
        segments_per_download = int(data.get('segments_per_download', 4))
        download_location = data.get('download_location', os.path.expanduser('~/Downloads'))
        
        # Save settings to session
        session['max_connections'] = max_connections
        session['segments_per_download'] = segments_per_download
        session['download_location'] = download_location
        
        # Update download manager settings
        download_manager.update_settings(
            max_connections=max_connections,
            segments_per_download=segments_per_download,
            download_location=download_location
        )
        
        return jsonify({'success': True, 'message': 'Settings updated'})
    else:
        # Return current settings
        settings = {
            'max_connections': session.get('max_connections', 3),
            'segments_per_download': session.get('segments_per_download', 4),
            'download_location': session.get('download_location', os.path.expanduser('~/Downloads'))
        }
        return jsonify(settings)

# Chrome Extension API Endpoint
@app.route('/api/extension/add', methods=['POST'])
def extension_add_download():
    """API endpoint for Chrome extension to add downloads"""
    data = request.get_json()
    url = data.get('url')
    
    if not url:
        return jsonify({'success': False, 'message': 'URL is required'}), 400
    
    try:
        download_id = download_manager.add_download(url)
        return jsonify({'success': True, 'download_id': download_id, 'message': 'Download added successfully'})
    except Exception as e:
        logger.error(f"Error adding download from extension: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500

# Create database tables
with app.app_context():
    db.create_all()
    
# Start the download manager background tasks
download_manager.start_background_tasks()
