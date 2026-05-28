<template>

  <div class="flex items-center gap-3 w-full max-w-2xl mx-auto">
  
    <!-- Input Container with Icon -->
    <div class="relative flex-1">
      <textarea
        @keyup.enter.prevent="addTodo"
        ref="input"
        placeholder="Enter your new todo..."
        rows="1"
        class="w-full bg-white border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-2xl px-5 py-4 pl-14 text-gray-700 placeholder-gray-400 resize-none transition-all duration-200 outline-none"
      ></textarea>
      
      <!-- Icon inside the textarea -->
      <i class="uil uil-notes absolute left-5 top-4 text-2xl text-gray-400 pointer-events-none"></i>
    </div>

    <!-- Add Button -->
    <button 
      @click="addTodo"
      class=" justify-center w-20 h-10 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-8 py-4 rounded-md transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg"
    >
      <span>Add</span>
      <i class="uil uil-plus text-xl"></i>
    </button>

</div>
  
</template>
<script>
export default {
  methods: {
    addTodo() {
      // Get the value from ref (safe way)
      const input = this.$refs.input;
      const value = input.value.trim();   // remove spaces

      if (!value) {
        alert("Please write something!");
        return;
      }

      console.log("Sending from AddTodo:", value);  // debug

      this.$emit("added", value);   // send real text to App.vue

      input.value = '';             // clear
      input.focus();                // optional: keep typing
    },
  },
};
</script>
