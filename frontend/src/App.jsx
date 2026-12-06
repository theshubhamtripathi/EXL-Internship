import { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:8080/api'

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('exl_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')

  const [activeTab, setActiveTab] = useState('employees')
  const [employees, setEmployees] = useState([])
  const [projects, setProjects] = useState([])
  const [editingEmpId, setEditingEmpId] = useState(null)
  const [editingProjId, setEditingProjId] = useState(null)

  const [empForm, setEmpForm] = useState({ employeeName: '', email: '', designation: '', primarySkill: '' })
  const [projForm, setProjForm] = useState({ projectName: '', clientName: '', status: 'Active' })

  const isManager = user?.role === 'MANAGER'
  const authConfig = () => ({ headers: { Authorization: `Bearer ${user?.token}` } })

  const fetchData = async () => {
    try {
      const [empRes, projRes] = await Promise.all([
        axios.get(`${API_BASE}/employees`, authConfig()),
        axios.get(`${API_BASE}/projects`, authConfig()),
      ])
      setEmployees(empRes.data)
      setProjects(projRes.data)
    } catch (err) {
      if (err.response?.status === 401) handleLogout()
    }
  }

  useEffect(() => {
    if (user) fetchData()
  }, [user])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginError('')
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, loginForm)
      localStorage.setItem('exl_user', JSON.stringify(res.data))
      setUser(res.data)
    } catch {
      setLoginError('Invalid email or password')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('exl_user')
    setUser(null)
  }

  const handleEmpSubmit = async (e) => {
    e.preventDefault()
    if (editingEmpId) {
      await axios.put(`${API_BASE}/employees/${editingEmpId}`, empForm, authConfig())
      setEditingEmpId(null)
    } else {
      await axios.post(`${API_BASE}/employees`, empForm, authConfig())
    }
    setEmpForm({ employeeName: '', email: '', designation: '', primarySkill: '' })
    fetchData()
  }

  const handleEmpDelete = async (id) => {
    await axios.delete(`${API_BASE}/employees/${id}`, authConfig())
    fetchData()
  }

  const handleProjSubmit = async (e) => {
    e.preventDefault()
    if (editingProjId) {
      await axios.put(`${API_BASE}/projects/${editingProjId}`, projForm, authConfig())
      setEditingProjId(null)
    } else {
      await axios.post(`${API_BASE}/projects`, projForm, authConfig())
    }
    setProjForm({ projectName: '', clientName: '', status: 'Active' })
    fetchData()
  }

  const handleProjDelete = async (id) => {
    await axios.delete(`${API_BASE}/projects/${id}`, authConfig())
    fetchData()
  }

  // Login Screen
  if (!user) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <form onSubmit={handleLogin} className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
            <h1 className="text-2xl font-bold text-blue-600 mb-2">EXL Portal Login</h1>
            <p className="text-xs text-gray-500 mb-4">
              Manager: <code>manager@exl.com</code> / <code>manager123</code><br />
              Employee: <code>employee@exl.com</code> / <code>emp123</code>
            </p>
            {loginError && <p className="text-red-500 text-sm mb-3">{loginError}</p>}
            <input
                type="email"
                placeholder="Email"
                required
                value={loginForm.email}
                onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full border rounded px-3 py-2 mb-3"
            />
            <input
                type="password"
                placeholder="Password"
                required
                value={loginForm.password}
                onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full border rounded px-3 py-2 mb-4"
            />
            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 cursor-pointer">
              Sign In
            </button>
          </form>
        </div>
    )
  }

  // Authenticated Dashboard
  return (
      <div className="min-h-screen bg-gray-100 p-8 text-gray-800">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-blue-600">EXL Project & Allocation Portal</h1>
            <p className="text-sm text-gray-600">
              Signed in as <strong>{user.name}</strong> ({user.role})
            </p>
          </div>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 cursor-pointer">
            Sign Out
          </button>
        </div>

        <div className="flex gap-4 mb-6">
          <button onClick={() => setActiveTab('employees')} className={`px-4 py-2 rounded font-semibold cursor-pointer ${activeTab === 'employees' ? 'bg-blue-600 text-white' : 'bg-white'}`}>
            Employees ({employees.length})
          </button>
          <button onClick={() => setActiveTab('projects')} className={`px-4 py-2 rounded font-semibold cursor-pointer ${activeTab === 'projects' ? 'bg-blue-600 text-white' : 'bg-white'}`}>
            Projects ({projects.length})
          </button>
        </div>

        {activeTab === 'employees' && (
            <>
              {isManager && (
                  <form onSubmit={handleEmpSubmit} className="bg-white shadow rounded-lg p-6 mb-6 grid grid-cols-1 md:grid-cols-5 gap-4">
                    <input placeholder="Name" required value={empForm.employeeName} onChange={e => setEmpForm({ ...empForm, employeeName: e.target.value })} className="border rounded px-3 py-2" />
                    <input placeholder="Email" type="email" required value={empForm.email} onChange={e => setEmpForm({ ...empForm, email: e.target.value })} className="border rounded px-3 py-2" />
                    <input placeholder="Designation" value={empForm.designation} onChange={e => setEmpForm({ ...empForm, designation: e.target.value })} className="border rounded px-3 py-2" />
                    <input placeholder="Primary Skill" value={empForm.primarySkill} onChange={e => setEmpForm({ ...empForm, primarySkill: e.target.value })} className="border rounded px-3 py-2" />
                    <button type="submit" className="bg-blue-600 text-white rounded px-4 py-2 font-semibold hover:bg-blue-700 cursor-pointer">
                      {editingEmpId ? 'Update' : 'Add Employee'}
                    </button>
                  </form>
              )}
              <div className="bg-white shadow rounded-lg p-6">
                <ul className="divide-y divide-gray-200">
                  {employees.map(emp => (
                      <li key={emp.employeeId} className="py-4 flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-lg">{emp.employeeName}</p>
                          <p className="text-sm text-gray-500">{emp.email} • {emp.designation} • <span className="text-blue-600">{emp.primarySkill}</span></p>
                        </div>
                        {isManager && (
                            <div className="flex gap-2">
                              <button onClick={() => { setEditingEmpId(emp.employeeId); setEmpForm(emp) }} className="bg-yellow-500 text-white px-3 py-1 rounded text-sm cursor-pointer">Edit</button>
                              <button onClick={() => handleEmpDelete(emp.employeeId)} className="bg-red-500 text-white px-3 py-1 rounded text-sm cursor-pointer">Delete</button>
                            </div>
                        )}
                      </li>
                  ))}
                </ul>
              </div>
            </>
        )}

        {activeTab === 'projects' && (
            <>
              {isManager && (
                  <form onSubmit={handleProjSubmit} className="bg-white shadow rounded-lg p-6 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input placeholder="Project Name" required value={projForm.projectName} onChange={e => setProjForm({ ...projForm, projectName: e.target.value })} className="border rounded px-3 py-2" />
                    <input placeholder="Client Name" value={projForm.clientName} onChange={e => setProjForm({ ...projForm, clientName: e.target.value })} className="border rounded px-3 py-2" />
                    <select value={projForm.status} onChange={e => setProjForm({ ...projForm, status: e.target.value })} className="border rounded px-3 py-2">
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                    <button type="submit" className="bg-blue-600 text-white rounded px-4 py-2 font-semibold hover:bg-blue-700 cursor-pointer">
                      {editingProjId ? 'Update' : 'Add Project'}
                    </button>
                  </form>
              )}
              <div className="bg-white shadow rounded-lg p-6">
                <ul className="divide-y divide-gray-200">
                  {projects.map(p => (
                      <li key={p.projectId} className="py-4 flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-lg">{p.projectName}</p>
                          <p className="text-sm text-gray-500">Client: {p.clientName} • Status: <span className="text-green-600 font-medium">{p.status}</span></p>
                        </div>
                        {isManager && (
                            <div className="flex gap-2">
                              <button onClick={() => { setEditingProjId(p.projectId); setProjForm(p) }} className="bg-yellow-500 text-white px-3 py-1 rounded text-sm cursor-pointer">Edit</button>
                              <button onClick={() => handleProjDelete(p.projectId)} className="bg-red-500 text-white px-3 py-1 rounded text-sm cursor-pointer">Delete</button>
                            </div>
                        )}
                      </li>
                  ))}
                </ul>
              </div>
            </>
        )}
      </div>
  )
}