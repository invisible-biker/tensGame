# Card Shedding Game - PWA Version

A Progressive Web App version of your card shedding game that works on phones, tablets, and computers!

## 📁 Files You Need

Save these files in a folder (e.g., `card-game-pwa/`):

1. **index.html** - Main HTML page
2. **game.js** - Core game logic
3. **ai.js** - AI player logic
4. **ui.js** - User interface and rendering
5. **manifest.json** - PWA configuration
6. **service-worker.js** - Offline support
7. **icon-192.png** - App icon (192x192px)
8. **icon-512.png** - App icon (512x512px)

## 🎨 Creating App Icons

You need two PNG icons:
- **icon-192.png** (192 x 192 pixels)
- **icon-512.png** (512 x 512 pixels)

### Quick Icon Creation:
1. Use any image editor (Preview on Mac, Paint, Photoshop, etc.)
2. Create a green background with playing card symbols 🃏
3. Save as PNG at exact sizes above
4. **Or use a simple placeholder:**
   - Create solid green squares at 192x192 and 512x512
   - Add text "Card Game" in white

### Free Online Tools:
- **Canva.com** - Easy drag & drop design
- **Favicon.io** - Convert text/image to icons
- **RealFaviconGenerator.net** - Generate all sizes

## 🚀 Hosting Options (All Free!)

### Option 1: GitHub Pages (Recommended)
**Pros:** Free, reliable, easy updates, custom domain support

**Steps:**
1. Create GitHub account at github.com
2. Create new repository: "card-game"
3. Upload all files to the repository
4. Go to Settings → Pages
5. Select "main" branch → Save
6. Your game will be at: `https://yourusername.github.io/card-game/`

**To Update:**
- Just upload new files to replace old ones
- Changes appear in ~1 minute

---

### Option 2: Netlify
**Pros:** Super easy drag-and-drop, automatic HTTPS

**Steps:**
1. Go to netlify.com
2. Sign up (free)
3. Drag your `card-game-pwa` folder onto the page
4. Done! You get a URL like `https://random-name.netlify.app`

**To Update:**
- Drag folder again to deploy new version

---

### Option 3: Vercel
**Pros:** Fast, modern, great for sharing

**Steps:**
1. Go to vercel.com
2. Sign up (free)
3. Click "Add New Project"
4. Upload your folder
5. Get URL like `https://card-game-abc123.vercel.app`

---

### Option 4: Neocities
**Pros:** Very simple, retro-friendly

**Steps:**
1. Go to neocities.org
2. Create free account
3. Upload files through web interface
4. Your site: `https://yourname.neocities.org`

---

## 📱 Installing on Devices

### iPhone/iPad (Safari):
1. Open your game URL in Safari
2. Tap the Share button (⬆)
3. Scroll and tap "Add to Home Screen"
4. Tap "Add"
5. App appears on home screen!

### Android (Chrome):
1. Open your game URL in Chrome
2. Tap the menu (⋮)
3. Tap "Add to Home screen" or "Install app"
4. Tap "Add" or "Install"
5. App appears on home screen!

### Desktop (Chrome, Edge):
1. Open your game URL
2. Look for install icon in address bar (⊕)
3. Click "Install"
4. App appears in your apps!

## 🎮 How to Play

**On Desktop:**
- Click cards to select
- Click "Play Cards" button
- Mouse controls

**On Mobile/Tablet:**
- Tap cards to select
- Tap "Play Cards" button
- Touch controls

**Cards are sorted by value for easy viewing!**

## 🔧 Customization

### Change Colors:
Edit `index.html`, find:
```css
background: #228b22;  /* Dark green */
```
Change to your color (use hex codes).

### Adjust AI Difficulty:
Edit `ui.js`, line ~20:
```javascript
ai = aiType === 'mcts' ? new ISMCTSAI(game.player2, 500) : ...
```
Change `500` to:
- `300` = Easier/Faster
- `1000` = Harder/Slower

### Change Font Sizes:
Edit CSS in `index.html` under `<style>` section.

## ✅ Testing Locally

Before deploying, test on your computer:

### Mac:
1. Open Terminal
2. Navigate to your folder: `cd ~/Desktop/card-game-pwa`
3. Start server: `python3 -m http.server 8000`
4. Open browser: `http://localhost:8000`

### Windows:
1. Open Command Prompt
2. Navigate to your folder: `cd C:\Users\YourName\Desktop\card-game-pwa`
3. Start server: `python -m http.server 8000`
4. Open browser: `http://localhost:8000`

Press Ctrl+C to stop the server.

## 🐛 Troubleshooting

**"Can't install on home screen"**
- Make sure you're using HTTPS (all hosting options above provide this)
- Clear browser cache and try again

**"AI is too slow"**
- Reduce MCTS simulations (see Customization above)
- Or use Simple AI mode

**"Cards don't show on mobile"**
- Check that all files are uploaded
- Try clearing browser cache
- Make sure icons are uploaded

**"Game doesn't work offline"**
- Play once while online to cache files
- Service worker needs HTTPS to work

## 📊 Performance

**Simple AI:**
- Instant responses
- Great for casual play
- Works on all devices

**MCTS AI:**
- 1-3 seconds per move
- Challenging opponent
- May be slow on older phones
- Plays fairly (doesn't see your cards!)

## 🔒 Privacy

- All game logic runs in your browser
- No data sent to servers
- No tracking or analytics
- Works offline after first visit
- Safe for family use

## 🎉 Sharing with Family

**Send them the link:**
- They open in browser
- Add to home screen
- Play anytime!

**No app store needed!**
**No installation required!**
**Works on any device!**

## 📱 Supported Devices

✅ iPhone (iOS 11.3+)
✅ iPad
✅ Android phones (Chrome)
✅ Mac (Safari, Chrome, Firefox, Edge)
✅ Windows (Chrome, Firefox, Edge)
✅ Linux (Chrome, Firefox)

## 🆘 Need Help?

**Quick Fixes:**
- Refresh the page (F5 or Cmd+R)
- Clear browser cache
- Try different browser
- Check all files are uploaded

**Icon Issues:**
- Icons must be exact pixel sizes
- Must be PNG format
- Check file names match manifest.json

## 🎊 You're Done!

Your family can now play on any device by:
1. Visiting your hosted URL
2. Adding to home screen
3. Playing offline anytime!

**Enjoy your game!** 🃏🎮

---

**Questions?** The code is well-commented - check the JavaScript files for details on how everything works.
