<template>
  <div class="container mx-auto px-4 py-8 max-w-4xl">
    <AddTodo @added="handleAddTodo" />

    <!-- Role switcher -->
    <div class="flex justify-end mt-4">
      <select v-model="currentRole" @change="switchRole"
        class="border rounded px.3 py-1 text-sm">
        <option value="anonymous">Anonymous (read-only)</option>
        <option value="teacher_demo">Teacher Demo (full access)</option>
      </select>
    </div>

    <!-- show loading or error -->
    <div v-if="store.loading" class="my-6 p-4 bg-blue-50 text-blue-700 rounded-lg text-center font-medium">Loading tasks...</div>
    <div v-if="store.error" class="my-6 p-4 bg-red-50 text-red-700 rounded-lg text-center font-medium border border-red-200">{{ store.error }}</div>

    <!-- Challenge 1: Filter Tabs -->
    <div class="flex gap-2 mt-8 mb-4">
      <button
        v-for="tab in ['all', 'active', 'done']"
        :key="tab"
        @click="activeTab = tab"
        :class="[
          'px-4 py-2 rounded-lg font-medium capitalize transition-colors',
          activeTab === tab
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        ]"
      >
        {{ tab }}
      </button>
    </div>

    <!-- Filtered Todo List -->
    <ul class="space-y-2" max-h-96 overflow-y-auto>
      <TodoItem
        v-for="todo in filteredTodos"
        :key="todo.id"
        :todo="todo"
        :canEdit="currentRole === 'teacher_demo'"
      />
      <li v-if="filteredTodos.length === 0" class="text-gray-400 py-4 text-center">
        No {{ activeTab }} tasks
      </li>
    </ul>

    <div class="mt-5 flex items-center justify-between bg-gray-50 p-5 rounded-xl border border-gray-200 shadow-sm">
      <span class="text-gray-700 text-lg">
        You have
        <span class="font-bold text-indigo-600">{{ nbOfTodo }}</span>
        tasks pending.
      </span>
      <button
        v-if="currentRole === 'teacher_demo'"
        class="clear-button px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg shadow transition-colors"
        @click="clearAllTodos"
      >
        Clear All
      </button>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { mapState } from "pinia"
import AddTodo from "./components/AddTodo.vue"
import TodoItem from "./components/TodoItem.vue"
import { useTodoStore } from "./stores/todo.store"
import { HttpLink } from '@apollo/client/core'
import { apolloClient } from './apollo/client'

export default {
  name: "App",
  setup() {
    const store = useTodoStore()
    const activeTab = ref('all')
    const currentRole = ref(import.meta.env.VITE_HASURA_ROLE ?? 'anonymous')
    return { store, activeTab, currentRole }
  },
  components: {
    AddTodo,
    TodoItem,
  },
  computed: {
    ...mapState(useTodoStore, {
      nbOfTodo: "countTodos",
      todos: "todos",
    }),
    // Challenge 1: filtered todos based on active tab
    filteredTodos() {
      if (this.activeTab === 'active') {
        return this.todos.filter(t => !t.is_done)
      } else if (this.activeTab === 'done') {
        return this.todos.filter(t => t.is_done)
      }
      return this.todos  // 'all'
    },
  },
  methods: {
    handleAddTodo(todo) {
      if (this.currentRole !== 'teacher_demo') {
        alert('You are in read-only mode!')
        return
      }
      this.store.addTodo(todo)
    },
    async clearAllTodos() {
      await this.store.clearAll()
    },
    // Challenge 4: switch role dynamically
    switchRole() {
      apolloClient.setLink(
        new HttpLink({
          uri: import.meta.env.VITE_HASURA_HTTP,
          headers: {
            'x-hasura-role': this.currentRole,
            'x-hasura-admin-secret': import.meta.env.VITE_HASURA_ADMIN_SECRET,
          },
        })
      )
      apolloClient.cache.reset()
      this.store.fetchTodos()
    },
  },
  mounted() {
    this.store.fetchTodos()
  },
}
</script>

<style>
@import "https://unicons.iconscout.com/release/v4.0.0/css/line.css";

ul::-webkit-scrollbar {
  width: 6px;
}
ul::-webkit-scrollbar-thumb {
  background-color: #c7d2fe;
  border-radius: 10px;
}
</style>
<!-- <template>
  <div class="container mx-auto px-4 py-8 max-w-4xl">
    <AddTodo @added="handleAddTodo" />

    <div v-if="store.loading" class="my-6 p-4 bg-blue-50 text-blue-700 rounded-lg text-center font-medium">Loading tasks...</div>
    <div v-if="store.error" class="my-6 p-4 bg-red-50 text-red-700 rounded-lg text-center font-medium border border-red-200">{{ store.error }}</div>

    <h3 class="mt-10 mb-4 text-2xl font-bold text-gray-800">Pending Tasks:</h3>
    <TodoLists status="pending" />

    <h3 class="mt-10 mb-4 text-2xl font-bold text-gray-800">Completed Tasks:</h3>
    <TodoLists status="completed" />
    <div class="mt-5 flex items-center justify-between bg-gray-50 p-5 rounded-xl border border-gray-200 shadow-sm">
      <span class="text-gray-700 text-lg">
        You have
        <span class="font-bold text-indigo-600">{{ nbOfTodo }}</span>
        tasks pending.
      </span>
      <button class="clear-button px-6 py-3 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-medium rounded-lg shadow transition-colors duration-150"
        @click="clearAllTodos"
      >
        Clear All
      </button>
    </div>
  </div>
</template>
<script>
import { mapState } from "pinia";
import AddTodo from "./components/AddTodo.vue";
import TodoLists from "./components/TodoList.vue";
import { useTodoStore } from "./stores/todo.store";

export default {
  name: "App",
  setup() {
    const store = useTodoStore();
    return { store };
  },
  components: {
    AddTodo,
    TodoLists,
  },
  computed: {
    ...mapState(useTodoStore, {
      nbOfTodo: "countTodos",  
    }),
  },
  methods: {
    handleAddTodo(todo) {
      this.store.addTodo(todo);
    },
    async clearAllTodos() {  // ← async now
      await this.store.clearAll();
    },
  },
  mounted() {
    this.store.fetchTodos();
  },
}; -->
// import { mapState } from "pinia";
// import AddTodo from "./components/AddTodo.vue";
// import TodoLists from "./components/TodoList.vue";

// import { useTodoStore } from "./stores/todo";
// export default {
//   name: "App",
//   setup() {
//     const store = useTodoStore();
//     return {
//       store,
//     };
//   },
//   components: {
//     AddTodo,
//     TodoLists,
//   },
//   computed: {
//     ...mapState(useTodoStore, {
//       nbOfTodo: "countTodos",
//     }),
//   },
//   methods: {
//     handleAddTodo(todo) {
//       console.log("Received from AddTodo:", todo);
//       this.store.addTodo(todo);
//     },
//     clearAllTodos() {
//       console.log("clear");
//       this.store.clearAll();
//     },
//   },

//   mounted() {
//     this.store.fetchTodos();
//   },
// };
<!-- </script>
<style>
@import "https://unicons.iconscout.com/release/v4.0.0/css/line.css";
</style> -->
