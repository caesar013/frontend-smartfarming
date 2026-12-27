import { clearSession } from './session'

export const API_URL = import.meta.env.VITE_API_URL

const send = async (path, options = {}) => {
  const token = localStorage.getItem('authToken')
  try {
    return await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Periksa koneksi Anda.')
  }
}

const errorMessage = (response, body, errors) => {
  if (response.status === 429) return 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.'
  if (Array.isArray(errors) && errors.length > 0) return errors.map((e) => e.message).join('; ')
  return body?.message || body?.error || `Permintaan API gagal (${response.status}).`
}

/**
 * Calls the backend and returns the JSON answer.
 * A refused call throws an error with `status`, `errors` (a list) and `body`.
 */
export const request = async (path, options) => {
  const response = await send(path, options)
  if (response.status === 204) return null

  // A proxy can answer with HTML, so an error body is not always JSON
  if (response.ok) return response.json()
  const body = await response.json().catch(() => null)

  // The backend also answers 401 when a normal user calls an admin route
  if (response.status === 401) {
    if (path !== '/auth/me' && (await send('/auth/me')).status !== 401) {
      throw Object.assign(new Error('Anda tidak memiliki akses untuk tindakan ini.'), { status: 401 })
    }
    clearSession()
    window.location.assign(`${import.meta.env.BASE_URL}login`)
    throw Object.assign(new Error('Sesi Anda telah berakhir. Silakan masuk kembali.'), { status: 401 })
  }

  // Some routes wrap the list: { errors: { errors: [...] } }
  const errors = body?.errors?.errors ?? body?.errors
  throw Object.assign(new Error(errorMessage(response, body, errors)), {
    status: response.status,
    errors,
    body,
  })
}

export const apiFetch = (endpoint, options) => request(`/api${endpoint}`, options)
