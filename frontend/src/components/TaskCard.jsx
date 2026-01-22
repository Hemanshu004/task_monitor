const STATUS_LABELS = {
    todo: 'To Do',
    in_progress: 'In Progress',
    review: 'Review',
    done: 'Done'
}

const PRIORITY_COLORS = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#f97316',
    urgent: '#ef4444'
}

export default function TaskCard({ task, onStatusChange, onDelete }) {
    return (
        <div className="task-card">
            <div className="task-header">
                <span
                    className="priority-dot"
                    style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}
                    title={task.priority}
                />
                <span className="team-name">{task.team_name}</span>
            </div>

            <h4 className="task-title">{task.title}</h4>

            {task.description && (
                <p className="task-description">{task.description}</p>
            )}

            <div className="task-footer">
                <select
                    value={task.status}
                    onChange={(e) => onStatusChange(task.id, e.target.value)}
                    className="status-select"
                >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>

                <button
                    className="btn btn-icon"
                    onClick={() => onDelete(task.id)}
                    title="Delete task"
                >
                    🗑️
                </button>
            </div>

            {task.assignee_name && (
                <div className="task-assignee">
                    <span className="assignee-avatar">
                        {task.assignee_name.charAt(0).toUpperCase()}
                    </span>
                    <span>{task.assignee_name}</span>
                </div>
            )}
        </div>
    )
}
