# Bible Learners Kids

An interactive 3D Bible storybook world for **Bible Learners Kids TV** (`@BibleLearnersKidstv`), built with React, Vite, and Three.js.

## Features
- **Interactive 3D Floating Island** with hover highlights, smooth camera fly-to presets, and Day / Golden / Bedtime Night lighting modes
- **Noah's Ark & Rainbow Cove** with bobbing ark, dove, giraffe, animated rainbow, Genesis 9:13, quiz, and featured YouTube story
- **Golden Story Bible & Chloe** with memory verse cards and paired Christmas Short
- **Virtue & Prayer Tree** with glowing interactive lanterns, prayers, daily challenges, and prayer Short
- **Worship Hill & Golden Harp** with playable Web Audio pentatonic harp notes and praise melody
- **Kids TV Stage** with animated 3D TV screen, inline `youtube-nocookie.com` video & Shorts theater, and direct YouTube links

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Deploy to Vercel or Netlify
1. **Vercel:** Run `npx vercel --prod` inside this folder, or push to GitHub and import the repo in Vercel (Framework preset: **Vite**, Output directory: `dist`).
2. **Netlify:** Drag and drop the generated `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect your GitHub repo (Build command: `npm run build`, Publish directory: `dist`).
