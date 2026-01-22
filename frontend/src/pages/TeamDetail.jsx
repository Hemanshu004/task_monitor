import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'
import Navbar from '../components/Navbar'

export default function TeamDetail() {
    const { id } = useParams()
    const [team, setTeam] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showAddMember, setShowAddMember] = useState(false)
    const [memberEmail, setMemberEmail] = useState('')
    const [adding, setAdding] = useState(false)

    useEffect(() => {
        loadTeam()
    }, [id])

    async function loadTeam() {
        try {
            const response = await api.get(`/api/teams/${id}`)
            setTeam(response.data.team)
        } catch (err) {
            setError('Failed to load team')
        } finally {
            setLoading(false)
        }
    }

    async function handleAddMember(e) {
        e.preventDefault()
        setError('')
        setAdding(true)

        try {
            await api.post(`/api/teams/${id}/members`, { email: memberEmail })
            setMemberEmail('')
            setShowAddMember(false)
            loadTeam()
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add member')
        } finally {
            setAdding(false)
        }
    }

    async function handleRemoveMember(userId) {
        if (!confirm('Remove this member from the team?')) return

        try {
            await api.delete(`/api/teams/${id}/members/${userId}`)
            loadTeam()
        } catch (error) {
            console.error('Failed to remove member:', error)
        }
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <p>Loading team...</p>
                </div>
            </>
        )
    }

    if (!team) {
        return (
            <>
                <Navbar />
                <main className="team-detail">
                    <div className="error-state">
                        <h2>Team not found</h2>
                        <Link to="/teams" className="btn btn-primary">Back to Teams</Link>
                    </div>
                </main>
            </>
        )
    }

    const isOwner = team.user_role === 'owner'

    return (
        <>
            <Navbar />
            <main className="team-detail">
                <div className="breadcrumb">
                    <Link to="/teams">Teams</Link>
                    <span>/</span>
                    <span>{team.name}</span>
                </div>

                <div className="team-header">
                    <div>
                        <h1>{team.name}</h1>
                        {team.description && <p className="subtitle">{team.description}</p>}
                    </div>
                    {isOwner && (
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowAddMember(true)}
                        >
                            + Add Member
                        </button>
                    )}
                </div>

                {error && <div className="error-message">{error}</div>}

                {showAddMember && (
                    <div className="modal-overlay" onClick={() => setShowAddMember(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <h2>Add Team Member</h2>
                            <form onSubmit={handleAddMember}>
                                <div className="form-group">
                                    <label htmlFor="memberEmail">Email Address</label>
                                    <input
                                        id="memberEmail"
                                        type="email"
                                        value={memberEmail}
                                        onChange={(e) => setMemberEmail(e.target.value)}
                                        placeholder="colleague@example.com"
                                        required
                                    />
                                    <small>User must have an account on TeamFlow</small>
                                </div>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowAddMember(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={adding}
                                    >
                                        {adding ? 'Adding...' : 'Add Member'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <section className="members-section">
                    <h2>Team Members ({team.members?.length || 0})</h2>
                    <div className="members-list">
                        {team.members?.map(member => (
                            <div key={member.id} className="member-card">
                                <div className="member-avatar">
                                    {member.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="member-info">
                                    <h4>{member.name}</h4>
                                    <p>{member.email}</p>
                                </div>
                                <span className="role-badge">{member.role}</span>
                                {isOwner && member.role !== 'owner' && (
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => handleRemoveMember(member.id)}
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                <div className="back-link">
                    <Link to="/teams">← Back to Teams</Link>
                </div>
            </main>
        </>
    )
}
