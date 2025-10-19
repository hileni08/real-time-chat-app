import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { Box, Button, List, ListItem, ListItemText, Paper, Typography } from '@mui/material'

export function NotificationsPage() {
  const { data, refetch } = useQuery({ queryKey: ['notifications'], queryFn: async () => (await api.get('/notifications')).data })
  const mark = async (id: string) => { await api.post(`/notifications/read/${id}`); await refetch() }
  const notifications: any[] = data?.notifications ?? []

  return (
    <Paper>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="h6">Notifications</Typography>
        <Button onClick={()=>refetch()}>Refresh</Button>
      </Box>
      <List>
        {notifications.map(n => (
          <ListItem key={n.id} secondaryAction={<Button size="small" onClick={()=>mark(n.id)}>Mark read</Button>}>
            <ListItemText primary={n.title} secondary={new Date(n.createdAt).toLocaleString()} />
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}
