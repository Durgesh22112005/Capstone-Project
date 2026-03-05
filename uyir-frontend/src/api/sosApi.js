// src/api/sosApi.js
import axiosInstance from './axiosInstance';

export const triggerSOS = (data) => axiosInstance.post('/api/sos/trigger', data);
export const cancelSOS = (caseId, patientEmail) => axiosInstance.post(`/api/sos/cancel/${caseId}`, { patientEmail });
export const getCaseStatus = (caseId) => axiosInstance.get(`/api/sos/status/${caseId}`);
