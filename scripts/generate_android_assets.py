"""
Generates all Android icons and splash screens for DreamPix based on its AI Photo Lens + Sparkle logo.
Pure Pillow implementation (no numpy required).
"""

import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# DreamPix Palette (Indigo -> Violet -> Cyan accent)
COLOR_GRAD_START = (79, 70, 229)    # #4F46E5
COLOR_GRAD_MID   = (139, 92, 246)   # #8B5CF6
COLOR_GRAD_END   = (6, 182, 212)    # #06B6D4
COLOR_BG_DARK    = (11, 15, 25)     # #0B0F19
COLOR_TEXT_SUB   = (148, 163, 184)  # #94A3B8

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_REG  = r"C:\Windows\Fonts\segoeui.ttf"


def _lerp_color(c1, c2, t):
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
        255,
    )


def create_gradient_square(size, c_start=COLOR_GRAD_START, c_mid=COLOR_GRAD_MID, c_end=COLOR_GRAD_END):
    """Generates a smooth diagonal 3-stop gradient from top-left to bottom-right using pure Pillow."""
    # Build a 1D LUT over 2*size steps, then composite diagonally via linear gradients
    # Fast pure-PIL approach: create a rotated 1D strip gradient and crop/resize cleanly
    diag = int(size * 1.5)
    strip = Image.new("RGBA", (diag, 1))
    px = strip.load()
    for i in range(diag):
        t = i / max(1, diag - 1)
        if t < 0.55:
            px[i, 0] = _lerp_color(c_start, c_mid, t / 0.55)
        else:
            px[i, 0] = _lerp_color(c_mid, c_end, (t - 0.55) / 0.45)

    band = strip.resize((diag, diag), Image.Resampling.BILINEAR)
    rotated = band.rotate(-45, resample=Image.Resampling.BICUBIC, expand=True)
    cx, cy = rotated.width // 2, rotated.height // 2
    half = size // 2
    cropped = rotated.crop((cx - half, cy - half, cx - half + size, cy - half + size))
    return cropped.resize((size, size), Image.Resampling.BILINEAR)


def draw_sparkle(draw, cx, cy, r_outer, r_inner, fill):
    """Draws a crisp 4-point AI sparkle star centered at (cx, cy)."""
    pts = [
        (cx, cy - r_outer),
        (cx + r_inner, cy - r_inner),
        (cx + r_outer, cy),
        (cx + r_inner, cy + r_inner),
        (cx, cy + r_outer),
        (cx - r_inner, cy + r_inner),
        (cx - r_outer, cy),
        (cx - r_inner, cy - r_inner),
    ]
    draw.polygon(pts, fill=fill)


def render_logo_glyph(size, is_adaptive=False):
    """
    Renders the DreamPix inner glyphs:
    - Rounded camera/photo frame
    - Glowing central aperture ring + inner lens dot
    - Top-right 4-point AI sparkle star
    """
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    scale = (size * 0.58 / 64.0) if is_adaptive else (size * 0.88 / 64.0)
    cx = size / 2.0
    cy = size / 2.0

    def tx(x):
        return (x - 32.0) * scale + cx

    def ty(y):
        return (y - 32.0) * scale + cy

    stroke_frame = max(2, round(4.2 * scale))
    stroke_ring = max(2, round(3.6 * scale))

    # 1. Soft translucent photo frame backing
    frame_box = [tx(11), ty(14), tx(53), ty(50)]
    draw.rounded_rectangle(
        frame_box,
        radius=max(2.0, 11.5 * scale),
        fill=(255, 255, 255, 36),
        outline=(255, 255, 255, 245),
        width=stroke_frame,
    )

    # 2. Central aperture ring
    ring_r = 10.5 * scale
    rcx, rcy = tx(32), ty(33)
    draw.ellipse(
        [rcx - ring_r, rcy - ring_r, rcx + ring_r, rcy + ring_r],
        outline=(255, 255, 255, 245),
        width=stroke_ring,
    )

    # 3. Inner luminous lens core
    core_r = 4.6 * scale
    draw.ellipse(
        [rcx - core_r, rcy - core_r, rcx + core_r, rcy + core_r],
        fill=(255, 255, 255, 235),
    )

    # 4. Small top-left viewfinder dot
    dot_r = 2.1 * scale
    dcx, dcy = tx(18.5), ty(21)
    draw.ellipse([dcx - dot_r, dcy - dot_r, dcx + dot_r, dcy + dot_r], fill=(255, 255, 255, 220))

    # 5. Top-right AI sparkle star
    scx, scy = tx(49.5), ty(14.5)
    halo_r = 8.2 * scale
    draw.ellipse([scx - halo_r, scy - halo_r, scx + halo_r, scy + halo_r], fill=(15, 23, 42, 70))
    draw_sparkle(draw, scx, scy, 7.2 * scale, 2.2 * scale, (255, 255, 255, 255))

    return img


def render_squircle_logo(size, supersample=4):
    """Renders the complete DreamPix squircle icon."""
    hires_size = size * supersample
    grad = create_gradient_square(hires_size)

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
    """Renders the circular logo for ic_launcher_round."""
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
    """Renders ic_launcher_foreground for 108dp adaptive icon canvas."""
    hires_size = size * supersample
    glyphs = render_logo_glyph(hires_size, is_adaptive=True)
    return glyphs.resize((size, size), Image.Resampling.LANCZOS)


