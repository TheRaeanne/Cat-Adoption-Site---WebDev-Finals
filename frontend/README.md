# Pawsitively Yours (React + Vite)

    npm install
    npm run dev

- Routes (HashRouter): `/` `/about` `/adoption` `/adoption/:id` `/adoption/:id/apply` `/guide` `/shelter` `/contact` `/account`
- Colors / fonts / dark theme: CSS variables at the top of `src/styles.css`
- Data (cats, shelters, FAQs, reviews): `src/data.js`
- Art placeholders: search the project for `TODO(art)`. Logo, mascot, and cat photos live in `src/components/Art.jsx`; cat photos can also be set via `photo` in `src/data.js`.
- "Google Sans" is not on Google Fonts; the body font falls back to DM Sans unless Google Sans is installed/self-hosted.
- Demo: Sign up / Log in opens the Haruki Shin profile. State is saved in localStorage.
