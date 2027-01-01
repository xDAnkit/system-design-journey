export type BreakupItem = {
  price: number | string;
  quantity: number;
  delivery_charge: number | string;
  tax_amount: number | string;
};

export function toPaise(value: number | string): number {
  return Math.round(Number(value) * 100);
}

/** Items + delivery + tax, computed in integer paise. */
export function computeBreakup(items: BreakupItem[]) {
  let itemsPaise = 0;
  let deliveryPaise = 0;
  let taxPaise = 0;
  for (const item of items) {
    itemsPaise += toPaise(item.price) * Number(item.quantity);
    deliveryPaise += toPaise(item.delivery_charge ?? 0);
    taxPaise += toPaise(item.tax_amount ?? 0);
  }
  const totalPaise = itemsPaise + deliveryPaise + taxPaise;
  const rupees = (paise: number) => Number((paise / 100).toFixed(2));
  return {
    items: rupees(itemsPaise),
    delivery: rupees(deliveryPaise),
    tax: rupees(taxPaise),
    total: rupees(totalPaise),
    totalPaise,
  };
}

export function breakupMatches(items: BreakupItem[], total: number | string) {
  return computeBreakup(items).totalPaise === toPaise(total);
}
