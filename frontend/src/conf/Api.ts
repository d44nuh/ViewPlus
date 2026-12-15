import axios from 'axios'

export const TOKEN_KEY = 'viewplus.token'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

// Sends the token of the signed-in user on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// A 401 with a saved token means the session expired: it is closed and the app starts again
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('viewplus.user')
      window.location.assign('/')
    }
    return Promise.reject(error)
  },
)

// Text to show for a failed request: the backend message or a generic one
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Cannot reach the server. Check that the backend is running.'
    const data = error.response.data as { message?: string; errors?: { msg: string }[] } | undefined
    return data?.errors?.[0]?.msg ?? data?.message ?? `Error ${error.response.status}`
  }
  return 'An unexpected error occurred.'
}

// HTTP status of a failed request (0 when the server did not answer)
export function errorStatus(error: unknown): number {
  return axios.isAxiosError(error) ? (error.response?.status ?? 0) : 0
}
