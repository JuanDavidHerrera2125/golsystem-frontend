import axios from 'axios'

// Configuración base de Axios
// Usa proxy de Vite para redirigir /api al backend (mismo puerto 5173)
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorInfo = {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      data: error.config?.data,
      responseData: error.response?.data,
      message: error.message
    }
    
    console.error('API Error Details:', errorInfo)
    
    // Si es un error 400, mostrar información adicional de validación
    if (error.response?.status === 400) {
      console.error('Validation Error - Request Data:', JSON.parse(error.config?.data || '{}'))
      console.error('Validation Error - Response:', error.response?.data)
    }
    
    return Promise.reject(error)
  }
)

// Interceptor para agregar token de autenticación y logging
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Log de la solicitud para debugging
    console.log('API Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      data: config.data,
      headers: config.headers
    })
    
    return config
  }
)

export default api
