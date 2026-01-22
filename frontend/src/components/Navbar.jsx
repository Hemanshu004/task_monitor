import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    function handleLogout() {
        logout()
        navigate('/login')
    }

    return (
        <nav className="navbar">
            <div className="nav-brand">
                <Link to="/dashboard">
                    <span className="logo">TF</span>
                    <span className="brand-name">TeamFlow</span>
                </Link>
            </div>

            <div className="nav-links">
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/teams" className="nav-link">Teams</Link>
            </div>

            <div className="nav-user">
                <span className="user-name">{user?.name}</span>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                    Logout
                </button>
            </div>
        </nav>
    )
}
