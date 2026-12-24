import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const userService = {
  // Get current user profile
  getCurrentUser: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Update current user profile
  updateCurrentUser: async (profileData) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_BASE_URL}/users/me`, profileData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  // Get all users (admin only)
  getAllUsers: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/users`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Get user by ID (admin only)
  getUserById: async (id) => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/users/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Update user (admin only)
  updateUser: async (id, profileData) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_BASE_URL}/users/${id}`, profileData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  // Deactivate user (admin only) — soft delete, sets status=false
  deactivateUser: async (id) => {
    const token = localStorage.getItem('token');
    const response = await axios.delete(`${API_BASE_URL}/users/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Delete user (admin only) — alias for deactivate; there is no hard delete
  deleteUser: async (id) => {
    return userService.deactivateUser(id);
  },

  // Toggle account status (admin only)
  updateUserStatus: async (id, status) => {
    const token = localStorage.getItem('token');
    const url = status
      ? `${API_BASE_URL}/users/${id}/activate`
      : `${API_BASE_URL}/users/${id}`;
    const response = await axios({
      method: status ? 'put' : 'delete',
      url,
      headers: { Authorization: `Bearer ${token}` },
      ...(status ? { data: {} } : {}),
    });
    return response.data;
  },

  // Activate user (admin only)
  activateUser: async (id) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_BASE_URL}/users/${id}/activate`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
};

export default userService;