export function bookingReference(id: string): string {
  const tail = id.replace(/[^a-zA-Z0-9]/g, "").slice(-5).toUpperCase();
  return `BP-${tail}`;
}
