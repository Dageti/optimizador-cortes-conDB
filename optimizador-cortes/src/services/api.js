const API_URL = 'http://localhost:8000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const loginUsuario = async (username, password) => {
  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);

  const res = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString()
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Error al iniciar sesión');
  }
  return res.json();
};

export const registrarUsuario = async (username, password) => {
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Error al registrar usuario');
  }
  return res.json();
};

export const getProyectos = async () => {
  const res = await fetch(`${API_URL}/projects`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Error al obtener proyectos');
  return res.json();
};

export const crearProyecto = async (proyecto) => {
  const res = await fetch(`${API_URL}/projects`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(proyecto)
  });
  if (!res.ok) throw new Error('Error al guardar proyecto');
  return res.json();
};

export const actualizarProyecto = async (id, proyecto) => {
  const res = await fetch(`${API_URL}/projects/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(proyecto)
  });
  if (!res.ok) throw new Error('Error al actualizar proyecto');
  return res.json();
};

export const eliminarProyecto = async (id) => {
  const res = await fetch(`${API_URL}/projects/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Error al eliminar proyecto');
  return res.json();
};
