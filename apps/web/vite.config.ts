import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const api = "http://localhost:8787"; // wrangler dev (apps/api)

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      "/api": {
        target: api,
        // The Worker only accepts same-origin writes, so present the browser's request as same-origin.
        configure: (proxy) => proxy.on("proxyReq", (req) => req.setHeader("origin", api)),
      },
    },
  },
});
