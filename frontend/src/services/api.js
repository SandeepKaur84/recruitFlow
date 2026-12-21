import axios from "axios";

const api = axios.create({
    // Production: same address as the website ("/api/v1"). Dev: the local backend.
    baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000/api/v1' : '/api/v1'),
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            if (error.response.status === 401) {
                console.log("Unauthorized - redirect to login");
            }
        } else {
            console.log("Network Error");
        }

        return Promise.reject(error);
    }
)

export default api;