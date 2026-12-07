# Pawsitively Yours (React + Vite)

    npm install
    npm run dev

- Routes (HashRouter): `/` `/about` `/adoption` `/adoption/:id` `/adoption/:id/apply` `/guide` `/shelter` `/contact` `/account`
- Colors / fonts / dark theme: CSS variables at the top of `src/styles.css`
- Data (cats, shelters, FAQs, reviews): `src/data.js`
- The other images (logo, mascots, team and so on) use full paths in src/images.js. Edit the path there if a file isn't a .png.
- "Google Sans" is not on Google Fonts; the body font falls back to DM Sans unless Google Sans is installed/self-hosted.
- Demo: Sign up / Log in opens the Haruki Shin profile. State is saved in localStorage.
