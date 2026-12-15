import { create } from 'zustand'
import { TOKEN_KEY } from '../../../conf/Api'
import type { User } from '../types'

const USER_KEY = 'viewplus.user'

type AuthState = {
  user: User | null
  login: (token: string, user: User) => void
  logout: () => void
}

// The session survives a page reload: the token and the user are kept in localStorage
function savedUser(): User | null {
  const raw = localStorage.getItem(USER_KEY)
  return localStorage.getItem(TOKEN_KEY) && raw ? (JSON.parse(raw) as User) : null
}

// US-01: identity of the signed-in user, shared by every screen
export const useAuthStore = create<AuthState>((set) => ({
  user: savedUser(),
  login: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    set({ user })
  },
  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    set({ user: null })
  },
}))
