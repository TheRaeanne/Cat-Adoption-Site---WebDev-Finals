import { createContext, useContext, useEffect, useState } from 'react';

// ===== Global state: theme, user, bookmarks, adoptions (saved in localStorage) =====
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

function normalizeUser(adopter) {
  if (!adopter) return null;

  const firstName = adopter.first_name || adopter.firstName || '';
  const lastName = adopter.last_name || adopter.lastName || '';
  const combinedName = [firstName, lastName].filter(Boolean).join(' ').trim();
  const fullName = combinedName || adopter.full_name || adopter.name || '';

  return {
    firstName,
    lastName,
    name: fullName,
    userId: adopter.adopter_id != null
      ? String(adopter.adopter_id)
      : adopter.id != null
        ? String(adopter.id)
        : adopter.userId != null
          ? String(adopter.userId)
          : '',
    email: adopter.email || '',
    phone: adopter.contact_number || adopter.phone || '',
    address: adopter.address || '',
    birthday: adopter.birthday || '',
    age: adopter.age || '',
    gender: adopter.gender || '',
    bio: adopter.bio || '',
  };
}


export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => load('py-theme', 'light'));
  const [user, setUser] = useState(() => load('py-user', null));
  const [bookmarks, setBookmarks] = useState(() => load('py-bookmarks', []));
  const [pets, setPets] = useState(() => load('py-pets', []));
  const [adoptions, setAdoptions] = useState(() => load('py-adoptions', []));

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('py-theme', JSON.stringify(theme)); }, [theme]);
  useEffect(() => localStorage.setItem('py-user', JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem('py-bookmarks', JSON.stringify(bookmarks)), [bookmarks]);
  useEffect(() => localStorage.setItem('py-pets', JSON.stringify(pets)), [pets]);
  useEffect(() => localStorage.setItem('py-adoptions', JSON.stringify(adoptions)), [adoptions]);

  const signOut = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = {
    theme, toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    user,
    signIn: (adopter) => setUser(normalizeUser(adopter)),
    signOut,
    updateUser: (patch) => setUser((u) => ({ ...u, ...patch })),
    bookmarks, isBookmarked: (id) => bookmarks.includes(id),
    toggleBookmark: (id) => setBookmarks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id])),
    pets, addPet: (p) => setPets((x) => [...x, p]), removePet: (i) => setPets((x) => x.filter((_, j) => j !== i)),
    adoptions, addAdoption: (a) => setAdoptions((x) => [...x, a]),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
