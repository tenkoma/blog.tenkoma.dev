import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "blog-tenkoma-dev",
    compatibilityDate: "2026-04-04",
    assets: {
      htmlHandling: "drop-trailing-slash",
    },
  },
});
