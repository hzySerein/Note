"""
Generate ICO with explicit size handling
"""
from PIL import Image
import struct
import os

BUILD_DIR = os.path.join(os.path.dirname(__file__), '..', 'build')
SOURCE_PNG = os.path.join(BUILD_DIR, 'icon.png')

def create_ico_from_images(images, output_path):
    """Create ICO file manually for full control"""
    # ICO Header
    header = struct.pack('<HHH', 0, 1, len(images))
    
    # Calculate offsets
    data_offset = 6 + (16 * len(images))  # Header + entries
    entries = []
    image_data = []
    
    for img in images:
        # Convert to RGBA
        img_rgba = img.convert('RGBA')
        
        # Save as PNG bytes
        import io
        png_buffer = io.BytesIO()
        img_rgba.save(png_buffer, format='PNG')
        png_bytes = png_buffer.getvalue()
        
        w = img.width if img.width < 256 else 0
        h = img.height if img.height < 256 else 0
        
        entry = struct.pack('<BBBBHHII', 
            w, h, 0, 0,  # Width, Height, Colors, Reserved
            1, 32,       # Planes, Bits per pixel
            len(png_bytes),  # Image data size
            data_offset      # Offset to image data
        )
        entries.append(entry)
        image_data.append(png_bytes)
        data_offset += len(png_bytes)
    
    # Write file
    with open(output_path, 'wb') as f:
        f.write(header)
        for entry in entries:
            f.write(entry)
        for data in image_data:
            f.write(data)

def main():
    img = Image.open(SOURCE_PNG).convert('RGBA')
    print(f'Source: {img.size[0]}x{img.size[1]}')
    
    # Generate sizes needed for Windows
    sizes = [16, 24, 32, 48, 64, 128, 256]
    images = [img.resize((sz, sz), Image.Resampling.LANCZOS) for sz in sizes]
    
    # Create ICO
    ico_path = os.path.join(BUILD_DIR, 'icon.ico')
    create_ico_from_images(images, ico_path)
    print(f'Created: icon.ico ({os.path.getsize(ico_path)} bytes)')
    
    # Copy to others
    for name in ['app.ico', 'installer.ico']:
        dest = os.path.join(BUILD_DIR, name)
        create_ico_from_images(images, dest)
        print(f'Created: {name} ({os.path.getsize(dest)} bytes)')
    
    print('\nDone!')

if __name__ == '__main__':
    main()
