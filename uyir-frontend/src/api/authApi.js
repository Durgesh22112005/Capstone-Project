// src/api/authApi.js
import axiosInstance from './axiosInstance';

export const registerUser = (data) => axiosInstance.post('/api/auth/register', data);
export const verifyOtp = (data) => axiosInstance.post('/api/auth/verify-otp', data);
export const loginUser = (data) => axiosInstance.post('/api/auth/login', data);
export const resendOtp = (email) => axiosInstance.post(`/api/auth/resend-otp?email=${email}`);
