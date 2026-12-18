import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { api } from '../api'
import { ApiError } from '../api/client'
import { ME_KEY } from '../api/keys'
import type { User } from '../api/types'
import { AuthContext } from './context'

// Pas de session = pas une erreur : l'utilisateur est simplement null
async function fetchMe(): Promise<User | null> {
  try {
    return await api.me()
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { data, isPending } = useQuery({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    staleTime: Infinity,
  })

  // Évite qu'un utilisateur voie en cache les données d'un autre
  function clearUserData() {
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== ME_KEY[0] })
  }

  async function login(email: string, password: string) {
    const user = await api.login(email, password)
    clearUserData()
    queryClient.setQueryData(ME_KEY, user)
  }

  async function register(email: string, password: string) {
    const user = await api.register(email, password)
    clearUserData()
    queryClient.setQueryData(ME_KEY, user)
  }

  async function logout() {
    await api.logout()
    clearUserData()
    queryClient.setQueryData(ME_KEY, null)
  }

  return (
    <AuthContext.Provider
      value={{ user: data ?? null, isLoading: isPending, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}
