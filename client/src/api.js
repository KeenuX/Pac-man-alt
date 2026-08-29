const API_BASE = (import.meta.env && import.meta.env.VITE_API_URL) 
  ? import.meta.env.VITE_API_URL 
  : '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || `HTTP error ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.error(`API error (${endpoint}):`, error);
    throw error;
  }
}

export async function submitScore(username, score, level) {
  return request('/scores', {
    method: 'POST',
    body: { username, score, level }
  });
}

export async function getHighScores() {
  return request('/scores', {
    method: 'GET'
  });
}

export async function createUser(username) {
  return request('/users', {
    method: 'POST',
    body: { username }
  });
}

export async function getUser(username) {
  return request(`/users/${encodeURIComponent(username)}`, {
    method: 'GET'
  });
}

export async function checkHealth() {
  return request('/health', {
    method: 'GET'
  });
}