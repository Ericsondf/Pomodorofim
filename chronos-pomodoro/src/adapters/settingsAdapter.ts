const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';

function getToken(): string {
  return sessionStorage.getItem('chronos-auth-token') || '';
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

async function handleResponse(response: Response) {
  if (response.status === 401) {
    const err = new Error('Sessão expirada. Faça login novamente.');
    (err as any).status = 401;
    throw err;
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Erro na requisição');
  }
  return response.json();
}

export const settingsAdapter = {
  async getSettings() {
    const response = await fetch(`${API_URL}/settings`, {
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  async saveSettings(data: {
    workTime: number;
    shortBreakTime: number;
    longBreakTime: number;
  }) {
    const response = await fetch(`${API_URL}/settings`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
};
