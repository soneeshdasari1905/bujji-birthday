# A Little World Made Just For You ❤️

An interactive, romantic midnight birthday surprise website created especially for **BUJJI** by **SONEESH**, counting down to **December 5, 2026 at 12:00 AM IST (Asia/Kolkata)**.

---

## ✨ Experience Highlights

1. **Magical Welcome Screen**: Full-screen dreamy midnight sky with twinkling stars, shooting stars, glowing moon, floating hearts, and an invitation button (`OPEN YOUR SURPRISE ❤️`).
2. **Midnight Countdown (IST)**: Live countdown locked to **December 5, 2026, 12:00 AM IST (`Asia/Kolkata`)**. Automatically transitions into the birthday celebration at midnight—or immediately if opened after midnight—with no negative timer. Includes an optional early-access preview toggle (`Preview Birthday Celebration` or `?preview=true`).
3. **The Birthday Reveal**: Glowing birthday typography (`HAPPY BIRTHDAY, BUJJI! ❤️`), floating balloons, fireworks, confetti bursts, and sparkling particles.
4. **A Message From My Heart**: Romantic paper-style digital letter with soft pink borders, handwritten typography, animated heart decorations, and a smooth typewriter effect (with an optional *Show Full Letter* / *Replay Writing* control).
5. **Four Special Wishes**: Four glassmorphism cards (*Happiness*, *Success*, *Love*, *Memories*) with Lucide icons, gradients, glowing borders, and hover animations.
6. **Interactive Surprise Gift**: Animated 3D-styled gift box that opens with emerging hearts, confetti, and a glowing hidden message.
7. **Final Birthday Celebration**: Emotional finale with fireworks, floating hearts, signature (`— Soneesh`), and a `REPLAY YOUR SURPRISE ❤️` button.
8. **Background Music Player**: Starts on user interaction, persists across sections, supports play/pause via a floating equalizer button, uses a configurable local audio file, and falls back gracefully to a built-in Web Audio API music-box melody if the audio file is missing.

---

## 📁 Project Structure

```text
bujji-birthday/
│
├── index.html          # Semantic HTML5 structure for all 7 sections
├── style.css           # Dreamy Romantic Midnight theme, glassmorphism & responsive layout
├── script.js           # IST countdown, GSAP animations, canvases, gift & audio engine
│
├── assets/
│   ├── images/
│   │   └── midnight-floral.svg
│   ├── music/
│   │   └── birthday-melody.wav
│   └── icons/
│       └── favicon.svg
│
└── README.md
```

---

## 🎵 Customizing the Background Music

By default, the site plays the original royalty-free music-box track at `assets/music/birthday-melody.wav`.

To use your own local `.mp3` or `.wav` file:
1. Place your audio file inside `assets/music/` (for example, `assets/music/our-song.mp3`).
2. Open `script.js` and update `CONFIG.musicSrc`:
   ```js
   musicSrc: 'assets/music/our-song.mp3',
   ```
If an audio file is missing or cannot load, the player automatically falls back to the built-in gentle Web Audio API melody without breaking the experience.

---

## 💻 Running Locally

Because browsers work best with local audio and assets over HTTP, run a simple local server from the `bujji-birthday` directory:

### Option 1: Python
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Option 2: VS Code Live Server
1. Open the `bujji-birthday` folder in VS Code.
2. Right-click `index.html` and select **Open with Live Server**.

### Early Preview Before December 5, 2026
Click **Preview Birthday Celebration** on the countdown screen, or append `?preview=true` to the URL (e.g. `http://localhost:8000/?preview=true`).

---

## 🚀 Deploying to GitHub Pages

1. Create a new repository on GitHub (e.g., `bujji-birthday`).
2. Initialize Git and push the project files:
   ```bash
   git init
   git add .
   git commit -m "Create birthday surprise website for Bujji"
   git branch -M main
   git remote add origin https://github.com/<your-username>/bujji-birthday.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
5. Click **Save**. Within 1–2 minutes, GitHub Pages will publish your live URL (e.g., `https://<your-username>.github.io/bujji-birthday/`).

---

Made with ❤️ especially for **BUJJI** by **Soneesh**.
