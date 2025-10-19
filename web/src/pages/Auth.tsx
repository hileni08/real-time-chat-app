import { Box, Button, Paper, Tab, Tabs, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export function AuthPage() {
  const [mode, setMode] = useState<'login'|'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { login, signup } = useAuth()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setError(null)
      if (mode === 'login') await login(email, password)
      else await signup(email, password, name)
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Failed')
    }
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 480, mx: 'auto' }}>
      <Tabs value={mode} onChange={(_, v) => setMode(v)}>
        <Tab value="login" label="Login" />
        <Tab value="signup" label="Sign up" />
      </Tabs>
      <Box component="form" onSubmit={onSubmit} sx={{ mt: 2, display: 'grid', gap: 2 }}>
        {mode === 'signup' && (
          <TextField label="Name" value={name} onChange={e => setName(e.target.value)} />
        )}
        <TextField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <TextField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        {error && <Typography color="error">{error}</Typography>}
        <Button type="submit" variant="contained">{mode === 'login' ? 'Login' : 'Create account'}</Button>
      </Box>
    </Paper>
  )
}
