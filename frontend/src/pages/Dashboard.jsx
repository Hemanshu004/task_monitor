import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import Navbar from '../components/Navbar'
import TaskCard from '../components/TaskCard'
import CreateTaskModal from '../components/CreateTaskModal'

export default function Dashboard() {
    const { user } = useAuth()
    const [teams, setTeams] = useState([])
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [showCreateTask, setShowCreateTask] = useState(false)
    const [selectedTeam, setSelectedTeam] = useState(null)

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        try {
            const [teamsRes, tasksRes] = await Promise.all([
                api.get('/api/teams'),
                api.get('/api/tasks')
            ])
            setTeams(teamsRes.data.teams)
            setTasks(tasksRes.data.tasks)
        } catch (error) {
            console.error('Failed to load data:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleStatusChange(taskId, newStatus) {
        try {
            await api.patch(`/api/tasks/${taskId}/status`, { status: newStatus })
            setTasks(tasks.map(t =>
                t.id === taskId ? { ...t, status: newStatus } : t
            ))
        } catch (error) {
            console.error('Failed to update status:', error)
        }
    }

    async function handleDeleteTask(taskId) {
        try {
            await api.delete(`/api/tasks/${taskId}`)
            setTasks(tasks.filter(t => t.id !== taskId))
        } catch (error) {
            console.error('Failed to delete task:', error)
        }
    }

    async function handleCreateTask(taskData) {
        try {
            const response = await api.post('/api/tasks', taskData)
            setTasks([response.data.task, ...tasks])
            setShowCreateTask(false)
        } catch (error) {
            console.error('Failed to create task:', error)
        }
    }

    const tasksByStatus = {
        todo: tasks.filter(t => t.status === 'todo'),
        in_progress: tasks.filter(t => t.status === 'in_progress'),
        review: tasks.filter(t => t.status === 'review'),
        done: tasks.filter(t => t.status === 'done')
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <p>Loading dashboard...</p>
                </div>
            </>
        )
    }

    return (
        <>
            <Navbar />
            <main className="dashboard">
                <div className="dashboard-header">
                    <div>
                        <h1>Welcome back, {user?.name}!</h1>
                        <p className="subtitle">Here's what's happening with your tasks</p>
                    </div>
                    <div className="dashboard-actions">
                        {teams.length > 0 && (
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowCreateTask(true)}
                            >
                                + New Task
                            </button>
                        )}
                        <Link to="/teams" className="btn btn-secondary">
                            Manage Teams
                        </Link>
                    </div>
                </div>

                {teams.length === 0 ? (
                    <div className="empty-state">
                        <h2>No teams yet</h2>
                        <p>Create a team to start managing tasks</p>
                        <Link to="/teams" className="btn btn-primary">
                            Create Your First Team
                        </Link>
                    </div>
                ) : (
                    <div className="kanban-board">
                        <div className="kanban-column">
                            <div className="column-header todo">
                                <h3>To Do</h3>
                                <span className="count">{tasksByStatus.todo.length}</span>
                            </div>
                            <div className="column-tasks">
                                {tasksByStatus.todo.map(task => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onStatusChange={handleStatusChange}
                                        onDelete={handleDeleteTask}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="kanban-column">
                            <div className="column-header in-progress">
                                <h3>In Progress</h3>
                                <span className="count">{tasksByStatus.in_progress.length}</span>
                            </div>
                            <div className="column-tasks">
                                {tasksByStatus.in_progress.map(task => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onStatusChange={handleStatusChange}
                                        onDelete={handleDeleteTask}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="kanban-column">
                            <div className="column-header review">
                                <h3>Review</h3>
                                <span className="count">{tasksByStatus.review.length}</span>
                            </div>
                            <div className="column-tasks">
                                {tasksByStatus.review.map(task => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onStatusChange={handleStatusChange}
                                        onDelete={handleDeleteTask}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="kanban-column">
                            <div className="column-header done">
                                <h3>Done</h3>
                                <span className="count">{tasksByStatus.done.length}</span>
                            </div>
                            <div className="column-tasks">
                                {tasksByStatus.done.map(task => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onStatusChange={handleStatusChange}
                                        onDelete={handleDeleteTask}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {showCreateTask && (
                    <CreateTaskModal
                        teams={teams}
                        selectedTeam={selectedTeam}
                        onClose={() => setShowCreateTask(false)}
                        onCreate={handleCreateTask}
                    />
                )}
            </main>
        </>
    )
}
