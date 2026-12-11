import { createContext, useContext, useEffect, useState } from 'react';
import { addPetHistory, deletePetHistory } from './api.js';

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
    setPets([]); // pet history now belongs to the account, so the next person doesn't see it
  };

  // Pet history is saved on the server (needs login). The list is reloaded from the server on the Profile page.
  const addPet = async (p) => {
    try {
      const res = await addPetHistory(p);
      setPets((x) => [...x, res.pet]);
    } catch (err) {
      alert(err.message || 'Could not save pet history');
    }
  };

  const removePet = async (i) => {
    const target = pets[i];
    if (!target) return;
    try {
      if (target.pet_id != null) await deletePetHistory(target.pet_id);
      setPets((x) => x.filter((q) => q !== target));
    } catch (err) {
      // Already deleted on the server (e.g. from another device): just drop it from the screen
      if (err.message === 'Pet not found.') setPets((x) => x.filter((q) => q !== target));
      else alert(err.message || 'Could not remove pet history');
    }
  };

  const value = {
    theme, toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    user,
    signIn: (adopter) => setUser(normalizeUser(adopter)),
    signOut,
    updateUser: (patch) => setUser((u) => ({ ...u, ...patch })),
    bookmarks, isBookmarked: (id) => bookmarks.includes(id),
    toggleBookmark: (id) => setBookmarks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id])),
    pets, setPets, addPet, removePet,
    adoptions, addAdoption: (a) => setAdoptions((x) => [...x, a]),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}