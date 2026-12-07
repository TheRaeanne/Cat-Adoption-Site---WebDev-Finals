// ======================================================================
// IMAGE MANIFEST - every image used by the site is listed here.
// Drop your files into  /public/images/<subfolder>/  using the exact
// names below. Any missing file automatically shows a placeholder.
// To rename a file, just edit its path in this file (nothing else).
// ======================================================================
const B = `${import.meta.env.BASE_URL}images/`;
const EXT = 'png'; // extension for cat photos + shelter images (change to jpg/webp if needed)

export const IMG = {
  // Logo mark (header + footer)            -> public/images/brand/logo.png
  logo: `${B}brand/logo.png`,

  // Mascot artwork
  mascot: {
    hero: `${B}mascot/hero.png`,            // Home hero (big cat on the right)
    about: `${B}mascot/about.png`,          // About page (cat peeking over red card)
    shelter: `${B}mascot/shelter.png`,      // Shelter page (cat peeking over banner)
    success: `${B}mascot/request-sent.png`, // "Request Form Sent!" page
    auth: `${B}mascot/auth.png`,            // Sign up / Log in card
  },

  // About page photo next to "Connecting you to your paw-rtner!"
  aboutPhoto: `${B}about/shelter-photo.png`,

  // Team photos, in the same order as the TEAM list in pages/About.jsx
  team: [
    `${B}team/raeanne.png`,    // Raeanne Alexa Ravida
    `${B}team/charlotte.png`,  // Charlotte Arriane De Vera
    `${B}team/hailey.png`,     // Hailey Jade Cristobal
    `${B}team/yumee.png`,      // Yumee Lena Mauring
    `${B}team/gene.png`,       // Gene Lae Angella Bravo
  ],

  // Guide page card artwork (sleeping cats)
  guide: {
    browse: `${B}guide/browse.png`,
    connect: `${B}guide/connect.png`,
    adopt: `${B}guide/adopt.png`,
  },

  // User profile page
  profile: {
    cover: `${B}profile/cover.png`,   // blue cover banner
    avatar: `${B}profile/avatar.png`, // round profile photo
  },
};

// Cat photo: one file per cat, named after the cat's id (lowercase, dashes).
// e.g. Mochi -> public/images/cats/mochi.png, Dryer Lint -> dryer-lint.png,
// the second "Mimi" -> mimi-2.png. Full list: public/images/README.txt
// Optional extra photos for the profile gallery: <id>_2, <id>_3, <id>_4 (e.g. mochi_2.png).
export const catPhoto = (id, n = 1) => `${B}cats/${id}${n > 1 ? `_${n}` : ''}.${EXT}`;

// Shelter images: two files per shelter, named after its `key` in data.js (PARTNERS).
// e.g. PAWS -> public/images/shelters/paws-logo.png + paws-banner.png
export const shelterLogo = (key) => `${B}shelters/${key}-logo.${EXT}`;   // round icon
export const shelterBanner = (key) => `${B}shelters/${key}-banner.${EXT}`; // cover photo
