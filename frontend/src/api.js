// This file is the only place that talks to the backend.

export async function getCats({ limit = 12, offset = 0 } = {}) {
  const response = await fetch(`/api/cats?limit=${limit}&offset=${offset}`);

  if (!response.ok) {
    throw new Error('Could not load cats');
  }

  // Returns { cats: [...], total, limit, offset }
  return response.json();
}

export async function registerUser({ full_name, email, password }) {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ full_name, email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not create account');
  }

  if (data.token) {
    localStorage.setItem('token', data.token);
  }

  return data;
}

export async function loginUser({ email, password }) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not log in');
  }

  if (data.token) {
    localStorage.setItem('token', data.token);
  }

  return data;
}
export async function getMe() {
  const token = localStorage.getItem('token');
  const response = await fetch('/api/auth/me', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not load profile');
  }

  return data;
}

export async function updateMe({ full_name, contact_number, address }) {
  const token = localStorage.getItem('token');
  const response = await fetch('/api/auth/me', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ full_name, contact_number, address }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not update profile');
  }

  return data;
}

export async function addPetHistory(petData) {
  const token = localStorage.getItem('token');
  const response = await fetch('/api/auth/me/pets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(petData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not save pet history');
  }

  return data;
}

export async function deletePetHistory(petId) {
  const token = localStorage.getItem('token');
  const response = await fetch(`/api/auth/me/pets/${petId}`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not remove pet history');
  }

  return data;
}
export async function getFaqs() {
  const response = await fetch('/api/faqs');

  if (!response.ok) {
    throw new Error('Could not load FAQs');
  }

  return response.json();
}

export async function createFaq({ question, answer, category }) {
  const response = await fetch('/api/faqs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, answer, category }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not create FAQ');
  }

  return data;
}
