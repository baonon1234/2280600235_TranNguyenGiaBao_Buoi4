const express = require('express')
const { dataRole, dataUser } = require('./data2')

const app = express()
app.use(express.json())

// In-memory copies
const roles = dataRole
const users = dataUser

// Helpers
function nowISO() {
  return new Date().toISOString()
}

function nextRoleId() {
  // Avoid duplicate ids if some roles were deleted.
  const max = roles.reduce((acc, r) => {
    const m = /^r(\d+)$/.exec(String(r.id || ''))
    const n = m ? Number(m[1]) : 0
    return Math.max(acc, Number.isFinite(n) ? n : 0)
  }, 0)
  return `r${max + 1}`
}

// Roles CRUD
app.get('/roles', (req, res) => res.json(roles))

app.get('/roles/:id', (req, res) => {
  const r = roles.find((x) => x.id === req.params.id)
  if (!r) return res.status(404).json({ message: 'Role not found' })
  res.json(r)
})

app.post('/roles', (req, res) => {
  const { name, description } = req.body
  if (!name) return res.status(400).json({ message: 'name is required' })

  const newRole = {
    id: nextRoleId(),
    name,
    description: description || '',
    creationAt: nowISO(),
    updatedAt: nowISO()
  }
  roles.push(newRole)
  res.status(201).json(newRole)
})

app.put('/roles/:id', (req, res) => {
  const r = roles.find((x) => x.id === req.params.id)
  if (!r) return res.status(404).json({ message: 'Role not found' })
  const { name, description } = req.body
  if (name) r.name = name
  if (description) r.description = description
  r.updatedAt = nowISO()
  res.json(r)
})

app.delete('/roles/:id', (req, res) => {
  const idx = roles.findIndex((x) => x.id === req.params.id)
  if (idx === -1) return res.status(404).json({ message: 'Role not found' })
  const removed = roles.splice(idx, 1)[0]
  // Optionally dissociate role from users
  users.forEach((u) => {
    if (u.role && u.role.id === removed.id) u.role = null
  })
  res.json({ message: 'deleted', role: removed })
})

// Get all users in a role
app.get('/roles/:id/users', (req, res) => {
  const roleId = req.params.id
  const roleExists = roles.some((r) => r.id === roleId)
  if (!roleExists) return res.status(404).json({ message: 'Role not found' })

  const found = users.filter((u) => u.role && u.role.id === roleId)
  res.json(found)
})

// Users CRUD (username as identifier)
app.get('/users', (req, res) => res.json(users))

app.get('/users/:username', (req, res) => {
  const u = users.find((x) => x.username === req.params.username)
  if (!u) return res.status(404).json({ message: 'User not found' })
  res.json(u)
})

app.post('/users', (req, res) => {
  const { username, password, email, fullName, avatarUrl, status, loginCount, role } = req.body
  if (!username || !password)
    return res.status(400).json({ message: 'username and password required' })
  if (users.find((x) => x.username === username))
    return res.status(409).json({ message: 'username exists' })

  const newUser = {
    username,
    password,
    email: email || '',
    fullName: fullName || '',
    avatarUrl: avatarUrl || '',
    status: typeof status === 'boolean' ? status : true,
    loginCount: typeof loginCount === 'number' ? loginCount : 0,
    role: role || null,
    creationAt: nowISO(),
    updatedAt: nowISO()
  }
  users.push(newUser)
  res.status(201).json(newUser)
})

app.put('/users/:username', (req, res) => {
  const u = users.find((x) => x.username === req.params.username)
  if (!u) return res.status(404).json({ message: 'User not found' })
  const { password, email, fullName, avatarUrl, status, loginCount, role } = req.body
  if (password) u.password = password
  if (email) u.email = email
  if (fullName) u.fullName = fullName
  if (avatarUrl) u.avatarUrl = avatarUrl
  if (typeof status === 'boolean') u.status = status
  if (typeof loginCount === 'number') u.loginCount = loginCount
  if (role !== undefined) u.role = role
  u.updatedAt = nowISO()
  res.json(u)
})

app.delete('/users/:username', (req, res) => {
  const idx = users.findIndex((x) => x.username === req.params.username)
  if (idx === -1) return res.status(404).json({ message: 'User not found' })
  const removed = users.splice(idx, 1)[0]
  res.json({ message: 'deleted', user: removed })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`))


