# 🎂 Birthday Sage — Retro Bold Thank-You Experience

A personal, animated, multi-page birthday thank-you website with a **retro bold aesthetic**.

## ✨ Features

| Feature | Details |
|---|---|
| 🎨 Design | Retro bold typography (Fredoka One), warm orange/yellow/pink gradients |
| 📄 Pages | Landing → Interactive → Farewell (SPA, no reloads) |
| 🎬 Video | Funny YouTube embed with muted autoplay |
| 📸 Upload | Drag & drop photo upload with preview |
| 💌 Message | Typewriter-effect heartfelt message |
| 🎭 Character | Animated SVG waving guy (bounce + hand wave) |
| 🎉 Confetti | Canvas-based confetti on farewell page |
| 🎵 Music | Web Audio API background music toggle |
| 🔊 SFX | Click / success / whoosh sound effects |
| 😀 Emoji BG | Floating emojis animated across all pages |
| 📱 Responsive | Mobile-first, works on all screen sizes |

## 🚀 Deploy

### Netlify (Recommended)
1. Drag the `Birthday-Sage` folder into [app.netlify.com/drop](https://app.netlify.com/drop)
2. Done! Live in seconds.

### Vercel
```bash
npx vercel --prod
```

### Local (No Server Needed)
Just double-click `index.html` — works fully offline except YouTube embed (needs internet).

## 🗂️ Project Structure

```
Birthday-Sage/
├── index.html         ← Single-page app (all 3 pages)
├── css/
│   └── style.css      ← Retro bold design system
├── js/
│   └── main.js        ← Navigation, audio, animations
├── netlify.toml       ← Deployment config
└── README.md
```

## 🎨 Customization

| What | Where |
|---|---|
| Personalized message text | `js/main.js` → `TYPEWRITER_TEXT` constant |
| YouTube video ID | `index.html` → iframe `src` |
| Color palette | `css/style.css` → `:root` CSS variables |
| Character colors | `index.html` → SVG `fill` attributes |

## 📝 Credits

- Fonts: [Google Fonts](https://fonts.google.com) — Fredoka One, Righteous, Nunito
- Design inspiration: Retro Bold aesthetic
- Built with: Pure HTML, CSS & JavaScript (no frameworks, no build step)
