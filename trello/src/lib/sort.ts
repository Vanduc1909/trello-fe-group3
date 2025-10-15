export function computeBetween(a?: number, b?: number): number {
  const left = a ?? 0;
  const right = b ?? left + 2;
  return (left + right) / 2;
}
