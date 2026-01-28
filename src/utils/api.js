import axios from 'axios'

export const AxiosInstance = axios.create({
    // baseURL: "https://fare.maximtrip.com/api",
    // baseURL: 'http://localhost:8003/api',
    baseURL: 'https://maximtrip-test.onrender.com/api',
    headers: {
        'Content-Type': 'application/json',
    },
})

AxiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('maximtrip_token') || sessionStorage.getItem('maximtrip_token')

    if (token) {
        config.headers = config.headers || {} // ✅ SAFETY FIX
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

AxiosInstance.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message = error?.response?.data?.message || error?.message || 'Unknown API error'
        return Promise.reject(new Error(message))
    }
)

// import axios from 'axios'

// export const AxiosInstance = axios.create({
//     // baseURL: "https://fare.maximtrip.com/api",
//     baseURL: 'http://localhost:8003/api',
//     headers: {
//         'Content-Type': 'application/json',
//     },
// })

// AxiosInstance.interceptors.request.use((config) => {
//     const token = localStorage.getItem('maximtrip_token') || sessionStorage.getItem('maximtrip_token')

//     if (token) {
//         config.headers.Authorization = `Bearer ${token}`
//     }

//     return config
// })

// AxiosInstance.interceptors.response.use(
//     (response) => response.data,
//     (error) => {
//         const message = error?.response?.data?.message || error?.message || 'Unknown API error'
//         return Promise.reject(new Error(message))
//     }
// )