def render_splash_screen(width, height):
    """Renders the DreamPix splash screen."""
    is_landscape = width > height
    logo_s = round(height * 0.28) if is_landscape else round(min(width * 0.36, height * 0.22))
    logo_s = max(64, logo_s)

    splash = Image.new("RGBA", (width, height), (*COLOR_BG_DARK, 255))

    center_x = width // 2
    center_y = int(height * (0.43 if not is_landscape else 0.40))

    # Ambient radial glow using blurred ellipse
    glow_radius = int(logo_s * 1.45)
    glow_img = Image.new("RGBA", (glow_radius * 2, glow_radius * 2), (0, 0, 0, 0))
    g_draw = ImageDraw.Draw(glow_img)
    pad = glow_radius // 3
    g_draw.ellipse(
        [pad, pad, glow_radius * 2 - pad, glow_radius * 2 - pad],
        fill=(*COLOR_GRAD_MID, 95),
    )
    glow_img = glow_img.filter(ImageFilter.GaussianBlur(radius=max(12, logo_s // 2)))
    splash.paste(glow_img, (center_x - glow_radius, center_y - glow_radius), glow_img)

    # Drop shadow
    logo_img = render_squircle_logo(logo_s, supersample=2)
    shadow_pad = max(10, logo_s // 6)
    shadow_box_s = logo_s + shadow_pad * 2
    shadow_img = Image.new("RGBA", (shadow_box_s, shadow_box_s), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(shadow_img)
    rx = (16.0 / 60.0) * logo_s
    s_draw.rounded_rectangle(
        [shadow_pad, shadow_pad + shadow_pad // 3, shadow_pad + logo_s, shadow_pad + shadow_pad // 3 + logo_s],
        radius=rx,
        fill=(40, 25, 110, 150)
    )
    shadow_img = shadow_img.filter(ImageFilter.GaussianBlur(radius=max(4, logo_s // 10)))
    splash.paste(shadow_img, (center_x - logo_s // 2 - shadow_pad, center_y - logo_s // 2 - shadow_pad), shadow_img)

    # Logo
    splash.paste(logo_img, (center_x - logo_s // 2, center_y - logo_s // 2), logo_img)

    # Title & Subtitle
    title_text = "DreamPix"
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

    sub_y = title_y + t_h + max(14, int(sub_size * 1.45))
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

    print("Generating DreamPix Mipmap App Icons...")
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
        render_squircle_logo(l_size).save(os.path.join(folder, "ic_launcher.png"), format="PNG")
        render_round_logo(l_size).save(os.path.join(folder, "ic_launcher_round.png"), format="PNG")
        render_adaptive_foreground(fg_size).save(os.path.join(folder, "ic_launcher_foreground.png"), format="PNG")
        print(f"  [x] {d_name}: {l_size}x{l_size} & fg {fg_size}x{fg_size}")

    playstore_icon = render_squircle_logo(512)
    store_dir = os.path.join(base_dir, "frontend", "resources")
    os.makedirs(store_dir, exist_ok=True)
    playstore_icon.save(os.path.join(store_dir, "ic_launcher_playstore.png"), format="PNG")

    web_icon_dir = os.path.join(base_dir, "frontend", "public", "assets", "icon")
    os.makedirs(web_icon_dir, exist_ok=True)
    playstore_icon.save(os.path.join(web_icon_dir, "icon.png"), format="PNG")

    favicon = render_squircle_logo(64)
    favicon.save(os.path.join(base_dir, "frontend", "public", "favicon.png"), format="PNG")
    print("  [x] Play Store icon (512x512), Web icon.png, and favicon.png")

    print("\nGenerating DreamPix Splash Screens...")
    splash_def = render_splash_screen(480, 320)
    os.makedirs(os.path.join(res_dir, "drawable"), exist_ok=True)
    splash_def.save(os.path.join(res_dir, "drawable", "splash.png"), format="PNG")

    splashes = [
        ("drawable-land-mdpi", 480, 320),
        ("drawable-land-hdpi", 800, 480),
        ("drawable-land-xhdpi", 1280, 720),
        ("drawable-land-xxhdpi", 1600, 960),
        ("drawable-land-xxxhdpi", 1920, 1280),
        ("drawable-port-mdpi", 320, 480),
        ("drawable-port-hdpi", 480, 800),
        ("drawable-port-xhdpi", 720, 1280),
        ("drawable-port-xxhdpi", 960, 1600),
        ("drawable-port-xxxhdpi", 1280, 1920),
    ]
    for d_name, w, h in splashes:
        folder = os.path.join(res_dir, d_name)
        os.makedirs(folder, exist_ok=True)
        render_splash_screen(w, h).save(os.path.join(folder, "splash.png"), format="PNG")
        print(f"  [x] {d_name}/splash.png ({w}x{h})")

    print("\nAll DreamPix assets generated successfully!")


if __name__ == "__main__":
    import sys
    default_base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    base = sys.argv[1] if len(sys.argv) > 1 else default_base
    generate_all(base)
