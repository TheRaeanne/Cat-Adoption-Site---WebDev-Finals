import { createContext, useContext, useEffect, useState } from 'react';

// ===== Global state: theme, user, bookmarks, adoptions (saved in localStorage) =====
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

// Demo profile shown after sign up / log in
export const DEMO_USER = {
  name: 'Haruki Shin Dela Cruz', userId: 'A1B2C3', bio: 'Cat mom of 4, graphic designer on the side.',
  email: 'harukunmoyena0123@gmail.com', phone: '0123334455', address: 'Quezon City, Metro Manila',
  birthday: 'August 21, 2004', age: '20', gender: 'Female',
};
const DEMO_PETS = [
  { type: 'Dog', age: '4 years old', gender: 'Female', breed: 'Belgian Malinois', vaccinated: 'Vaccinated', since: '2023-Present', traits: 'Hyperactive, Very friendly' },
  { type: 'Dog', age: '4 years old', gender: 'Male', breed: 'Belgian Malinois', vaccinated: 'Vaccinated', since: '2023-Present', traits: 'Hyperactive, Very friendly' },
];

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => load('py-theme', 'light'));
  const [user, setUser] = useState(() => load('py-user', null));
  const [bookmarks, setBookmarks] = useState(() => load('py-bookmarks', []));
  const [pets, setPets] = useState(() => load('py-pets', DEMO_PETS));
  const [adoptions, setAdoptions] = useState(() => load('py-adoptions', []));

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('py-theme', JSON.stringify(theme)); }, [theme]);
  useEffect(() => localStorage.setItem('py-user', JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem('py-bookmarks', JSON.stringify(bookmarks)), [bookmarks]);
  useEffect(() => localStorage.setItem('py-pets', JSON.stringify(pets)), [pets]);
  useEffect(() => localStorage.setItem('py-adoptions', JSON.stringify(adoptions)), [adoptions]);

  const value = {
    theme, toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    user, signIn: () => setUser(DEMO_USER), signOut: () => setUser(null),
    updateUser: (patch) => setUser((u) => ({ ...u, ...patch })),
    bookmarks, isBookmarked: (id) => bookmarks.includes(id),
    toggleBookmark: (id) => setBookmarks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id])),
    pets, addPet: (p) => setPets((x) => [...x, p]), removePet: (i) => setPets((x) => x.filter((_, j) => j !== i)),
    adoptions, addAdoption: (a) => setAdoptions((x) => [...x, a]),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
