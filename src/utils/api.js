import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080', // URL da sua API
  withCredentials: false // se necessário
});

export default api;
