from datetime import datetime
from app import db

class Download(db.Model):
    """Model for download entries"""
    id = db.Column(db.Integer, primary_key=True)
    url = db.Column(db.String(2000), nullable=False)
    filename = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(20), default='pending')  # pending, active, paused, completed, error, cancelled
    progress = db.Column(db.Float, default=0.0)  # 0-100
    speed = db.Column(db.String(20), default='0 KB/s')
    total_size = db.Column(db.BigInteger, default=0)
    downloaded_size = db.Column(db.BigInteger, default=0)
    eta = db.Column(db.String(20), default='--')
    error_message = db.Column(db.Text, nullable=True)
    retry_count = db.Column(db.Integer, default=0)
    segments = db.Column(db.Integer, default=4)
    file_type = db.Column(db.String(50), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime, nullable=True)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<Download {self.id}: {self.filename}>'

class DownloadSegment(db.Model):
    """Model for segments of a download"""
    id = db.Column(db.Integer, primary_key=True)
    download_id = db.Column(db.Integer, db.ForeignKey('download.id'), nullable=False)
    segment_number = db.Column(db.Integer, nullable=False)
    start_byte = db.Column(db.BigInteger, nullable=False)
    end_byte = db.Column(db.BigInteger, nullable=False)
    current_byte = db.Column(db.BigInteger, default=0)
    status = db.Column(db.String(20), default='pending')  # pending, active, completed, error
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    download = db.relationship('Download', backref=db.backref('segments_rel', lazy=True))
    
    def __repr__(self):
        return f'<DownloadSegment {self.segment_number} of Download {self.download_id}>'
