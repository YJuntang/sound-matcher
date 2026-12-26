import { defineConfig } from "vite";

export default defineConfig({
  // Relative paths, so the site also works from a subfolder like /sound-matcher/.
  base: "./",
  server: { port: 5182, strictPort: true },
});
