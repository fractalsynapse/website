import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import react from "@astrojs/react";

const site = new URL(process.env.WEBSITE_ORIGIN ?? "http://127.0.0.1:4322");

export default defineConfig({
  output: "server",
  srcDir: "./apps/web/src",
  adapter: node({ mode: "middleware", staticHeaders: true }),
  integrations: [react()],
  server: { host: "127.0.0.1" },
  security: {
    allowedDomains: [{
      protocol: site.protocol.slice(0, -1),
      hostname: site.hostname,
      port: site.port || (site.protocol === "https:" ? "443" : "80"),
    }],
  },
});
