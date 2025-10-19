import { useState } from 'react'
import { api } from '../api/client'
import { useQuery } from '@tanstack/react-query'
import { Box, Button, Paper, TextField, Typography } from '@mui/material'

export function HistoryPage() {
  const [userId, setUserId] = useState('')
  const [conversationId, setConversationId] = useState('')
  const [fileType, setFileType] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [params, setParams] = useState<Record<string,string>>({})

  const { data, refetch } = useQuery({
    queryKey: ['history', params],
    queryFn: async () => (await api.get('/history', { params })).data,
  })

  const apply = () => {
    const p: Record<string,string> = {}
    if (userId) p.userId = userId
    if (conversationId) p.conversationId = conversationId
    if (fileType) p.fileType = fileType
    if (start) p.start = start
    if (end) p.end = end
    setParams(p)
    refetch()
  }

  const items: any[] = data?.items ?? []

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Paper sx={{ p: 2, display: 'grid', gap: 1, gridTemplateColumns: 'repeat(5, 1fr) auto' }}>
        <TextField size="small" label="User ID" value={userId} onChange={e=>setUserId(e.target.value)} />
        <TextField size="small" label="Conversation ID" value={conversationId} onChange={e=>setConversationId(e.target.value)} />
        <TextField size="small" label="File type contains" value={fileType} onChange={e=>setFileType(e.target.value)} />
        <TextField size="small" label="Start" type="datetime-local" value={start} onChange={e=>setStart(e.target.value)} />
        <TextField size="small" label="End" type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)} />
        <Button variant="contained" onClick={apply}>Apply</Button>
      </Paper>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6">Activity</Typography>
        <Box sx={{ mt: 1, display: 'grid', gap: 1 }}>
          {items.map(it => (
            <Box key={it.id} sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', py: 1 }}>
              <Typography>{it.action} · {it.entityType} · {it.entityId}</Typography>
              <Typography variant="body2" color="text.secondary">{new Date(it.createdAt).toLocaleString()}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  )
}
