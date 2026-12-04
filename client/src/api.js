const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:9000';

export async function api(path, body) {
  let res;
  try {
    res = await fetch(API_BASE + path, body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Server se connect nahi ho paya');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || 'Kuch galat ho gaya');
  return data;
}

export const CATEGORIES = {
  cleanliness: 'Cleanliness', water: 'Water Quality', seating: 'Seating',
  staff: 'Staff Behaviour', infrastructure: 'Infrastructure',
};

// Feedback link ka email poore tab me yaad rakhta hai
export function getEmail() {
  const fromUrl = new URLSearchParams(window.location.search).get('email');
  try {
    if (fromUrl) sessionStorage.setItem('email', fromUrl);
    return fromUrl || sessionStorage.getItem('email');
  } catch {
    return fromUrl;
  }
}
