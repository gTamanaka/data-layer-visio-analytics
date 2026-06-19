import { createContext, useContext } from 'react'

export const ApiUrlContext = createContext<string>('')

export function useApiUrl(): string {
  return useContext(ApiUrlContext)
}
