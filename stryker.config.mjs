/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  testRunner: "vitest",
  coverageAnalysis: "perTest",
  mutate: ["src/**/*.ts"],
  reporters: ["html", "clear-text", "progress"],
  // Limiar honesto: abaixo de 80% o gate reprova.
  // Coverage de linha NAO entra aqui — de proposito.
  thresholds: { high: 90, low: 80, break: 80 },
};
