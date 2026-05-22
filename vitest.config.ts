import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Roda apenas test/ — examples/ contem a versao "forte" de referencia,
    // que voce ativa manualmente seguindo o README.
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**"],
      reporter: ["text", "html"],
    },
  },
});
