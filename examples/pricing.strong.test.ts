import { describe, it, expect } from "vitest";
import { finalPrice } from "../src/pricing";

describe("finalPrice (testes fortes)", () => {
  it("cliente regular paga preço cheio", () => {
    expect(finalPrice(100, { type: "regular", yearsActive: 1 })).toBe(100);
  });

  it("premium tem 10% de desconto", () => {
    expect(finalPrice(100, { type: "premium", yearsActive: 1 })).toBe(90);
  });

  it("vip tem 25% de desconto", () => {
    expect(finalPrice(100, { type: "vip", yearsActive: 1 })).toBe(75);
  });

  it("fidelidade de 5 anos soma 5%", () => {
    expect(finalPrice(100, { type: "regular", yearsActive: 5 })).toBe(95);
  });

  it("fidelidade abaixo de 5 anos nao soma nada", () => {
    expect(finalPrice(100, { type: "regular", yearsActive: 4 })).toBe(100);
  });

  it("fidelidade de 10 anos soma 10%", () => {
    expect(finalPrice(100, { type: "regular", yearsActive: 10 })).toBe(90);
  });

  it("fidelidade de 9 anos cai na faixa de 5%", () => {
    expect(finalPrice(100, { type: "regular", yearsActive: 9 })).toBe(95);
  });

  it("premium + 7 anos = 15% de desconto", () => {
    expect(finalPrice(100, { type: "premium", yearsActive: 7 })).toBe(85);
  });

  it("desconto e limitado a 30% (vip + 12 anos seria 35%)", () => {
    expect(finalPrice(100, { type: "vip", yearsActive: 12 })).toBe(70);
  });

  it("desconto de exatamente 30% nao e cortado", () => {
    expect(finalPrice(100, { type: "vip", yearsActive: 7 })).toBe(70);
  });

  it("arredonda para 2 casas decimais", () => {
    expect(finalPrice(99.99, { type: "premium", yearsActive: 1 })).toBe(89.99);
  });

  it("rejeita basePrice zero", () => {
    expect(() => finalPrice(0, { type: "regular", yearsActive: 1 })).toThrow(
      "basePrice deve ser positivo",
    );
  });

  it("rejeita basePrice negativo", () => {
    expect(() => finalPrice(-5, { type: "regular", yearsActive: 1 })).toThrow();
  });
});
