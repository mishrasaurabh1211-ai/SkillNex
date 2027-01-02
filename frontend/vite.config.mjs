import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "SKILLNEX_");
  const backend = env.SKILLNEX_API_TARGET || "http://127.0.0.1:8000";
  const proxy = { "/api": backend, "/health": backend };

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  };
});
