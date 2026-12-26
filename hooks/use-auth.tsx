"use client"

import type React from "react"

import { useState, useEffect, createContext, useContext } from "react"
import { type AuthState, authenticate, mockUsers } from "@/lib/auth"

const AuthContext = createContext<{
  auth: AuthState
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
} | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  })

  useEffect(() => {
    // Demo only. Never restore arbitrary privileges from browser storage.
    try {
      const saved = JSON.parse(localStorage.getItem("auth_user") || "null")
      const user = localStorage.getItem("auth_token") === "mock_token"
        ? mockUsers.find((entry) => entry.id === saved?.id && entry.email === saved?.email)
        : undefined
      setAuth({ user: user ?? null, isAuthenticated: Boolean(user), isLoading: false })
    } catch {
      setAuth({ user: null, isAuthenticated: false, isLoading: false })
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    setAuth((prev) => ({ ...prev, isLoading: true }))

    try {
      const user = await authenticate(email, password)
      if (user) {
        localStorage.setItem("auth_token", "mock_token")
        localStorage.setItem("auth_user", JSON.stringify(user))
        setAuth({
          user,
          isAuthenticated: true,
          isLoading: false,
        })
        return true
      }
    } catch (error) {
      console.error("Login failed:", error)
    }

    setAuth((prev) => ({ ...prev, isLoading: false }))
    return false
  }

  const handleLogout = async (): Promise<void> => {
    try {
      localStorage.removeItem("auth_token")
      localStorage.removeItem("auth_user")
    } catch {
      // Still clear in-memory demo state when storage is blocked.
    }
    setAuth({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
  }

  return <AuthContext.Provider value={{ auth, login, logout: handleLogout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
