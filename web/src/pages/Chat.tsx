import { useEffect, useRef, useState } from 'react'
import { api } from '../api/client'
import { useQuery } from '@tanstack/react-query'
import { io, Socket } from 'socket.io-client'
import { Box, Button, Divider, List, ListItem, ListItemText, Paper, TextField, Typography } from '@mui/material'
import { useAuth } from '../context/AuthContext'

export function ChatPage() {
  const { user } = useAuth()
  const [activeConv, setActiveConv] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const socketRef = useRef<Socket | null>(null)

  const { data: convRes, refetch: refetchConvs } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => (await api.get('/conversations')).data,
  })

  const { data: msgRes, refetch: refetchMsgs } = useQuery({
    queryKey: ['messages', activeConv],
    enabled: !!activeConv,
    queryFn: async () => (await api.get(`/messages/${activeConv}?take=50`)).data,
  })

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_BASE || 'http://localhost:4000')
    socketRef.current = socket
    return () => { socket.disconnect() }
  }, [])

  useEffect(() => {
    if (!socketRef.current) return
    const s = socketRef.current
    if (activeConv) s.emit('join', activeConv)
    const handler = () => refetchMsgs()
    s.on('message:new', handler)
    return () => { s.off('message:new', handler) }
  }, [activeConv, refetchMsgs])

  const send = async () => {
    if (!activeConv || !message.trim()) return
    await api.post(`/messages/${activeConv}`, { content: message })
    setMessage('')
    await refetchMsgs()
  }

  const conversations: any[] = convRes?.conversations ?? []
  const messages: any[] = msgRes?.messages ?? []

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 2 }}>
      <Paper>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Conversations</Typography>
          <Button size="small" onClick={() => refetchConvs()}>Refresh</Button>
        </Box>
        <Divider />
        <List>
          {conversations.map(c => (
            <ListItem key={c.id} onClick={() => setActiveConv(c.id)} sx={{ cursor: 'pointer', bgcolor: activeConv===c.id ? 'action.selected' : undefined }}>
              <ListItemText primary={c.name || c.type} secondary={new Date(c.updatedAt).toLocaleString()} />
            </ListItem>
          ))}
        </List>
      </Paper>
      <Paper sx={{ display: 'grid', gridTemplateRows: '1fr auto' }}>
        <Box sx={{ p: 2, overflow: 'auto' }}>
          {messages.map(m => (
            <Box key={m.id} sx={{ mb: 1 }}>
              <Typography variant="body2"><b>{m.senderId===user?.id?'You':m.senderId}</b> · {new Date(m.createdAt).toLocaleTimeString()}</Typography>
              <Typography>{m.content}</Typography>
            </Box>
          ))}
        </Box>
        <Divider />
        <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
          <TextField fullWidth size="small" placeholder="Type a message" value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>{ if (e.key==='Enter') send() }} />
          <Button variant="contained" onClick={send}>Send</Button>
        </Box>
      </Paper>
    </Box>
  )
}
