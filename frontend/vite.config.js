import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the frontend talks to the backend (port 8000) through this proxy.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": { target: process.env.VITE_PROXY || "http://localhost:8000", changeOrigin: true } } },
});
