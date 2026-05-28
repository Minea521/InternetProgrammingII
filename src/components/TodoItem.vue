<template>
  <div class="mb-5 flex items-center justify-between gap-4 py-3 px-4 bg-white rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors">
    <div
      class="flex items-center gap-3 flex-1"
      :class="{ 'cursor-pointer': canEdit }"
      @click="canEdit && toggleTodo(todo.id)"
    >
      <input
        type="checkbox"
        :checked="todo.is_done"
        :disabled="!canEdit"
        class="w-5 h-5 text-blue-600 rounded border-gray-300"
        @click.stop
      />
      <span
        class="task flex-1 text-gray-800"
        :class="{ 'line-through text-gray-500': todo.is_done }"
      >
        {{ todo.title }}
      </span>
    </div>

    <!-- only show delete for teacher_demo -->
    <button
      v-if="canEdit"
      @click.stop="todoStore.deleteTodo(todo.id)"
      class="text-red-500 hover:text-red-700 font-medium px-3 py-1 rounded hover:bg-red-50 transition-colors"
    >
      Delete
    </button>
  </div>
</template>

<script>
import { useTodoStore } from "../stores/todo.store"

export default {
  props: {
    todo: { type: Object, required: true },
    canEdit: { type: Boolean, default: false },  // ← new prop
  },
  setup() {
    const todoStore = useTodoStore()
    return { todoStore }
  },
  methods: {
    toggleTodo(id) {
      this.todoStore.toggleTodo(id)
    }
  }
}
</script>
<!-- <template>
  <div class="mb-5 flex items-center justify-between gap-4 py-3 px-4 bg-white rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors">
    
    <div 
      class="flex items-center gap-3 flex-1 cursor-pointer"
      @click="toggleTodo(todo.id)"
    >
      <input 
        type="checkbox" 
        :checked="todo.is_done"
        class="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
        @click.stop
      />

      <span 
        class="task flex-1 text-gray-800"
        :class="{ 'line-through text-gray-500': todo.is_done }"
      >
        {{ todo.title }}
      </span>

    </div>

    <button 
      @click.stop="todoStore.deleteTodo(todo.id)"
      class="text-red-500 hover:text-red-700 font-medium px-3 py-1 rounded hover:bg-red-50 transition-colors"
      title="Delete task"
    >
      Delete
    </button>

  </div>
</template>

<script>
import { useTodoStore } from "../stores/todo.store";

export default {
  props: ["todo", "icon"],
  setup() {
    const todoStore = useTodoStore();
    return { todoStore };
  },
  methods: {
    toggleTodo(todoId) {
      this.todoStore.toggleTodo(todoId);
    }
  }
}
</script> -->