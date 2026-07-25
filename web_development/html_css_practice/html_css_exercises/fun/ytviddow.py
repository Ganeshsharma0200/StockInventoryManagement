import yt_dlp

# Set the FFmpeg path explicitly
ffmpeg_path = "C:/ffmpeg/bin"

# YouTube video URL
video_url = input("Enter YouTube video URL: ")

# yt-dlp options
ydl_opts = {
    'format': 'bestvideo+bestaudio',
    'ffmpeg_location': ffmpeg_path,  # Pass the FFmpeg path
    'outtmpl': '%(title)s.%(ext)s',  # Output file name format
}

# Download the video
with yt_dlp.YoutubeDL(ydl_opts) as ydl:
    ydl.download([video_url])

print("Download completed! 🎉")
