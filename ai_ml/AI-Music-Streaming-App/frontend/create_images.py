from PIL import Image, ImageDraw
import os

# Create assets/images directory
os.makedirs('assets/images', exist_ok=True)

# Create icon.png (1024x1024) - Blue music note
icon = Image.new('RGB', (1024, 1024), color='#1DB954')  # Spotify green
draw = ImageDraw.Draw(icon)
draw.text((400, 400), "♪", fill='white', font=None)
icon.save('assets/images/icon.png')
print("✅ Created icon.png")

# Create splash.png (1242x2436) - Welcome screen
splash = Image.new('RGB', (1242, 2436), color='#1DB954')
draw = ImageDraw.Draw(splash)
draw.text((500, 1000), "AI Music", fill='white', font=None)
splash.save('assets/images/splash.png')
print("✅ Created splash.png")

# Create adaptive-icon.png (1024x1024) - Android icon
adaptive = Image.new('RGB', (1024, 1024), color='#1DB954')
draw = ImageDraw.Draw(adaptive)
draw.text((400, 400), "♪", fill='white', font=None)
adaptive.save('assets/images/adaptive-icon.png')
print("✅ Created adaptive-icon.png")

print("\n✅ All images created successfully!")