import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const workspaces = [
  { type: 'javascript', label: 'JavaScript', icon: '⚡', color: 'from-yellow-500 to-orange-500', desc: 'Build JS apps and scripts' },
  { type: 'python', label: 'Python', icon: '🐍', color: 'from-green-500 to-teal-500', desc: 'Data, automation, backend' },
  { type: 'website', label: 'Website Builder', icon: '🌐', color: 'from-blue-500 to-purple-500', desc: 'HTML, CSS, JS + Tailwind' },
]

export default function Dashboard() {
  const [projects, setProjects] = useState([])
  const [activeTab, setActiveTab] = useState('javascript')
  const [showModal, setShowModal] = useState(false)
  const [newProject, setNewProject] = useState({ name: '', description: '' })
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => { fetchProjects() }, [])

  const fetchProjects = async () => {
    const res = await api.get('/projects')
    setProjects(res.data)
  }

  const createProject = async () => {
    if (!newProject.name.trim()) return
    await api.post('/projects', { ...newProject, type: activeTab })
    setNewProject({ name: '', description: '' })
    setShowModal(false)
    fetchProjects()
  }

  const deleteProject = async (id, e) => {
    e.stopPropagation()
    await api.delete(`/projects/${id}`)
    fetchProjects()
  }

  const logout = () => {
    localStorage.clear()
    navigate('/login')
  }

  const filtered = projects.filter(p => p.type === activeTab)

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">CW</div>
          <span className="font-semibold text-lg">CodeWorkspace</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">👋 {user.name}</span>
          <button onClick={logout} className="text-gray-400 hover:text-white text-sm transition">Logout</button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-10">
        {/* Workspace Cards */}
        <h2 className="text-2xl font-bold mb-6">Choose Workspace</h2>
        <div className="grid grid-cols-3 gap-4 mb-10">
          {workspaces.map(w => (
            <div
              key={w.type}
              onClick={() => setActiveTab(w.type)}
              className={`cursor-pointer rounded-2xl p-6 border-2 transition-all ${activeTab === w.type ? 'border-blue-500 bg-gray-800' : 'border-gray-800 bg-gray-900 hover:border-gray-600'}`}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${w.color} flex items-center justify-center text-2xl mb-4`}>{w.icon}</div>
              <h3 className="font-bold text-lg">{w.label}</h3>
              <p className="text-gray-400 text-sm mt-1">{w.desc}</p>
            </div>
          ))}
        </div>

        {/* Projects */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">{workspaces.find(w => w.type === activeTab)?.label} Projects</h2>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            + New Project
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-5xl mb-4">📁</p>
            <p>No projects yet. Create your first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {filtered.map(p => (
              <div
                key={p._id}
                onClick={() => navigate(`/editor/${p._id}`)}
                className="bg-gray-900 border border-gray-800 rounded-xl p-5 cursor-pointer hover:border-blue-500 transition group"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-lg">{p.name}</h3>
                  <button
                    onClick={(e) => deleteProject(p._id, e)}
                    className="text-gray-600 hover:text-red-400 transition opacity-0 group-hover:opacity-100"
                  >🗑</button>
                </div>
                <p className="text-gray-400 text-sm mt-1">{p.description || 'No description'}</p>
                <p className="text-gray-600 text-xs mt-3">{new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md border border-gray-700">
            <h3 className="text-xl font-bold mb-4">New Project</h3>
            <input
              type="text"
              placeholder="Project name"
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-blue-500 mb-3"
              value={newProject.name}
              onChange={e => setNewProject({...newProject, name: e.target.value})}
            />
            <input
              type="text"
              placeholder="Description (optional)"
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-blue-500 mb-4"
              value={newProject.description}
              onChange={e => setNewProject({...newProject, description: e.target.value})}
            />
            <div className="flex gap-3">
              <button onClick={createProject} className="flex-1 bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-semibold transition">Create</button>
              <button onClick={() => setShowModal(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 py-2 rounded-lg transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}