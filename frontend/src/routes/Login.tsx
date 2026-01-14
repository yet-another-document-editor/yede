import { createSignal } from 'solid-js'
import { useAuth } from '../stores/auth'
import { A } from '@solidjs/router'

export default function Login() {
  const auth = useAuth()
  const [username, setUsername] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await auth.login(username(), password())
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="max-w-md w-full bg-white p-6 rounded shadow">
        <h1 class="text-2xl font-bold mb-6 text-center">Login to Yede</h1>
        
        {error() && (
          <div class="text-red-500 text-sm mb-4 text-center">
            {error()}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div class="mb-4">
            <label class="block text-sm font-medium mb-2">Username</label>
            <input
              type="text"
              value={username()}
              onInput={(e) => setUsername(e.currentTarget.value)}
              class="w-full border rounded-md px-3 py-2"
              required
            />
          </div>

          <div class="mb-6">
            <label class="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              class="w-full border rounded-md px-3 py-2"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 disabled:opacity-50"
          >
            {loading() ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p class="mt-4 text-center text-sm">
          Don't have an account?{' '}
          <A href="/register" class="text-blue-500 hover:text-blue-600">
            Register
          </A>
        </p>
      </div>
    </div>
  )
}
