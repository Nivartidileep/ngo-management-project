# HopeBridge NGO Management System

A beginner-friendly React + Vite NGO frontend with Redux Toolkit, React Router,
Axios and a JSON Server demo backend.

## Requirements
- Node.js 18 or newer
- npm

## Install
```bash
npm install
```

## Run the backend
Open a terminal in this project folder:
```bash
npm run server
```
The demo API runs at http://localhost:5000.

## Run the frontend
Open a second terminal in this project folder:
```bash
npm run dev
```
Open http://localhost:5173.

## Demo login
- Email: admin@hopebridge.org
- Password: admin123

The demo login is stored locally in the browser. It is for learning/demo use only,
not production authentication. The API can be used without logging in for browsing
programs and events.

## Build for deployment
```bash
npm run build
```
Deploy the `dist` folder to Vercel. For a real deployment, connect a hosted API and
set `VITE_API_URL` to its base URL.
