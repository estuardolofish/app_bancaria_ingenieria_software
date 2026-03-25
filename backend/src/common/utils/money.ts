export function toMoney(value: number): string {
  return value.toFixed(2);
}

export function decimalToNumber(value: { toString(): string } | number): number {
  return Number(value.toString());
}
