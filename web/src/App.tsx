import { CssBaseline, ThemeProvider, createTheme, Container, Typography, AppBar, Toolbar, Button } from '@mui/material'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import './App.css'
import { useAuth } from './context/AuthContext'
import { AuthPage } from './pages/Auth'
import { ChatPage } from './pages/Chat'
import { FilesPage } from './pages/Files'
import { NotificationsPage } from './pages/Notifications'
import { ReportsPage } from './pages/Reports'
import { HistoryPage } from './pages/History'
import { AdminPage } from './pages/Admin'

function App() {
  const theme = createTheme({ palette: { mode: 'light' }})
  const { user, logout } = useAuth()

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" color="default">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Real-time Chat & File Sharing App</Typography>
          {user ? (
            <>
              <Button color="inherit" component={Link} to="/chat">Chat</Button>
              <Button color="inherit" component={Link} to="/files">Files</Button>
              <Button color="inherit" component={Link} to="/notifications">Notifications</Button>
              <Button color="inherit" component={Link} to="/history">History</Button>
              <Button color="inherit" component={Link} to="/reports">Reports</Button>
              <Button color="inherit" component={Link} to="/admin">Admin</Button>
              <Button color="inherit" onClick={logout}>Logout</Button>
            </>
          ) : (
            <Button color="inherit" component={Link} to="/auth">Login</Button>
          )}
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/chat" element={user ? <ChatPage /> : <Navigate to="/auth" />} />
          <Route path="/files" element={user ? <FilesPage /> : <Navigate to="/auth" />} />
          <Route path="/notifications" element={user ? <NotificationsPage /> : <Navigate to="/auth" />} />
          <Route path="/reports" element={user ? <ReportsPage /> : <Navigate to="/auth" />} />
          <Route path="/history" element={user ? <HistoryPage /> : <Navigate to="/auth" />} />
          <Route path="/admin" element={user ? <AdminPage /> : <Navigate to="/auth" />} />
          <Route path="*" element={<Navigate to={user ? '/chat' : '/auth'} />} />
        </Routes>
      </Container>
    </ThemeProvider>
  )
}

export default App
