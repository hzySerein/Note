from PIL import Image, ImageDraw
import struct
import os

def create_icon():
    size = 256
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 便签背景
    draw.rounded_rectangle([8, 5, 200, 240], radius=12, fill=(46, 117, 182))
    
    # 折角效果
    draw.polygon([(200, 5), (200, 45), (240, 45)], fill=(30, 95, 138))
    
    # 主要便签区域
    draw.rounded_rectangle([14, 10, 210, 248], radius=10, fill=(91, 155, 213))
    
    # 白色内容区域
    draw.rounded_rectangle([35, 55, 185, 210], radius=6, fill=(255, 255, 255, 248))
    
    # 第一行：红色圆点 + 横线
    draw.ellipse([45, 70, 70, 95], fill=(231, 76, 60))
    draw.rounded_rectangle([80, 78, 175, 87], radius=4, fill=(189, 195, 199))
    
    # 第二行：绿色圆点 + 横线
    draw.ellipse([45, 105, 70, 130], fill=(39, 174, 96))
    draw.rounded_rectangle([80, 113, 165, 122], radius=4, fill=(189, 195, 199))
    
    # 第三行：黄色圆点 + 横线
    draw.ellipse([45, 140, 70, 165], fill=(243, 156, 18))
    draw.rounded_rectangle([80, 148, 170, 157], radius=4, fill=(189, 195, 199))
    
    # 第四行：蓝色圆点 + 横线
    draw.ellipse([45, 175, 70, 200], fill=(52, 152, 219))
    draw.rounded_rectangle([80, 183, 155, 192], radius=4, fill=(189, 195, 199))
    
    # 笔
    draw.rounded_rectangle([145, 170, 165, 235], radius=3, fill=(52, 152, 219))
    draw.polygon([(145, 235), (165, 235), (155, 252)], fill=(44, 62, 80))
    draw.rounded_rectangle([145, 165, 165, 178], radius=3, fill=(26, 82, 118))
    draw.rectangle([165, 170, 170, 200], fill=(41, 128, 185))
    
    return img

def save_multi_size_ico():
    img = create_icon()
    build_dir = os.path.dirname(os.path.abspath(__file__))
    
    # 保存各种尺寸的 PNG
    sizes = [16, 32, 48, 64, 128, 256]
    for size in sizes:
        resized = img.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(f'{build_dir}/icon_{size}.png')
    
    # 保存主 PNG
    img.save(f'{build_dir}/icon.png')
    
    # 使用 Pillow 保存多尺寸 ICO
    ico_images = []
    for size in sizes:
        ico_img = img.resize((size, size), Image.Resampling.LANCZOS)
        ico_images.append(ico_img)
    
    # 保存 ICO（包含多个尺寸）
    ico_images[-1].save(
        f'{build_dir}/icon.ico',
        format='ICO',
        append_images=ico_images[:-1],
        sizes=[(s, s) for s in sizes]
    )
    
    print('All icons created successfully!')

if __name__ == '__main__':
    save_multi_size_ico()
