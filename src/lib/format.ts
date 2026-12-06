/**
 * Format numeric amounts in Pakistani Rupees (PKR), e.g. "Rs. 4,500"
 */
export function formatPkr(amount: number | undefined | null): string {
  const safe = Number.isFinite(amount) ? Math.round(Number(amount)) : 0;
  return `Rs. ${safe.toLocaleString("en-PK")}`;
}
