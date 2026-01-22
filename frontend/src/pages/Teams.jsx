import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import Navbar from '../components/Navbar'

export default function Teams() {
    const [teams, setTeams] = useState([])
    const [loading, setLoading] = useState(true)
    const [showCreate, setShowCreate] = useState(false)
    const [newTeamName, setNewTeamName] = useState('')
    const [newTeamDesc, setNewTeamDesc] = useState('')
    const [error, setError] = useState('')
    const [creating, setCreating] = useState(false)

    useEffect(() => {
        loadTeams()
    }, [])

    async function loadTeams() {
        try {
            const response = await api.get('/api/teams')
            setTeams(response.data.teams)
        } catch (error) {
            console.error('Failed to load teams:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleCreateTeam(e) {
        e.preventDefault()
        setError('')
        setCreating(true)

        try {
            const response = await api.post('/api/teams', {
                name: newTeamName,
                description: newTeamDesc
            })
            setTeams([response.data.team, ...teams])
            setNewTeamName('')
            setNewTeamDesc('')
            setShowCreate(false)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create team')
        } finally {
            setCreating(false)
        }
    }

    async function handleDeleteTeam(teamId) {
        if (!confirm('Are you sure you want to delete this team?')) return

        try {
            await api.delete(`/api/teams/${teamId}`)
            setTeams(teams.filter(t => t.id !== teamId))
        } catch (error) {
            console.error('Failed to delete team:', error)
        }
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <p>Loading teams...</p>
                </div>
            </>
        )
    }

    return (
        <>
            <Navbar />
            <main className="teams-page">
                <div className="page-header">
                    <h1>Your Teams</h1>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowCreate(true)}
                    >
                        + Create Team
                    </button>
                </div>

                {showCreate && (
                    <div className="modal-overlay" onClick={() => setShowCreate(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <h2>Create New Team</h2>
                            <form onSubmit={handleCreateTeam}>
                                {error && <div className="error-message">{error}</div>}

                                <div className="form-group">
                                    <label htmlFor="teamName">Team Name</label>
                                    <input
                                        id="teamName"
                                        type="text"
                                        value={newTeamName}
                                        onChange={(e) => setNewTeamName(e.target.value)}
                                        placeholder="Engineering Team"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="teamDesc">Description (optional)</label>
                                    <textarea
                                        id="teamDesc"
                                        value={newTeamDesc}
                                        onChange={(e) => setNewTeamDesc(e.target.value)}
                                        placeholder="What does this team work on?"
                                        rows={3}
                                    />
                                </div>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowCreate(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={creating}
                                    >
                                        {creating ? 'Creating...' : 'Create Team'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {teams.length === 0 ? (
                    <div className="empty-state">
                        <h2>No teams yet</h2>
                        <p>Create your first team to start collaborating</p>
                    </div>
                ) : (
                    <div className="teams-grid">
                        {teams.map(team => (
                            <div key={team.id} className="team-card">
                                <div className="team-card-header">
                                    <h3>{team.name}</h3>
                                    <span className="role-badge">{team.user_role}</span>
                                </div>
                                {team.description && (
                                    <p className="team-description">{team.description}</p>
                                )}
                                <div className="team-stats">
                                    <span>{team.member_count || 1} member{team.member_count !== 1 ? 's' : ''}</span>
                                    <span>{team.task_count || 0} task{team.task_count !== 1 ? 's' : ''}</span>
                                </div>
                                <div className="team-actions">
                                    <Link to={`/teams/${team.id}`} className="btn btn-secondary btn-sm">
                                        View Details
                                    </Link>
                                    {team.user_role === 'owner' && (
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleDeleteTeam(team.id)}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </>
    )
}
