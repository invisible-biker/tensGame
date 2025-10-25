# Quick Start Guide - Card Game PWA

## 🎯 What You Have

A complete Progressive Web App (PWA) version of your card shedding game that works on:
- ✅ Your Mac laptop
- ✅ iPhones & iPads
- ✅ Android phones & tablets
- ✅ Any computer with a web browser

## 📦 Step-by-Step Setup (5 minutes)

### Step 1: Create Icons
1. Open `icon-generator.html` in your browser (double-click it)
2. Customize colors if you want (or keep the green theme)
3. Click "Download icon-192.png"
4. Click "Download icon-512.png"
5. Save both files

### Step 2: Gather All Files
Put these 8 files in one folder (e.g., `card-game`):
- ✅ index.html
- ✅ game.js
- ✅ ai.js
- ✅ ui.js
- ✅ manifest.json
- ✅ service-worker.js
- ✅ icon-192.png (you just created)
- ✅ icon-512.png (you just created)

### Step 3: Host It (Choose One)

#### Option A: GitHub Pages (Best for Tech-Savvy)
1. Create GitHub account
2. Create new repository
3. Upload all 8 files
4. Enable Pages in Settings
5. Share the URL!

#### Option B: Netlify (Easiest!)
1. Go to netlify.com
2. Sign up (free)
3. Drag your folder onto the page
4. Get your URL immediately!
5. Share with family!

#### Option C: Vercel
1. Go to vercel.com
2. Sign up (free)
3. Upload folder
4. Get URL!

**That's it!** Your game is now live on the internet!

## 📱 Using It

### On Your Mac:
1. Open the URL in Chrome/Safari
2. Look for install button in address bar
3. Click to install as app
4. Plays just like your Python version!

### On iPhone:
1. Open URL in Safari
2. Tap Share button
3. "Add to Home Screen"
4. Tap the app icon to play!

### On Android:
1. Open URL in Chrome
2. Tap "Install App" prompt
3. Or Menu → "Add to Home Screen"
4. Tap the app icon to play!

## 🎮 Features

✅ Works offline after first visit
✅ Touch controls for mobile
✅ Mouse/keyboard for desktop
✅ Same game rules as Python version
✅ Simple AI or Smart MCTS AI
✅ Automatic card sorting
✅ Shows what cards were played
✅ Responsive design for all screens

## 🔄 Making Changes

**To update the game:**
1. Edit the JavaScript files
2. Re-upload to your hosting service
3. Changes appear instantly!

**Common edits:**
- Colors: Edit CSS in `index.html`
- AI difficulty: Change simulation count in `ui.js`
- Font sizes: Adjust in `index.html` CSS

## 🎊 Share With Family

Just send them your URL!

Example:
```
Hey! Check out this card game I made:
https://yourname.github.io/card-game/

You can add it to your phone's home screen to play offline!
```

## 🆘 Quick Troubleshooting

**Can't see the game?**
- Check all 8 files are uploaded
- Clear browser cache (Cmd+Shift+R on Mac)
- Try different browser

**Can't install on home screen?**
- Must use HTTPS (all free hosts provide this)
- Icons must be named exactly: icon-192.png and icon-512.png

**AI too slow on phone?**
- Use Simple AI mode instead of MCTS
- Or reduce MCTS simulations in ui.js

## 📊 What's Different from Python Version?

**Better:**
- ✅ Works on phones & tablets
- ✅ No installation needed
- ✅ Share with one link
- ✅ Automatic updates
- ✅ Touch controls
- ✅ Works offline

**Same:**
- ✅ All game rules identical
- ✅ Same AI logic (ISMCTS fair play)
- ✅ Same scoring
- ✅ Same strategy

## 🎯 Next Steps

1. **Test locally first:**
   ```bash
   cd ~/Desktop/card-game
   python3 -m http.server 8000
   # Open: http://localhost:8000
   ```

2. **Deploy to Netlify** (easiest)

3. **Share with family!**

4. **Add to your devices' home screens**

## 💡 Pro Tips

- **For best mobile experience:** Add to home screen (works offline!)
- **For fastest AI:** Use Simple AI mode
- **For challenge:** Use MCTS AI with 1000 simulations
- **For customization:** All code is well-commented
- **For debugging:** Open browser console (F12) to see errors

## 🎉 You're All Set!

Your card game is now:
- 🌐 On the web
- 📱 On phones
- 💻 On laptops
- 🎮 Ready to play anywhere!

**Enjoy!** 🃏

---

Questions? Check `README_PWA.md` for detailed documentation.
