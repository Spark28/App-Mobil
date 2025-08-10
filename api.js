import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANTE: Reemplaza "localhost" con la IP de tu computadora
export const API_URL = 'http://192.168.1.27:5000';
export const SOCKET_URL = API_URL;

export const fetchWithAuth = async (url, options = {}) => {
    const token = await AsyncStorage.getItem('authToken');
    const headers = {
        ...options.headers,
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
    return fetch(`${API_URL}${url}`, { ...options, headers });
};

// Agrega estas funciones al final del archivo
export const loginWithQR = async (qrData) => {
  try {
    const response = await fetch(`${BASE_URL}/api/login-with-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ qrData }),
    });
    return await response.json();
  } catch (error) {
    console.error('Error in loginWithQR:', error);
    return { error: 'Network error' };
  }
};

export const generateWorkerQR = async (workerId) => {
  try {
    const token = await getAuthToken();
    const response = await fetch(`${BASE_URL}/api/generate-worker-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ workerId }),
    });
    return await response.json();
  } catch (error) {
    console.error('Error in generateWorkerQR:', error);
    return { error: 'Network error' };
  }
};