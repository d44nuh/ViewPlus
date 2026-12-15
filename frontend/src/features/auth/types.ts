export type Role = 'CUSTOMER' | 'ADMINISTRATOR'

export type User = {
  id: number
  email: string
  role: Role
}

export type LoginResponse = {
  token: string
  user: User
}
