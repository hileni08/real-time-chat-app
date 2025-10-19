import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { Box, Button, FormControl, InputLabel, MenuItem, Paper, Select, Typography } from '@mui/material'
import { useState } from 'react'

export function ReportsPage() {
  const { data, refetch } = useQuery({ queryKey: ['reports'], queryFn: async () => (await api.get('/reports')).data })
  const [type, setType] = useState<'UPLOADS_PER_USER'|'MOST_DOWNLOADED_FILES'|'STORAGE_USAGE'|'MESSAGE_COUNTS'>('UPLOADS_PER_USER')
  const [format, setFormat] = useState<'CSV'|'PDF'>('CSV')

  const generate = async () => {
    const res = await api.post('/reports/generate', { type, format })
    if (res.data?.report?.id) refetch()
  }

  const reports: any[] = data?.reports ?? []

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Paper sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
        <Typography>Generate report:</Typography>
        <FormControl size="small">
          <InputLabel>Type</InputLabel>
          <Select label="Type" value={type} onChange={e=>setType(e.target.value as any)} sx={{ minWidth: 220 }}>
            <MenuItem value="UPLOADS_PER_USER">Uploads per user</MenuItem>
            <MenuItem value="MOST_DOWNLOADED_FILES">Most downloaded files</MenuItem>
            <MenuItem value="STORAGE_USAGE">Storage usage</MenuItem>
            <MenuItem value="MESSAGE_COUNTS">Message counts</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small">
          <InputLabel>Format</InputLabel>
          <Select label="Format" value={format} onChange={e=>setFormat(e.target.value as any)} sx={{ minWidth: 120 }}>
            <MenuItem value="CSV">CSV</MenuItem>
            <MenuItem value="PDF">PDF</MenuItem>
          </Select>
        </FormControl>
        <Button variant="contained" onClick={generate}>Generate</Button>
        <Button onClick={()=>refetch()}>Refresh</Button>
      </Paper>
      <Paper>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6">Recent reports</Typography>
        </Box>
        <Box sx={{ px: 2, pb: 2 }}>
          {reports.map(r => (
            <Box key={r.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #eee' }}>
              <Box>
                <Typography>{r.type} · {r.format}</Typography>
                <Typography variant="body2" color="text.secondary">{r.status} · {new Date(r.createdAt).toLocaleString()}</Typography>
              </Box>
              {r.filePath && <Button href={`${import.meta.env.VITE_API_BASE || 'http://localhost:4000'}/reports/${r.id}/download`}>Download</Button>}
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  )
}
