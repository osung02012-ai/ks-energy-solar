from PIL import Image, ImageDraw, ImageFont, ImageFilter

NAVY = (5, 15, 26)
GOLD = (245, 166, 35)
GOLD_SOFT = (255, 196, 94)
WHITE = (255, 255, 255)
FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"

W, H = 1200, 630
card = Image.new("RGB", (W, H), NAVY)

# --- background photo, cover-cropped ---
photo = Image.open("ks-energy-solar/assets/hero-rooftop.jpg").convert("RGB")
pw, ph = photo.size
scale = max(W / pw, H / ph)
photo = photo.resize((int(pw * scale + 1), int(ph * scale + 1)), Image.LANCZOS)
pw, ph = photo.size
left = (pw - W) // 2
top = (ph - H) // 2
photo = photo.crop((left, top, left + W, top + H))
card.paste(photo, (0, 0))

# --- navy gradient overlay (strong on left, clear on right) ---
overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
px = overlay.load()
for x in range(W):
    t = x / (W - 1)
    if t < 0.52:
        a = 248
    elif t < 0.82:
        a = int(248 - (t - 0.52) / 0.30 * 175)
    else:
        a = 73
    for y in range(H):
        py = px[x, y]
        px[x, y] = (NAVY[0], NAVY[1], NAVY[2], a)
card = Image.alpha_composite(card.convert("RGBA"), overlay).convert("RGB")

d = ImageDraw.Draw(card)

# --- sun mark ---
cx, cy, r = 92, 96, 20
for i in range(8):
    import math
    ang = math.radians(i * 45)
    x1 = cx + math.cos(ang) * (r + 9)
    y1 = cy + math.sin(ang) * (r + 9)
    x2 = cx + math.cos(ang) * (r + 19)
    y2 = cy + math.sin(ang) * (r + 19)
    d.line([(x1, y1), (x2, y2)], fill=GOLD, width=5)
d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GOLD)

f_brand = ImageFont.truetype(FONT, 34)
d.text((144, 76), "KS에너지", font=f_brand, fill=WHITE, stroke_width=1, stroke_fill=WHITE)

# --- eyebrow ---
f_eyebrow = ImageFont.truetype(FONT, 22)
d.text((92, 176), "공장·물류창고 지붕 태양광 임대", font=f_eyebrow, fill=GOLD_SOFT)
d.line([(92, 218), (232, 218)], fill=GOLD, width=3)

# --- headline ---
f_h1 = ImageFont.truetype(FONT, 62)
d.text((90, 240), "노는 지붕이,", font=f_h1, fill=WHITE, stroke_width=2, stroke_fill=WHITE)
d.text((90, 320), "매달 들어오는", font=f_h1, fill=WHITE, stroke_width=2, stroke_fill=WHITE)
d.text((90, 400), "연금이 됩니다", font=f_h1, fill=GOLD, stroke_width=2, stroke_fill=GOLD)

# --- subline ---
f_sub = ImageFont.truetype(FONT, 25)
d.text((92, 496), "초기비용 0원 · 단기 선납 목돈 + 20년 연금식 임대료", font=f_sub, fill=(230, 238, 246))

# --- bottom chips ---
f_chip = ImageFont.truetype(FONT, 20)
chips = ["150평 이상", "12시간 A/S", "20년 모니터링"]
x = 92
for c in chips:
    tw = d.textlength(c, font=f_chip)
    box = [x, 552, x + tw + 34, 596]
    d.rounded_rectangle(box, radius=22, outline=(255, 255, 255, 90), width=1)
    d.text((x + 17, 560), c, font=f_chip, fill=(255, 255, 255))
    x = box[2] + 12

card.save("ks-energy-solar/assets/og-image.png", optimize=True)
print("saved", card.size)
