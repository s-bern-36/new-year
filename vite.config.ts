import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  resolve: { alias: { "@": "/src" } },
  server: { host: true },
  build: { target: "es2018", cssTarget: "chrome70" },
});
