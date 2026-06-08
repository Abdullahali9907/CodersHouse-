// import axios from 'axios';

// const api = axios.create({
//     baseURL: process.env.REACT_APP_API_URL,
//     withCredentials: true,
//     headers: {
//         'Content-type': 'application/json',
//         Accept: 'application/json',
//     },
// });

// // List of all the endpoints
// export const sendOtp = (data) => api.post('/api/send-otp', data);
// export const verifyOtp = (data) => api.post('/api/verify-otp', data);
// export const activate = (data) => api.post('/api/activate', data);
// export const logout = () => api.post('/api/logout');
// export const createRoom = (data) => api.post('/api/rooms', data);
// export const getAllRooms = () => api.get('/api/rooms');
// export const getRoom = (roomId) => api.get(`/api/rooms/${roomId}`);

// // Interceptors
// api.interceptors.response.use(
//     (config) => {
//         return config;
//     },
//     async (error) => {
//         const originalRequest = error.config;
//         if (
//             error.response.status === 401 &&
//             originalRequest &&
//             !originalRequest._isRetry
//         ) {
//             originalRequest.isRetry = true;
//             try {
//                 await axios.get(
//                     `${process.env.REACT_APP_API_URL}/api/refresh`,
//                     {
//                         withCredentials: true,
//                     }
//                 );

//                 return api.request(originalRequest);
//             } catch (err) {
//                 console.log(err.message);
//             }
//         }
//         throw error;
//     }
// );

// export default api;


// frontend/src/http/index.js


import axios from 'axios';

const http = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5500',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// POST helper that accepts an optional AbortController signal
async function safePost(url, payload, signal) {
  try {
    // axios accepts a config object as third arg; pass the signal there
    const res = await http.post(url, payload, { signal });
    return res;
  } catch (err) {
    const normalized = {
      message: err?.message || 'Request failed',
      status: err?.response?.status,
      body: err?.response?.data,
      raw: err,
    };
    const e = new Error(normalized.message);
    e.status = normalized.status;
    e.body = normalized.body;
    e.raw = normalized.raw;
    throw e;
  }
}

// GET helper
async function safeGet(url) {
  try {
    const res = await http.get(url);
    return res;
  } catch (err) {
    const normalized = {
      message: err?.message || 'Request failed',
      status: err?.response?.status,
      body: err?.response?.data,
      raw: err,
    };
    const e = new Error(normalized.message);
    e.status = normalized.status;
    e.body = normalized.body;
    e.raw = normalized.raw;
    throw e;
  }
}

// Auth APIs
export const sendOtp = (payload, signal) => safePost('/api/send-otp', payload, signal);
export const verifyOtp = (payload, signal) => safePost('/api/verify-otp', payload, signal);
export const activate = (payload, signal) => safePost('/api/activate', payload, signal);
export const logout = (payload, signal) => safePost('/api/logout', payload, signal);
export const deleteRoom = async (roomId) =>

    http.delete(`/api/rooms/${roomId}`);

// Room APIs
export const createRoom = (payload, signal) => safePost('/api/rooms', payload, signal);
export const getAllRooms = () => safeGet('/api/rooms');
export const getRoom = (roomId) => safeGet(`/api/rooms/${roomId}`);

export default http;
