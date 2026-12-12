import type { ProductVariant, Transaction } from "@/types/pos";

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return rounded < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function formatTimeWib(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function getPriceRangeLabel(variants: ProductVariant[]): string {
  if (variants.length === 0) return formatRupiah(0);
  const prices = variants.map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? formatRupiah(min)
    : `${formatRupiah(min)} - ${formatRupiah(max)}`;
}

export function getTotalStock(variants: ProductVariant[]): number {
  return variants.reduce((sum, variant) => sum + variant.stock, 0);
}

export function buildWhatsAppReceipt(
  tx: Transaction,
  storeName: string,
): string {
  const lines: string[] = [
    `*${storeName}*`,
    `No. Nota: ${tx.invoiceNumber}`,
    `Waktu: ${formatTimeWib(tx.createdAtIso)} WIB`,
    `Metode: ${tx.paymentMethod}`,
  ];

  if (tx.customerName) {
    lines.push(`Pelanggan: ${tx.customerName}`);
  }
  if (tx.orderNote) {
    lines.push(`Catatan: ${tx.orderNote}`);
  }

  lines.push(
    "--------------------------------",
    ...tx.items.map(
      (item) =>
        `${item.productName} (${item.sizeLabel}) x${item.quantity} = ${formatRupiah(item.subtotal)}`,
    ),
    "--------------------------------",
    `*Total: ${formatRupiah(tx.totalAmount)}*`,
  );

  if (
    tx.paymentMethod === "Tunai" &&
    tx.cashReceived !== undefined &&
    tx.changeAmount !== undefined
  ) {
    lines.push(`Tunai: ${formatRupiah(tx.cashReceived)}`);
    lines.push(`Kembalian: ${formatRupiah(tx.changeAmount)}`);
  }

  lines.push("", "Terima kasih sudah berbelanja!");
  return lines.join("\n");
}
