import tseslint from "typescript-eslint";

/**
 * O linter é o gate estrutural automatico.
 * Em vez de "alguem revisa e acha que ta ok", os limites sao numeros.
 */
export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.ts"],
    rules: {
      complexity: ["error", { max: 8 }],
      "max-lines-per-function": [
        "error",
        { max: 40, skipBlankLines: true, skipComments: true },
      ],
      "max-lines": [
        "error",
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
      "max-depth": ["error", 3],
    },
  },
);
