"""
Generates all Android icons and splash screens for Prompteo based on the SVG logo.
SVG:
  viewBox: 0 0 60 60
  Linear gradient: #6366f1 -> #a855f7
  Rounded rect: w=60, h=60, rx=16
  Lines:
    M18 20h24v4H18z
    M18 28h18v4H18z
    M18 36h22v4H18z
  Circle badge: cx=42, cy=38, r=8, white 25%
  Checkmark: M40 38l2 2 4-4, stroke=white, strokeWidth=1.8
"""

import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

COLOR_GRAD_START = (99, 102, 241)   # #6366f1
COLOR_GRAD_END   = (168, 85, 247)   # #a855f7
COLOR_BG_DARK    = (10, 14, 26)     # #0a0e1a
COLOR_WHITE      = (255, 255, 255)
COLOR_TEXT_SUB   = (148, 163, 184)  # #94a3b8

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_REG  = r"C:\Windows\Fonts\segoeui.ttf"

def create_gradient_square(size, c_start=COLOR_GRAD_START, c_end=COLOR_GRAD_END):
    """Generates a high-precision linear gradient from top-left (0,0) to bottom-right (size, size)."""
    x = np.linspace(0, 1, size)
    y = np.linspace(0, 1, size)
    xx, yy = np.meshgrid(x, y)
    t = (xx + yy) / 2.0
    t = np.clip(t, 0.0, 1.0)
    
    r = (1.0 - t) * c_start[0] + t * c_end[0]
    g = (1.0 - t) * c_start[1] + t * c_end[1]
    b = (1.0 - t) * c_start[2] + t * c_end[2]
    
    arr = np.stack([r, g, b, np.full_like(r, 255)], axis=-1).astype(np.uint8)
    return Image.fromarray(arr, mode="RGBA")

def render_logo_glyph(size, is_adaptive=False):
    """
    Renders the inner glyphs (the 3 lines, circle badge, checkmark).
    If is_adaptive is True, the glyphs are scaled to fit comfortably inside the adaptive safe zone.
    size: rendered image size (square).
    """
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # In original SVG, viewBox is 60x60.
    # Glyph bounding box:
    # x: 18 to 50 (width 32)
    # y: 20 to 46 (height 26)
    
    if is_adaptive:
        # In Android adaptive icon (108dp canvas), safe zone is central 66-72dp.
        # We scale glyphs so they occupy ~45% of the 108dp width.
        scale = (size * 0.44) / 32.0
        target_cx = size * 0.5
        target_cy = size * 0.5
        orig_cx = 34.0
        orig_cy = 33.0
    else:
        # Fills the 60x60 space directly
        scale = size / 60.0
        target_cx = 30.0 * scale
        target_cy = 30.0 * scale
        orig_cx = 30.0
        orig_cy = 30.0

    def tx(x):
        return (x - orig_cx) * scale + target_cx

    def ty(y):
        return (y - orig_cy) * scale + target_cy

    # 1. Three lines:
    lines = [
        (18, 20, 24, 4),
        (18, 28, 18, 4),
        (18, 36, 22, 4),
    ]
    line_fill = (255, 255, 255, int(0.95 * 255))
    corner_r = max(1.0, 2.0 * scale)
    
    for (lx, ly, lw, lh) in lines:
        box = [tx(lx), ty(ly), tx(lx + lw), ty(ly + lh)]
        draw.rounded_rectangle(box, radius=corner_r, fill=line_fill)
        
    # 2. Circle badge: cx=42, cy=38, r=8, fill=white, opacity=0.25
    badge_cx = tx(42)
    badge_cy = ty(38)
    badge_r  = 8 * scale
    circle_box = [badge_cx - badge_r, badge_cy - badge_r, badge_cx + badge_r, badge_cy + badge_r]
    circle_fill = (255, 255, 255, int(0.25 * 255))
    draw.ellipse(circle_box, fill=circle_fill)
    
    # 3. Checkmark: M40 38l2 2 4-4, stroke=white, strokeWidth=1.8, round caps
    stroke_w = max(1, round(1.8 * scale))
    p0 = (tx(40), ty(38))
    p1 = (tx(42), ty(40))
    p2 = (tx(46), ty(36))
    
    check_fill = (255, 255, 255, int(0.95 * 255))
    draw.line([p0, p1, p2], fill=check_fill, width=stroke_w, joint="curve")
    
    # Round caps for checkmark ends
    cap_r = stroke_w / 2.0
    draw.ellipse([p0[0] - cap_r, p0[1] - cap_r, p0[0] + cap_r, p0[1] + cap_r], fill=check_fill)
    draw.ellipse([p2[0] - cap_r, p2[1] - cap_r, p2[0] + cap_r, p2[1] + cap_r], fill=check_fill)
    
    return img

