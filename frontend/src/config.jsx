// CHANGE: Vite uses import.meta.env
const API_URL = import.meta.env.VITE_API_URL || "https://cropguard.sholas.io/api";
export default API_URL;