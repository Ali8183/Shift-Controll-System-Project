import axios from 'axios'

export interface ApiResponse<T> {
  data: T
}

export interface ApiErrorResponse {
  errors?: string[]
  error?: string
}

export class ApiError extends Error {
  public readonly status?: number
  public readonly errors: string[]

  constructor(message: string, status?: number, errors: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const data = error.response?.data as ApiErrorResponse | undefined
    const errors = data?.errors || (data?.error ? [data.error] : [])
    const message = errors[0] || error.message || 'Bilinmeyen bir hata oluştu.'
    return Promise.reject(new ApiError(message, status, errors))
  },
)

export default api