def render_squircle_logo(size, supersample=4):
    """
    Renders the complete Prompteo logo (squircle with gradient + glyphs).
    """
    hires_size = size * supersample
    grad = create_gradient_square(hires_size)
    
    # Mask for rounded rectangle rx=16 on 60x60
    rx = (16.0 / 60.0) * hires_size
    mask = Image.new("L", (hires_size, hires_size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle([0, 0, hires_size, hires_size], radius=rx, fill=255)
    
    squircle = Image.new("RGBA", (hires_size, hires_size), (0, 0, 0, 0))
    squircle.paste(grad, (0, 0), mask)
    
    glyphs = render_logo_glyph(hires_size, is_adaptive=False)
    squircle.paste(glyphs, (0, 0), glyphs)
    
    return squircle.resize((size, size), Image.Resampling.LANCZOS)

def render_round_logo(size, supersample=4):
    """
    Renders the circular logo for ic_launcher_round.
    """
    hires_size = size * supersample
    grad = create_gradient_square(hires_size)
    
    mask = Image.new("L", (hires_size, hires_size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.ellipse([0, 0, hires_size, hires_size], fill=255)
    
    round_img = Image.new("RGBA", (hires_size, hires_size), (0, 0, 0, 0))
    round_img.paste(grad, (0, 0), mask)
    
    glyphs = render_logo_glyph(hires_size, is_adaptive=False)
    round_img.paste(glyphs, (0, 0), glyphs)
    
    return round_img.resize((size, size), Image.Resampling.LANCZOS)

def render_adaptive_foreground(size, supersample=4):
    """
    Renders ic_launcher_foreground for 108dp canvas.
    Glyphs centered in safe zone.
    """
    hires_size = size * supersample
    glyphs = render_logo_glyph(hires_size, is_adaptive=True)
    return glyphs.resize((size, size), Image.Resampling.LANCZOS)

def render_splash_screen(width, height):
    """
    Renders a splash screen for Prompteo with:
    - Dark background (#0a0e1a)
    - Ambient radial glow
    - Squircle logo with subtle drop shadow
    - 'Prompteo' title and 'AI PHOTO PROMPTS' subtitle
    """
    is_landscape = width > height
    
    if is_landscape:
        logo_s = round(height * 0.28)
    else:
        logo_s = round(min(width * 0.36, height * 0.22))
        
    logo_s = max(64, logo_s)
    
    splash = Image.new("RGBA", (width, height), (*COLOR_BG_DARK, 255))
    
    center_x = width // 2
    center_y = int(height * (0.43 if not is_landscape else 0.40))
    
    # Glow
    glow_radius = int(logo_s * 1.4)
    gx = np.linspace(-1, 1, glow_radius * 2)
    gy = np.linspace(-1, 1, glow_radius * 2)
    gxx, gyy = np.meshgrid(gx, gy)
    dist = np.sqrt(gxx**2 + gyy**2)
    
    alpha = np.clip(1.0 - dist, 0.0, 1.0) ** 1.8
    alpha = (alpha * 0.40 * 255).astype(np.uint8)
    
    glow_arr = np.zeros((glow_radius * 2, glow_radius * 2, 4), dtype=np.uint8)
    glow_arr[:, :, 0] = COLOR_GRAD_START[0]
    glow_arr[:, :, 1] = COLOR_GRAD_START[1]
    glow_arr[:, :, 2] = COLOR_GRAD_START[2]
    glow_arr[:, :, 3] = alpha
    
    glow_pil = Image.fromarray(glow_arr, mode="RGBA").filter(ImageFilter.GaussianBlur(radius=max(2, logo_s // 12)))
    splash.paste(glow_pil, (center_x - glow_radius, center_y - glow_radius), glow_pil)
    
    # Shadow
    logo_img = render_squircle_logo(logo_s, supersample=2)
    shadow_pad = max(10, logo_s // 6)
    shadow_box_s = logo_s + shadow_pad * 2
    shadow_img = Image.new("RGBA", (shadow_box_s, shadow_box_s), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(shadow_img)
    rx = (16.0 / 60.0) * logo_s
    s_draw.rounded_rectangle(
        [shadow_pad, shadow_pad + shadow_pad // 3, shadow_pad + logo_s, shadow_pad + shadow_pad // 3 + logo_s],
        radius=rx,
        fill=(50, 30, 120, 140)
    )
    shadow_img = shadow_img.filter(ImageFilter.GaussianBlur(radius=max(4, logo_s // 10)))
    splash.paste(shadow_img, (center_x - logo_s // 2 - shadow_pad, center_y - logo_s // 2 - shadow_pad), shadow_img)
    
    # Logo
    splash.paste(logo_img, (center_x - logo_s // 2, center_y - logo_s // 2), logo_img)
    
    # Title & Subtitle
    title_text = "Prompteo"
    sub_text = "AI PHOTO PROMPTS"
    
    title_size = max(16, int(logo_s * 0.28))
    sub_size = max(9, int(title_size * 0.40))
    
    font_title = ImageFont.truetype(FONT_BOLD, title_size)
    font_sub = ImageFont.truetype(FONT_REG, sub_size)
    
    draw = ImageDraw.Draw(splash)
    
    t_bbox = draw.textbbox((0, 0), title_text, font=font_title)
    t_w = t_bbox[2] - t_bbox[0]
    t_h = t_bbox[3] - t_bbox[1]
    
    title_y = center_y + logo_s // 2 + int(logo_s * 0.22)
    title_x = center_x - t_w // 2
    draw.text((title_x, title_y), title_text, font=font_title, fill=(241, 245, 249, 255))
    
    sub_y = title_y + t_h + max(8, int(sub_size * 0.8))
    
    letter_spacing = max(2, int(sub_size * 0.35))
    chars_w = [draw.textbbox((0, 0), c, font=font_sub)[2] - draw.textbbox((0, 0), c, font=font_sub)[0] for c in sub_text]
    total_sub_w = sum(chars_w) + letter_spacing * (len(sub_text) - 1)
    
    cur_x = center_x - total_sub_w // 2
    for c, cw in zip(sub_text, chars_w):
        draw.text((cur_x, sub_y), c, font=font_sub, fill=(*COLOR_TEXT_SUB, 220))
        cur_x += cw + letter_spacing
        
    return splash.convert("RGB")

def generate_all(base_dir):
    res_dir = os.path.join(base_dir, "frontend", "android", "app", "src", "main", "res")
    
    print("Generating Mipmap App Icons...")
    # Densities: (dir_name, launcher_size, foreground_size)
    densities = [
        ("mipmap-mdpi", 48, 108),
        ("mipmap-hdpi", 72, 162),
        ("mipmap-xhdpi", 96, 216),
        ("mipmap-xxhdpi", 144, 324),
        ("mipmap-xxxhdpi", 192, 432),
    ]
    
    for d_name, l_size, fg_size in densities:
        folder = os.path.join(res_dir, d_name)
        os.makedirs(folder, exist_ok=True)
        
        # ic_launcher.png (squircle)
        sq = render_squircle_logo(l_size)
        sq.save(os.path.join(folder, "ic_launcher.png"), format="PNG")
        
        # ic_launcher_round.png (circle)
        rd = render_round_logo(l_size)
        rd.save(os.path.join(folder, "ic_launcher_round.png"), format="PNG")
        
        # ic_launcher_foreground.png (adaptive foreground)
        fg = render_adaptive_foreground(fg_size)
        fg.save(os.path.join(folder, "ic_launcher_foreground.png"), format="PNG")
        
        print(f"  [x] {d_name}: ic_launcher ({l_size}x{l_size}), round ({l_size}x{l_size}), foreground ({fg_size}x{fg_size})")

    # High-res icon for Play Store
    playstore_icon = render_squircle_logo(512)
    store_dir = os.path.join(base_dir, "frontend", "resources")
    os.makedirs(store_dir, exist_ok=True)
    playstore_path = os.path.join(store_dir, "ic_launcher_playstore.png")
    playstore_icon.save(playstore_path, format="PNG")
    print("  [x] resources/ic_launcher_playstore.png (512x512)")
    
    web_icon_dir = os.path.join(base_dir, "frontend", "public", "assets", "icon")
    os.makedirs(web_icon_dir, exist_ok=True)
    playstore_icon.save(os.path.join(web_icon_dir, "icon.png"), format="PNG")
    
    favicon = render_squircle_logo(64)
    favicon.save(os.path.join(base_dir, "frontend", "public", "favicon.png"), format="PNG")
    print("  [x] Web icon.png (512x512) and favicon.png (64x64)")

    print("\nGenerating Splash Screens...")
    # Default drawable/splash.png
    splash_def = render_splash_screen(480, 320)
    splash_def.save(os.path.join(res_dir, "drawable", "splash.png"), format="PNG")
    print("  [x] drawable/splash.png (480x320)")
    
    # Landscape splashes
    land_splashes = [
        ("drawable-land-mdpi", 480, 320),
        ("drawable-land-hdpi", 800, 480),
        ("drawable-land-xhdpi", 1280, 720),
        ("drawable-land-xxhdpi", 1600, 960),
        ("drawable-land-xxxhdpi", 1920, 1280),
    ]
    for d_name, w, h in land_splashes:
        folder = os.path.join(res_dir, d_name)
        os.makedirs(folder, exist_ok=True)
        s = render_splash_screen(w, h)
        s.save(os.path.join(folder, "splash.png"), format="PNG")
        print(f"  [x] {d_name}/splash.png ({w}x{h})")

    # Portrait splashes
    port_splashes = [
        ("drawable-port-mdpi", 320, 480),
        ("drawable-port-hdpi", 480, 800),
        ("drawable-port-xhdpi", 720, 1280),
        ("drawable-port-xxhdpi", 960, 1600),
        ("drawable-port-xxxhdpi", 1280, 1920),
    ]
    for d_name, w, h in port_splashes:
        folder = os.path.join(res_dir, d_name)
        os.makedirs(folder, exist_ok=True)
        s = render_splash_screen(w, h)
        s.save(os.path.join(folder, "splash.png"), format="PNG")
        print(f"  [x] {d_name}/splash.png ({w}x{h})")

    print("\nAll assets generated successfully!")

if __name__ == "__main__":
    import sys
    base = sys.argv[1] if len(sys.argv) > 1 else r"c:\Users\musab\OneDrive\Documents\jahasoft\prompt-deck"
    generate_all(base)
