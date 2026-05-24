# BehaviorShield — Deployment Guide

## Files
```
behaviorshield/
├── index.html          ← Landing page (open this)
├── dashboard.html      ← Live dashboard
├── css/
│   ├── style.css       ← Main site styles
│   └── dashboard.css   ← Dashboard styles
└── js/
    ├── main.js         ← Landing page scripts
    └── dashboard.js    ← Dashboard scripts
```

## Deploy Options

### Option 1 — Open Locally
Just open `index.html` in any modern browser. No server needed.

### Option 2 — GitHub Pages
1. Push this folder to a GitHub repo
2. Settings → Pages → Deploy from branch → `main` → `/root`
3. Your site is live at `https://<username>.github.io/<repo>`

### Option 3 — Netlify (Recommended)
1. Go to [netlify.com](https://netlify.com)
2. Drag and drop this folder onto the deploy area
3. Done — live in 30 seconds

### Option 4 — Vercel
```bash
npx vercel --prod
```
Select this folder when prompted.

### Option 5 — Any Static Host
Upload all files to any web host (Hostinger, cPanel, AWS S3 static, Firebase Hosting etc.)
Maintain the folder structure exactly as-is.

## Requirements
- Modern browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for Google Fonts CDN)
- No backend, no build step, no dependencies to install

## Team
**Team Nyquist Nexus — SRMIST Kattankulathur**
Hackathon Submission 2025
