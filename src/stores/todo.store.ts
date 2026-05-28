import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apolloClient } from '../apollo/client'
import { GET_TODOS, ADD_TODO, TOGGLE_TODO, DELETE_TODO, TODOS_SUB } from '../graphql/todos'

export type Todo = {
  id: string
  title: string
  is_done: boolean
  created_at: string
}

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const countTodos = computed(() => todos.value.filter(t => !t.is_done).length)
  const pendingTodos = computed(() => todos.value.filter(t => !t.is_done))
  const completedTodos = computed(() => todos.value.filter(t => t.is_done))

  async function fetchTodos() {
    loading.value = true
    error.value = null
    try {
      const { data } = await apolloClient.query<{ todos: Todo[] }>({
        query: GET_TODOS,
        fetchPolicy: 'network-only',
      })
      todos.value = data.todos
    } catch (e: any) {
      error.value = e.message ?? 'Failed to load todos'
    } finally {
      loading.value = false
    }
  }

  async function addTodo(title: string) {
    const clean = title.trim()
    if (!clean) return

    try {
      const { data } = await apolloClient.mutate({
        mutation: ADD_TODO,
        variables: { title: clean },
        // update cache manually
        update(cache, { data }) {
          const newTodo = data?.insert_todos_one
          if (!newTodo) return
          const existing = cache.readQuery<{ todos: Todo[] }>({ query: GET_TODOS })
          if (existing) {
            cache.writeQuery({
              query: GET_TODOS,
              data: { todos: [newTodo, ...existing.todos] },
            })
          }
        },
      })
      // update local state from mutation result
      if (data?.insert_todos_one) {
        todos.value = [data.insert_todos_one, ...todos.value]
      }
    } catch (e) {
      console.error('Add failed:', e)
      alert('Failed to add task')
    }
  }

  // async function addTodo(title: string) {
  //   const clean = title.trim()
  //   if (!clean) return

  //   // optimistic: add immediately to UI
  //   const tempTodo: Todo = {
  //     id: 'temp-' + Date.now(),
  //     title: clean,
  //     is_done: false,
  //     created_at: new Date().toISOString(),
  //   }
  //   todos.value = [tempTodo, ...todos.value]

  //   try {
  //     await apolloClient.mutate({
  //       mutation: ADD_TODO,
  //       variables: { title: clean },
  //     })
  //     apolloClient.cache.reset()
  //     await fetchTodos()  // replace temp with real data
  //   } catch (e) {
  //     // revert if failed
  //     todos.value = todos.value.filter(t => t.id !== tempTodo.id)
  //     console.error('Add failed:', e)
  //     alert('Failed to add task')
  //   }
  // }

  async function toggleTodo(todoOrId: Todo | string) {
    const todo = typeof todoOrId === 'string'
      ? todos.value.find(t => t.id === todoOrId)
      : todoOrId

    if (!todo) return

    // optimistic: update UI immediately
    todos.value = todos.value.map(t =>
      t.id === todo.id ? { ...t, is_done: !t.is_done } : t
    )

    try {
      await apolloClient.mutate({
        mutation: TOGGLE_TODO,
        variables: { id: todo.id, done: !todo.is_done },
      })
    } catch (e) {
      // revert if failed
      todos.value = todos.value.map(t =>
        t.id === todo.id ? { ...t, is_done: !t.is_done } : t
      )
      console.error('Toggle failed:', e)
      alert('Failed to update on server')
    }
  }

  async function deleteTodo(id: string) {
    try {
      await apolloClient.mutate({
        mutation: DELETE_TODO,
        variables: { id },
      })

      apolloClient.cache.reset() 
      await fetchTodos()
    } catch (e) {
      console.error('Delete failed:', e)
      alert('Failed to delete task')
    }
  }

  async function clearAll() {
    if (!confirm('Delete ALL tasks?')) return

    try {
      for (const todo of [...todos.value]) {
        await apolloClient.mutate({
          mutation: DELETE_TODO,
          variables: { id: todo.id },
        })
      }

      apolloClient.cache.reset()
      await fetchTodos()
    } catch (e) {
      console.error('Clear failed:', e)
      alert('Some tasks could not be deleted')
    }
  }

  // Optional: realtime updates
  function startRealtime() {
    const obs = apolloClient.subscribe<{ todos: Todo[] }>({
      query: TODOS_SUB,
    })

    const sub = obs.subscribe({
      next: ({ data }) => {
        if (data?.todos) todos.value = data.todos
      },
      error: (e) => {
        console.error('Subscription error', e)
      },
    })

    return () => sub.unsubscribe()
  }

  return {
    todos,
    loading,
    error,
    countTodos,
    pendingTodos,
    completedTodos,
    fetchTodos,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearAll,
    startRealtime,
  }
})