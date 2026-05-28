<template>
  <ul class="todoLists space-y-2">
    <TodoItem
      v-for="todo of filteredTodos"
      :key="todo.id"
      :todo="todo"
      :icon="status === 'completed' ? 'uil-check-circle' : 'uil-adobe-alt'"
    />
    <li v-if="filteredTodos.length === 0" class="text-gray-400 py-4 text-center">
      No {{ status }} tasks
    </li>
  </ul>
</template>

<!--<script>
import TodoItem from "./TodoItem.vue";
import { useTodoStore } from "../stores/todo";
import { mapState, mapActions } from "pinia";

export default {
  name: "TodoList",
  props: {
    status: {
      type: String,
      required: true,
    }
  },
  components: {
    TodoItem,
  },

  setup() {
    const todoStore = useTodoStore();
    return { todoStore };
  },

  computed: {
    ...mapState(useTodoStore, ["todos"]),

    filteredTodos() {
      if (this.status === "completed") {
        return this.todos.filter(todo => todo.completedAt != null);
      } else {
        return this.todos.filter(todo => todo.completedAt == null);
      }
    }
  },

};
</script> -->

<script>
import TodoItem from "./TodoItem.vue";
import { useTodoStore } from "../stores/todo.store"; 
import { mapState } from "pinia";

export default {
  name: "TodoList",
  props: {
    status: {
      type: String,
      required: true,
    }
  },
  components: {
    TodoItem,
  },
  setup() {
    const todoStore = useTodoStore();
    return { todoStore };
  },
  computed: {
    ...mapState(useTodoStore, ["todos"]),
    filteredTodos() {
      if (this.status === "completed") {
        return this.todos.filter(todo => todo.is_done === true);
      } else {
        return this.todos.filter(todo => todo.is_done === false);
      }
    }
  },
};
</script>