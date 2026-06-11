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

export const tasksAdapter = {
  async getTasks() {
    const response = await fetch(`${API_URL}/tasks`, { headers: authHeaders() });
    return handleResponse(response);
  },

  async createTask(task: {
    id: string;
    name: string;
    duration: number;
    type: string;
    startDate: number;
  }) {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(task),
    });
    return handleResponse(response);
  },

  async completeTask(id: string, completeDate: number) {
    const response = await fetch(`${API_URL}/tasks/${id}/complete`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ completeDate }),
    });
    return handleResponse(response);
  },

  async interruptTask(id: string, interruptDate: number) {
    const response = await fetch(`${API_URL}/tasks/${id}/interrupt`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ interruptDate }),
    });
    return handleResponse(response);
  },

  async deleteTasks() {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (response.status === 401) {
      const err = new Error('Sessão expirada. Faça login novamente.');
      (err as any).status = 401;
      throw err;
    }
    if (!response.ok && response.status !== 204) {
      throw new Error('Erro ao deletar tarefas');
    }
  },
};
