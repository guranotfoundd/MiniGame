# Pastel Dino Run × TouHou — Cấu trúc tách thư mục

```text
pastel-dino-touhou/
├── index.html                        # Khung HTML sạch & thứ tự nạp script
├── README.md                         # Hướng dẫn & checklist khi release
├── css/
│   └── style.css                     # Giao diện Pastel, HUD, Modal, Responsive & Touch Bar
├── js/
│   ├── config.js                     # Chỉnh đường dẫn ảnh, tốc độ, điểm Boss, bán kính hitbox
│   ├── assets.js                     # Tự nạp 10 ảnh PNG từ images/ (tự fallback vector)
│   ├── audio.js                      # Âm thanh Web Audio API (không cần file MP3 ngoài)
│   ├── state.js                      # Quản lý trạng thái game, player, boss, canvas & props nền
│   ├── gameplay.js                   # Vật lý, sinh vật cản, Boss Fumo & 4 Spell Card TouHou
│   ├── renderer.js                   # Toàn bộ hàm vẽ Canvas (skyline, shop, đèn, dino, đạn)
│   ├── app.js                        # Sự kiện UI, bàn phím, cảm ứng/vuốt & vòng lặp chính
│   └── dev-tools.js                  # [DEV ONLY - XÓA KHI RELEASE] Nút Test Boss & phím B
└── images/                           # Copy 10 file PNG từ dino-bg-placeholders.zip vào đây!
    ├── bg_skyline_pink.png
    ├── bg_cloud_1.png
    ├── bg_shop_bakery.png
    ├── bg_beer_shop.png
    ├── bg_prop_lamp.png
    ├── bg_ground_tile.png
    ├── player_placeholder.png
    ├── obs_bug_placeholder.png
    ├── obs_deadline_placeholder.png
    └── obs_plane_placeholder.png
```

## Checklist khi Release (xóa nút Test Boss & Tải .ZIP)
1. Trong `index.html`:
   - Xóa dòng `<button id="testBossBtn" ...>👾 Test Boss</button>`
   - Xóa dòng `<script src="./js/dev-tools.js"></script>`
   - Xóa chữ ` • B: Gọi Boss test` trong `.pc-hint`
   - *(Nút Tải .ZIP chỉ có ở file Live Demo `dino-touhou-demo.html`, đã lược bỏ sẵn ở bản này)*
2. Xóa file `js/dev-tools.js`.
3. *(Tùy chọn)* Trong `css/style.css`: xóa block `.hud-btn.btn-zip` và `.hud-btn.btn-zip:hover`.
4. Game sẽ chạy sạch sẽ, không phát sinh bất kỳ lỗi console nào!

## Phím điều khiển
- `← / →` hoặc `A / D`: Tiến / Lùi
- `Space / ↑ / W`: Nhảy (giữ lâu nhảy cao, thả sớm nhảy thấp)
- `↓ / S`: Cúi / Rơi nhanh (Fast-fall)
- `Shift`: Focus đi chậm & hiện tâm tim ở chế độ TouHou
- `B`: *(DEV ONLY)* Gọi ngay đợt Boss tiếp theo để test
