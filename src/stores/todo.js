// import { defineStore } from "pinia";
// import axios from "axios";

// export const useTodoStore = defineStore("todo", {
//   state: () => ({
//     todos: [],
//   }),
//   getters: {
//     countTodos: (state) => state.todos.length,
//   },
//   actions: {
//     async fetchTodos() {
//       try {
//         const response = await axios.get("http://localhost:3000/tasks");
//         // No need to map if your UI uses 'name' and backend sends 'name'
//         this.todos = response.data;
//         console.log("Loaded", this.todos.length, "tasks from backend");
//       } catch (error) {
//         console.error("Cannot load tasks:", error);
//         alert("Cannot connect to server. Showing offline mode.");
//         this.todos = [
//           { id: 1, name: "Clean house (offline)", description: "...", createdAt: "...", completedAt: null }
//         ];
//       }
//     },

//     async addTodo(todoName) {
//       if (!todoName?.trim()) return;

//       // Optimistic UI: show immediately
//       const tempId = Date.now();
//       const optimistic = {
//         id: tempId,
//         name: todoName,
//         description: "Added from frontend",
//         createdAt: new Date().toISOString(),
//         completedAt: null
//       };
//       this.todos.push(optimistic);

//       try {
//         const response = await axios.post("http://localhost:3000/tasks", {
//           name: todoName,
//           description: "Added from frontend",
//           completedAt: null,
//           user: { id: 1 } // ← IMPORTANT: change to real user id
//         });

//         // Replace temp task with real one
//         const index = this.todos.findIndex(t => t.id === tempId);
//         if (index !== -1) {
//           this.todos[index] = response.data;
//         }

//         console.log("Task added to backend:", response.data);
//       } catch (error) {
//         console.error("Add failed:", error);
//         if (error.response?.data?.message) {
//           alert("Server error: " + error.response.data.message);
//         } else {
//           alert("Cannot reach backend. Task added locally only.");
//         }
//         // Optional: remove failed task
//         // this.todos = this.todos.filter(t => t.id !== tempId);
//       }
//     },

//     async toggleTodo(id) {
//       const todo = this.todos.find(t => t.id === id);
//       if (!todo) return;

//       const newCompletedAt = todo.completedAt ? null : new Date().toISOString();

//       // Optimistic update
//       const oldCompletedAt = todo.completedAt;
//       todo.completedAt = newCompletedAt;

//       try {
//         await axios.patch(`http://localhost:3000/tasks/${id}`, {
//           completedAt: newCompletedAt
//         });
//         console.log("Toggled on backend");
//       } catch (err) {
//         console.error("Toggle failed:", err);
//         // Revert on error
//         todo.completedAt = oldCompletedAt;
//         alert("Failed to update status");
//       }
//     },

//     async deleteTodo(id) {
//       try {
//         await axios.delete(`http://localhost:3000/tasks/${id}`);
//         this.todos = this.todos.filter(t => t.id !== id);
//         console.log("Deleted task", id);
//       } catch (err) {
//         console.error("Delete failed:", err);
//         alert("Cannot delete task");
//       }
//     },

//     async clearAll() {
//       if (!confirm("Delete ALL tasks? This cannot be undone.")) return;

//       try {
//         // Option A: delete one by one (safe but slow if many tasks)
//         for (const task of [...this.todos]) {
//           await axios.delete(`http://localhost:3000/tasks/${task.id}`);
//         }
//         this.todos = [];
//         console.log("All tasks cleared");
//       } catch (err) {
//         console.error("Clear all failed:", err);
//         alert("Some tasks could not be deleted");
//       }
//     }
//   },
// });

import { defineStore } from "pinia";
import axios from "axios";

export const useTodoStore = defineStore("todo", {
  state: () => ({
    todos: [],
    loading: false,
    error: null,
  }),

  getters: {
    // ✅ Fixed: Count only pending tasks
    countTodos: (state) => 
      state.todos.filter(todo => !todo.completedAt).length,

    pendingTodos: (state) => 
      state.todos.filter(todo => !todo.completedAt),

    completedTodos: (state) => 
      state.todos.filter(todo => todo.completedAt),
  },

  actions: {
    async fetchTodos() {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get("http://localhost:3000/tasks");
        this.todos = response.data;
        console.log("Loaded", this.todos.length, "tasks");
      } catch (error) {
        console.error("Cannot load tasks:", error);
        this.error = "Cannot connect to server";
        this.todos = [];
      } finally {
        this.loading = false;
      }
    },

    async addTodo(todoName) {
      if (!todoName?.trim()) return;

      const tempId = Date.now();
      const optimistic = {
        id: tempId,
        name: todoName,
        description: "Added from frontend",
        createdAt: new Date().toISOString(),
        completedAt: null
      };

      this.todos.push(optimistic);

      try {
        const response = await axios.post("http://localhost:3000/tasks", {
          name: todoName,
          description: "Added from frontend",
          completedAt: null,
        });

        const index = this.todos.findIndex(t => t.id === tempId);
        if (index !== -1) this.todos[index] = response.data;
      } catch (error) {
        console.error("Add failed:", error);
        this.todos = this.todos.filter(t => t.id !== tempId);
        alert("Failed to add task");
      }
    },

    async toggleTodo(id) {
      if (!id) {
        console.error("No ID provided for toggle");
        return;
      }

      // Normalize ID to string for consistent comparison
      const taskId = String(id).trim();
      const index = this.todos.findIndex(t => String(t.id).trim() === taskId);

      if (index === -1) {
        console.error(`Task with id ${taskId} not found in store`);
        return;
      }

      const todo = this.todos[index];
      const oldCompletedAt = todo.completedAt;
      const newCompletedAt = oldCompletedAt ? null : new Date().toISOString();

      console.log(`Toggling task ${taskId} (${todo.name}) → ${newCompletedAt ? 'completed' : 'pending'}`);

      // Force reactivity with new array
      this.todos = this.todos.map((t, i) =>
        i === index ? { ...t, completedAt: newCompletedAt } : t
      );

      try {
        const response = await axios.patch(`http://localhost:3000/tasks/${taskId}`, {
          completedAt: newCompletedAt
        });
        
        console.log("✅ Backend updated successfully for task", taskId, response.data);
      } catch (err) {
        console.error("❌ Toggle failed for task", taskId, err?.response?.data || err.message);
        
        // Revert UI
        this.todos = this.todos.map((t, i) =>
          i === index ? { ...t, completedAt: oldCompletedAt } : t
        );
        
        alert("Failed to update on server");
      }
    },

    async clearAll() {
      if (!confirm("Delete ALL tasks?")) return;

      try {
        for (const task of [...this.todos]) {
          await axios.delete(`http://localhost:3000/tasks/${task.id}`);
        }
        this.todos = [];
      } catch (err) {
        console.error("Clear failed:", err);
        alert("Some tasks could not be deleted");
      }
    }
  },
});