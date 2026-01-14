import { createSignal } from 'solid-js'
import { useAuth } from '../stores/auth'
import { A } from '@solidjs/router'

export default function Register() {
  const auth = useAuth()
  const [username, setUsername] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [confirmPassword, setConfirmPassword] = createSignal('')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')

    if (username().length < 3) {
      setError('Username must be at least 3 characters')
      return
    }

    if (password().length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (password() !== confirmPassword()) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      await auth.register(username(), password())
    } catch (err: any) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="max-w-md w-full bg-white p-6 rounded shadow">
        <h1 class="text-2xl font-bold mb-6 text-center">Create Yede Account</h1>
        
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
              minlength="3"
            />
          </div>

          <div class="mb-4">
            <label class="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              class="w-full border rounded-md px-3 py-2"
              required
              minlength="6"
            />
          </div>

          <div class="mb-6">
            <label class="block text-sm font-medium mb-2">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword()}
              onInput={(e) => setConfirmPassword(e.currentTarget.value)}
              class="w-full border rounded-md px-3 py-2"
              required
              minlength="6"
            />
          </div>

          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 disabled:opacity-50"
          >
            {loading() ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p class="mt-4 text-center text-sm">
          Already have an account?{' '}
          <A href="/login" class="text-blue-500 hover:text-blue-600">
            Login
          </A>
        </p>
      </div>
    </div>
  )
}
