import { useState } from 'react'

export default function CreateTaskModal({ teams, selectedTeam, onClose, onCreate }) {
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [teamId, setTeamId] = useState(selectedTeam?.id || teams[0]?.id || '')
    const [priority, setPriority] = useState('medium')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await onCreate({
                title,
                description,
                teamId,
                priority
            })
        } catch (err) {
            setError(err.message || 'Failed to create task')
            setLoading(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <h2>Create New Task</h2>

                <form onSubmit={handleSubmit}>
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="taskTitle">Title</label>
                        <input
                            id="taskTitle"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="What needs to be done?"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="taskDesc">Description (optional)</label>
                        <textarea
                            id="taskDesc"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add more details..."
                            rows={3}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="taskTeam">Team</label>
                            <select
                                id="taskTeam"
                                value={teamId}
                                onChange={(e) => setTeamId(e.target.value)}
                                required
                            >
                                {teams.map(team => (
                                    <option key={team.id} value={team.id}>
                                        {team.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="taskPriority">Priority</label>
                            <select
                                id="taskPriority"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Creating...' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
