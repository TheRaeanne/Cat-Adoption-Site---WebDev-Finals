export async function getCats({ limit = 12, offset = 0 } = {}) {
  const response = await fetch(`/api/cats?limit=${limit}&offset=${offset}`);

  if (!response.ok) {
    throw new Error('Could not load cats');
  }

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
