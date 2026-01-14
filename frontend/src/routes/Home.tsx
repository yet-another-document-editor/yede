import { createSignal, onMount, For } from 'solid-js'
import { useAuth } from '../stores/auth'

interface Document {
  id: number
  title: string
  content: string
  updated_at: string
}

export default function Home() {
  const { isAuthenticated } = useAuth()
  const [documents, setDocuments] = createSignal<Document[]>([])
  const [loading, setLoading] = createSignal(true)

  const fetchDocuments = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/documents', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setDocuments(data)
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const createDocument = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: 'Untitled Document', content: '' })
      })
      if (response.ok) {
        const doc = await response.json()
        window.location.href = `/document/${doc.id}`
      }
    } catch (error) {
      console.error('Failed to create document:', error)
    }
  }

  onMount(() => {
    if (isAuthenticated()) {
      fetchDocuments()
    } else {
      setLoading(false)
    }
  })

  return (
    <div class="p-8">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">Yede - Google Docs Clone</h1>
        {isAuthenticated() && (
          <button
            onclick={createDocument}
            class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            + New Document
          </button>
        )}
      </div>

      {isAuthenticated() ? (
        loading() ? (
          <div class="text-gray-500">Loading documents...</div>
        ) : documents().length === 0 ? (
          <div class="text-gray-500">
            <p>No documents yet. Create your first document!</p>
          </div>
        ) : (
          <div class="grid gap-4">
            <For each={documents()}>
              {(doc) => (
                <a
                  href={`/document/${doc.id}`}
                  class="block p-4 border rounded hover:bg-gray-50"
                >
                  <h2 class="text-lg font-semibold">{doc.title}</h2>
                  <p class="text-sm text-gray-500">
                    Last updated: {new Date(doc.updated_at).toLocaleDateString()}
                  </p>
                </a>
              )}
            </For>
          </div>
        )
      ) : (
        <div class="text-gray-500">
          <p>Please log in to see your documents.</p>
        </div>
      )}
    </div>
  )
}
