import { describe, it, expect } from "vitest";
import { finalPrice } from "../src/pricing";

/**
 * Testes FRACOS de proposito.
 *
 * Eles executam todas as linhas de `finalPrice` -> 100% de cobertura.
 * Eles passam -> CI verde.
 * Mas as asserções nao verificam O VALOR do desconto.
 *
 * Rode `npm run coverage` (vai dar 100%) e depois `npm run mutation`
 * (o mutation score vai ser baixo). A diferença entre os dois numeros
 * é a mentira da cobertura de linha.
 */
describe("finalPrice (testes fracos)", () => {
  it("calcula preço para cliente regular", () => {
    const result = finalPrice(100, { type: "regular", yearsActive: 1 });
    expect(result).toBeGreaterThan(0); // nao verifica que é 100
  });

  it("calcula preço para cliente premium com fidelidade", () => {
    const result = finalPrice(100, { type: "premium", yearsActive: 7 });
    expect(result).toBeGreaterThan(0); // nao verifica que é 85
  });

  it("calcula preço para cliente vip de longa data", () => {
    const result = finalPrice(100, { type: "vip", yearsActive: 12 });
    expect(result).toBeDefined(); // nao verifica nada de fato
  });

  it("rejeita preço invalido", () => {
    expect(() =>
      finalPrice(0, { type: "regular", yearsActive: 1 }),
    ).toThrow();
  });
});
