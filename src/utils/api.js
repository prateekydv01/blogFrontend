import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
});
console.log(process.env.REACT_APP_API_URL);
export default api;
