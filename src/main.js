import "./assets/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";
import { apolloClient } from "./apollo/client";
import { DefaultApolloClient } from "@vue/apollo-composable";

import App from "./App.vue";

const store = createPinia();
const app = createApp(App);
app.use(store);
app.provide(DefaultApolloClient, apolloClient);

app.mount("#app");
