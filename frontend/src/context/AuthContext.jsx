import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        checkAuth()
    }, [])

    async function checkAuth() {
        const token = localStorage.getItem('token')
        if (!token) {
            setLoading(false)
            return
        }

        try {
            const response = await api.get('/api/auth/me')
            setUser(response.data.user)
        } catch (error) {
            console.error('Auth check failed:', error)
            localStorage.removeItem('token')
        } finally {
            setLoading(false)
        }
    }

    async function login(email, password) {
        const response = await api.post('/api/auth/login', { email, password })
        const { token, user } = response.data
        localStorage.setItem('token', token)
        setUser(user)
        return user
    }

    async function signup(email, password, name) {
        const response = await api.post('/api/auth/signup', { email, password, name })
        const { token, user } = response.data
        localStorage.setItem('token', token)
        setUser(user)
        return user
    }

    function logout() {
        localStorage.removeItem('token')
        setUser(null)
    }

    const value = {
        user,
        loading,
        login,
        signup,
        logout
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}
