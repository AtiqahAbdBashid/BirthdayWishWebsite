# The Birthday Wish (Demo)

An interactive birthday website where friends send wishes and the birthday person unlocks them by playing a short game.
This is the demo version: it runs entirely in the browser, with no database, backend or sign-in.

**Live demo:** https://thebirthdaywishdemo.vercel.app/
Password: `demo123`

## How it works

1. **Landing page:** a "Happy Birthday" greeting with falling petals, a photo carousel and background music.
2. **Password:** "Open Your Surprise" asks for the birthday person's password.
3. **Birthday Quest:** three levels that unlock in order:
   - **Memory Match:** flip cards to find pairs of photos. Each match shows a short caption.
   - **Balloon Pop:** pop 15 balloons in 30 seconds.
   - **Quiz:** questions about the birthday person. A wrong answer shakes and lets you try again.
4. **The surprise:** the wishes dashboard (a grid or swipeable cards) and a personal letter.

Friends send wishes from **Send a birthday wish** (`/demo-wish`): a text message, a photo or a short video.

## Features

- **Wishes without accounts:** wishes are saved in the browser. Senders can edit or delete their own wishes later from the same browser.
- **Three languages:** English, Bahasa Melayu and Türkçe, switched from the toggle at the bottom-left.
- **Admin dashboard:** the "Admin Dashboard" button changes the name, password, birthday date, letter, carousel photos, music and colour theme.
- **Themes:** pastel pink, blue and yellow.
- **Mobile-friendly:** built for phones first.

## Demo limitations

Everything is stored in the visitor's own browser:

- Wishes live in IndexedDB, so a wish sent on one device doesn't appear on another.
- Admin settings and game progress live in localStorage.
- Clearing site data resets everything to the built-in demo content.

A real deployment would need a backend (such as Supabase) to share wishes between people.

## Run it locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Customising

| What | Where |
| --- | --- |
| Default name, password, letter, sample photos | `context/DemoConfigContext.tsx` |
| Sample wishes shown on the dashboard | `components/BirthdayDashboard.tsx` |
| Quiz questions and memory-game photos and captions | `content/demo.ts` |
| Site text in each language, or adding a language | `lib/i18n.tsx` |
| Theme colours and backgrounds | `lib/themes.ts` |
| Photos, music and sounds | `public/` |

## Built with

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide icons and canvas-confetti.
