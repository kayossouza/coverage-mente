export type CustomerType = "regular" | "premium" | "vip";

export interface Customer {
  type: CustomerType;
  yearsActive: number;
}

/**
 * Calcula o preco final aplicando desconto por tipo de cliente
 * e um bonus de fidelidade, com teto de 30%.
 *
 * As ramificacoes existem de proposito: sao elas que o mutation
 * testing vai atacar para descobrir se os testes realmente
 * prendem o comportamento.
 */
export function finalPrice(basePrice: number, customer: Customer): number {
  if (basePrice <= 0) {
    throw new Error("basePrice deve ser positivo");
  }

  let discount = 0;

  if (customer.type === "premium") {
    discount = 0.1;
  } else if (customer.type === "vip") {
    discount = 0.25;
  }

  if (customer.yearsActive >= 10) {
    discount += 0.1;
  } else if (customer.yearsActive >= 5) {
    discount += 0.05;
  }

  if (discount > 0.3) {
    discount = 0.3;
  }

  const price = basePrice * (1 - discount);
  return Math.round(price * 100) / 100;
}
