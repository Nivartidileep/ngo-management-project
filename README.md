# NGO-MANAGEMENT website (React + Vite)

Pages: Home, Programs, Events, Donations, Saved, Login (admin panel after login).
Data is stored in the browser (localStorage). No backend or database needed.

## Run
1. Install Node.js (v18 or newer)
2. In this folder run `npm install`, then `npm run dev` (or double click `start.bat` on Windows)
3. Open http://localhost:5173

Admin login: **admin / admin123** (manage donors, volunteers, events, donations)

## Hero photo
Put your photo at `public/hero.jpg`. Without it a dark green background is shown.

## Deploy
`npm run build` creates the `dist` folder. Upload the project to GitHub and import it in Vercel (Framework: Vite).
