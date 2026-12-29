import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const API_BASE = 'http://localhost:8080/api'
const COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2']

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('exl_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')

  const [activeTab, setActiveTab] = useState('dashboard')
  const [employees, setEmployees] = useState([])
  const [pagedEmployees, setPagedEmployees] = useState({ content: [], totalPages: 0, number: 0 })
  const [projects, setProjects] = useState([])
  const [allocations, setAllocations] = useState([])
  const [analytics, setAnalytics] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [page, setPage] = useState(0)

  const [editingEmpId, setEditingEmpId] = useState(null)
  const [editingProjId, setEditingProjId] = useState(null)
  const [editingAllocId, setEditingAllocId] = useState(null)
  const [allocError, setAllocError] = useState('')

  const [empForm, setEmpForm] = useState({ employeeName: '', email: '', designation: '', primarySkill: '' })
  const [projForm, setProjForm] = useState({ projectName: '', clientName: '', status: 'Active' })
  const [allocForm, setAllocForm] = useState({
    employeeId: '', projectId: '', allocationPercentage: 50,
    roleOnProject: '', startDate: '', endDate: '', status: 'Active'
  })

  const isManager = user?.role === 'MANAGER'
  const authConfig = () => ({ headers: { Authorization: `Bearer ${user?.token}` } })

  const fetchAllData = async () => {
    try {
      const [empRes, projRes, allocRes, analyticsRes] = await Promise.all([
        axios.get(`${API_BASE}/employees`, authConfig()),
        axios.get(`${API_BASE}/projects`, authConfig()),
        axios.get(`${API_BASE}/allocations`, authConfig()),
        axios.get(`${API_BASE}/analytics/summary`, authConfig()),
      ])
      setEmployees(empRes.data)
      setProjects(projRes.data)
      setAllocations(allocRes.data)
      setAnalytics(analyticsRes.data)
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) handleLogout()
    }
  }

  const fetchPagedEmployees = async () => {
    try {
      const res = await axios.get(`${API_BASE}/employees/search`, {
        ...authConfig(),
        params: { search: searchQuery, skill: skillFilter, page, size: 5 }
      })
      setPagedEmployees(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    if (user) {
      fetchAllData()
      fetchPagedEmployees()
    }
  }, [user])

  useEffect(() => {
    if (user) fetchPagedEmployees()
  }, [searchQuery, skillFilter, page])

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
    fetchAllData()
    fetchPagedEmployees()
  }

  const handleEmpDelete = async (id) => {
    await axios.delete(`${API_BASE}/employees/${id}`, authConfig())
    fetchAllData()
    fetchPagedEmployees()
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
    fetchAllData()
  }

  const handleProjDelete = async (id) => {
    await axios.delete(`${API_BASE}/projects/${id}`, authConfig())
    fetchAllData()
  }

  const handleAllocSubmit = async (e) => {
    e.preventDefault()
    setAllocError('')
    const payload = {
      ...allocForm,
      employeeId: Number(allocForm.employeeId),
      projectId: Number(allocForm.projectId),
      allocationPercentage: Number(allocForm.allocationPercentage),
      startDate: allocForm.startDate || null,
      endDate: allocForm.endDate || null,
    }
    try {
      if (editingAllocId) {
        await axios.put(`${API_BASE}/allocations/${editingAllocId}`, payload, authConfig())
        setEditingAllocId(null)
      } else {
        await axios.post(`${API_BASE}/allocations`, payload, authConfig())
      }
      setAllocForm({
        employeeId: '', projectId: '', allocationPercentage: 50,
        roleOnProject: '', startDate: '', endDate: '', status: 'Active'
      })
      fetchAllData()
    } catch (err) {
      setAllocError(err.response?.data?.error || 'Failed to save allocation')
    }
  }

  const handleAllocDelete = async (id) => {
    await axios.delete(`${API_BASE}/allocations/${id}`, authConfig())
    fetchAllData()
  }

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
          <input type="email" placeholder="Email" required value={loginForm.email}
            onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
            className="w-full border rounded px-3 py-2 mb-3" />
          <input type="password" placeholder="Password" required value={loginForm.password}
            onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
            className="w-full border rounded px-3 py-2 mb-4" />
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 cursor-pointer">
            Sign In
          </button>
        </form>
      </div>
    )
  }

  const skillChartData = analytics
    ? Object.entries(analytics.skillDistribution).map(([name, value]) => ({ name, value }))
    : []

  const projectChartData = analytics
    ? Object.entries(analytics.projectAllocationCounts).map(([name, count]) => ({ name, count }))
    : []

  return (
    <div className="min-h-screen bg-gray-100 p-8 text-gray-800">
      {/* Header */}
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { id: 'dashboard', label: 'Analytics Dashboard' },
          { id: 'allocations', label: `Allocations (${allocations.length})` },
          { id: 'employees', label: `Employees (${employees.length})` },
          { id: 'projects', label: `Projects (${projects.length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded font-semibold cursor-pointer ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-white shadow-sm'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ANALYTICS DASHBOARD */}
      {activeTab === 'dashboard' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-lg shadow">
              <p className="text-sm text-gray-500">Total Employees</p>
              <p className="text-3xl font-bold text-blue-600">{analytics.totalEmployees}</p>
            </div>
            <div className="bg-white p-5 rounded-lg shadow">
              <p className="text-sm text-gray-500">Active Projects</p>
              <p className="text-3xl font-bold text-green-600">{analytics.activeProjects} / {analytics.totalProjects}</p>
            </div>
            <div className="bg-white p-5 rounded-lg shadow">
              <p className="text-sm text-gray-500">Active Allocations</p>
              <p className="text-3xl font-bold text-purple-600">{analytics.activeAllocations}</p>
            </div>
            <div className="bg-white p-5 rounded-lg shadow">
              <p className="text-sm text-gray-500">Avg. Team Utilization</p>
              <p className="text-3xl font-bold text-amber-600">{analytics.averageUtilization}%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-bold mb-4">Project-Wise Active Allocations</h2>
              {projectChartData.length === 0 ? (
                <p className="text-gray-400 text-sm">Add active allocations to view chart.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={projectChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-bold mb-4">Employee Skill Distribution</h2>
              {skillChartData.length === 0 ? (
                <p className="text-gray-400 text-sm">Add employees to view skill distribution.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={skillChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                      {skillChartData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALLOCATIONS */}
      {activeTab === 'allocations' && (
        <>
          {isManager && (
            <form onSubmit={handleAllocSubmit} className="bg-white shadow rounded-lg p-6 mb-6 space-y-4">
              <h2 className="text-lg font-bold">{editingAllocId ? 'Edit Allocation' : 'Assign Employee to Project'}</h2>
              {allocError && <p className="text-red-600 text-sm bg-red-50 p-2 rounded">{allocError}</p>}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select required value={allocForm.employeeId} onChange={e => setAllocForm({ ...allocForm, employeeId: e.target.value })} className="border rounded px-3 py-2">
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp.employeeId} value={emp.employeeId}>{emp.employeeName} ({emp.primarySkill})</option>
                  ))}
                </select>
                <select required value={allocForm.projectId} onChange={e => setAllocForm({ ...allocForm, projectId: e.target.value })} className="border rounded px-3 py-2">
                  <option value="">Select Project</option>
                  {projects.map(p => (
                    <option key={p.projectId} value={p.projectId}>{p.projectName}</option>
                  ))}
                </select>
                <input type="number" min="1" max="100" required placeholder="Allocation %" value={allocForm.allocationPercentage}
                  onChange={e => setAllocForm({ ...allocForm, allocationPercentage: e.target.value })} className="border rounded px-3 py-2" />
                <input placeholder="Role on Project (e.g. Backend Dev)" value={allocForm.roleOnProject}
                  onChange={e => setAllocForm({ ...allocForm, roleOnProject: e.target.value })} className="border rounded px-3 py-2" />
                <input type="date" value={allocForm.startDate} onChange={e => setAllocForm({ ...allocForm, startDate: e.target.value })} className="border rounded px-3 py-2" />
                <input type="date" value={allocForm.endDate} onChange={e => setAllocForm({ ...allocForm, endDate: e.target.value })} className="border rounded px-3 py-2" />
                <select value={allocForm.status} onChange={e => setAllocForm({ ...allocForm, status: e.target.value })} className="border rounded px-3 py-2">
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
                <button type="submit" className="bg-blue-600 text-white rounded px-4 py-2 font-semibold hover:bg-blue-700 cursor-pointer">
                  {editingAllocId ? 'Update Allocation' : 'Assign'}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white shadow rounded-lg p-6">
            <ul className="divide-y divide-gray-200">
              {allocations.map(a => (
                <li key={a.allocationId} className="py-4 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-lg">
                      {a.employeeName} → <span className="text-blue-600">{a.projectName}</span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Allocation: <strong>{a.allocationPercentage}%</strong> • Role: {a.roleOnProject || 'Member'} • Status: <span className="text-green-600 font-medium">{a.status}</span>
                    </p>
                  </div>
                  {isManager && (
                    <div className="flex gap-2">
                      <button onClick={() => {
                        setEditingAllocId(a.allocationId)
                        setAllocForm({
                          employeeId: a.employeeId, projectId: a.projectId,
                          allocationPercentage: a.allocationPercentage, roleOnProject: a.roleOnProject || '',
                          startDate: a.startDate || '', endDate: a.endDate || '', status: a.status || 'Active'
                        })
                      }} className="bg-yellow-500 text-white px-3 py-1 rounded text-sm cursor-pointer">Edit</button>
                      <button onClick={() => handleAllocDelete(a.allocationId)} className="bg-red-500 text-white px-3 py-1 rounded text-sm cursor-pointer">Delete</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* TAB 3: EMPLOYEES (WITH SEARCH, SKILL FILTER & PAGINATION) */}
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

          {/* Search & Filter Bar */}
          <div className="bg-white shadow rounded-lg p-4 mb-4 flex flex-wrap gap-4">
            <input
              placeholder="Search by name, email, or skill..."
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setPage(0) }}
              className="border rounded px-3 py-2 flex-1 min-w-[200px]"
            />
            <input
              placeholder="Filter by skill (e.g. Java, React)"
              value={skillFilter}
              onChange={e => { setSkillFilter(e.target.value); setPage(0) }}
              className="border rounded px-3 py-2 w-60"
            />
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <ul className="divide-y divide-gray-200">
              {pagedEmployees.content.map(emp => (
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

            {/* Pagination Controls */}
            {pagedEmployees.totalPages > 1 && (
              <div className="flex justify-between items-center mt-4 pt-4 border-t">
                <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50 cursor-pointer">Previous</button>
                <span className="text-sm text-gray-600">Page {page + 1} of {pagedEmployees.totalPages}</span>
                <button disabled={page + 1 >= pagedEmployees.totalPages} onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50 cursor-pointer">Next</button>
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 4: PROJECTS */}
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