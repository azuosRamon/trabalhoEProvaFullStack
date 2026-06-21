import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    withCredentials: true,
});

let accessToken ='';

export const setAccessToken = (token) =>{
    accessToken = token;
};

api.interceptors.request.use(
    (config)=>{
        if(accessToken){
            config.headers.Authorization = `Bearer ${accessToken}`
        }
        return config;
    }, (error)=> Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    async(error) =>{
        const originalRequest = error.config;

        if(error.response?.status ===401 && !originalRequest._retry){
            originalRequest._retry =true
            try {
                const response = await axios.post(`
                    ${import.meta.env.VITE_API_URL || 'http://localhost.3000'}/user/refresh`,
                    {},
                    {withCredentials: true}
                    );

                const newAccessToken = response.data.acessToken

                setAccessToken(newAccessToken);

                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);
            } catch(refreshError) {
                setAccessToken('');
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;