import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// base './' — относительные пути к ассетам: сборка работает на GitHub Pages
// при ЛЮБОМ имени репозитория (https://<логин>.github.io/<репозиторий>/),
// на пользовательском домене и даже при открытии из подпапки — без пересборки.
// Роутера в приложении нет (экраны — состояние игры), поэтому fallback 404 не нужен.
export default defineConfig({
  plugins: [react()],
  base: "./",
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: { host: true },
  preview: { host: true },
  build: {
    target: "es2018",
    cssTarget: "chrome70",
    outDir: "dist",
    assetsDir: "assets",
  },
});
