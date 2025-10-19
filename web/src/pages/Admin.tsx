import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { Box, Paper, Typography } from '@mui/material'

export function AdminPage() {
  const { data: usersRes } = useQuery({ queryKey: ['admin-users'], queryFn: async () => (await api.get('/admin/users')).data })
  const { data: logsRes } = useQuery({ queryKey: ['admin-logs'], queryFn: async () => (await api.get('/admin/logs')).data })

  const users: any[] = usersRes?.users ?? []
  const logs: any[] = logsRes?.logs ?? []

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6">Users</Typography>
        {users.map(u => (
          <Box key={u.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #eee' }}>
            <Typography>{u.email} · {u.name ?? '-'}</Typography>
            <Typography variant="body2" color="text.secondary">{new Date(u.createdAt).toLocaleString()}</Typography>
          </Box>
        ))}
      </Paper>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6">Recent logs</Typography>
        {logs.map(l => (
          <Box key={l.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #eee' }}>
            <Typography>{l.action} · {l.entityType} · {l.entityId}</Typography>
            <Typography variant="body2" color="text.secondary">{new Date(l.createdAt).toLocaleString()}</Typography>
          </Box>
        ))}
      </Paper>
    </Box>
  )
}
