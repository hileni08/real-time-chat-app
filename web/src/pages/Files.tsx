import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { Box, Button, Divider, List, ListItem, ListItemText, Paper, TextField, Typography } from '@mui/material'

export function FilesPage() {
  const [conversationId, setConversationId] = useState('')
  const { data, refetch } = useQuery({
    queryKey: ['files', conversationId],
    enabled: !!conversationId,
    queryFn: async () => (await api.get(`/files/by-conversation/${conversationId}`)).data,
  })

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !conversationId) return
    const form = new FormData()
    form.append('file', file)
    await api.post(`/files/upload/${conversationId}`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
    await refetch()
  }

  const files: any[] = data?.files ?? []

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Paper sx={{ p: 2, display: 'flex', gap: 1 }}>
        <TextField size="small" label="Conversation ID" value={conversationId} onChange={e=>setConversationId(e.target.value)} />
        <Button variant="outlined" component="label">
          Upload<input hidden type="file" onChange={upload} />
        </Button>
        <Button onClick={()=>refetch()}>Refresh</Button>
      </Paper>
      <Paper>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6">Files</Typography>
        </Box>
        <Divider />
        <List>
          {files.map(f => (
            <ListItem key={f.id} secondaryAction={
              <>
                <Button size="small" href={`${import.meta.env.VITE_API_BASE || 'http://localhost:4000'}/files/view/${f.id}`} target="_blank">Open</Button>
                <Button size="small" href={`${import.meta.env.VITE_API_BASE || 'http://localhost:4000'}/files/download/${f.id}`}>Download</Button>
              </>
            }>
              <ListItemText primary={f.name} secondary={`${f.mimeType} · ${(f.size/1024).toFixed(1)} KB`} />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  )
}
