import api from './api';

export const searchBirthLocations = async (query, date = '', time = '') => {
  const { data } = await api.get('/reports/geocode', {
    params: { q: query, date, time },
  });
  return data.locations || [];
};

export const getTimezoneOffsetForZone = async (zone, date = '', time = '') => {
  const { data } = await api.get('/reports/timezone-offset', {
    params: { zone, date, time },
  });
  return data;
};

export const generateAstrologyReport = async (birthDetails) => {
  const { data } = await api.post('/reports/generate', birthDetails);
  return data.report;
};

export const getUserReports = async () => {
  const { data } = await api.get('/reports');
  return data.reports || [];
};

export const getReportById = async (id) => {
  const { data } = await api.get(`/reports/${id}`);
  return data.report;
};

export const deleteReportById = async (id) => {
  const { data } = await api.delete(`/reports/${id}`);
  return data;
};
