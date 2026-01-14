import { Router, Routes, Route } from '@solidjs/router'
import { AuthProvider } from './stores/auth'
import Login from './routes/Login'
import Register from './routes/Register'
import Home from './routes/Home'

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/" component={Home} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}
