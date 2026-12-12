"use client";

import { useState } from "react";
import { Check, CheckCircle2, Copy, X } from "lucide-react";
import {
  buildWhatsAppReceipt,
  formatRupiah,
  formatTimeWib,
} from "@/lib/format";
import type { Transaction } from "@/types/pos";

type ReceiptModalProps = {
  transaction: Transaction | null;
  storeName: string;
  onClose: () => void;
};

export function ReceiptModal({
  transaction,
  storeName,
  onClose,
}: ReceiptModalProps) {
  const [copied, setCopied] = useState(false);

  if (!transaction) return null;

  const handleCopy = async () => {
    const text = buildWhatsAppReceipt(transaction, storeName);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050408]/85 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-sm border border-[#2e273c] bg-[#121018] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#221d2d] pb-4">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-[#6bb897]" />
            <div>
              <h2 className="font-display text-sm font-bold tracking-wide text-[#f2ece1]">
                Nota Transaksi Sah
              </h2>
              <p className="font-mono text-[11px] text-[#8e869d]">
                {transaction.invoiceNumber} •{" "}
                {formatTimeWib(transaction.createdAtIso)} WIB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#292336] bg-[#181521] text-[#8e869d] hover:text-[#f2ece1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 border border-dashed border-[#342c43] bg-[#0d0b12] p-4 text-xs">
          <div className="border-b border-dashed border-[#2b2438] pb-2.5 text-center">
            <p className="font-display text-sm font-bold tracking-wider text-[#f2ece1]">
              {storeName}
            </p>
            <p className="mt-0.5 text-[11px] text-[#8e869d]">
              Pembayaran: {transaction.paymentMethod}
              {transaction.customerName ? ` • ${transaction.customerName}` : ""}
            </p>
            {transaction.orderNote && (
              <p className="mt-1 text-[11px] text-[#c9883e]">
                Catatan: {transaction.orderNote}
              </p>
            )}
          </div>

          <div className="my-3 space-y-2.5">
            {transaction.items.map((item) => (
              <div
                key={`${item.variantId}-${item.sku}`}
                className="flex items-start justify-between gap-2"
              >
                <div>
                  <p className="font-medium text-[#f2ece1]">
                    {item.productName} ({item.sizeLabel})
                  </p>
                  <p className="font-mono text-[11px] text-[#7c748b]">
                    {item.quantity} × {formatRupiah(item.unitPrice)}
                  </p>
                </div>
                <span className="font-mono font-semibold tabular-nums text-[#f2ece1]">
                  {formatRupiah(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 border-t border-dashed border-[#2b2438] pt-2.5">
            <div className="flex justify-between text-sm font-bold">
              <span className="text-[#f2ece1]">Total</span>
              <span className="font-mono tabular-nums text-[#e59a4c]">
                {formatRupiah(transaction.totalAmount)}
              </span>
            </div>
            {transaction.paymentMethod === "Tunai" &&
              transaction.cashReceived !== undefined &&
              transaction.changeAmount !== undefined && (
                <>
                  <div className="flex justify-between font-mono text-[11px] text-[#8e869d]">
                    <span>Tunai</span>
                    <span>{formatRupiah(transaction.cashReceived)}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[11px] font-semibold text-[#6bb897]">
                    <span>Kembalian</span>
                    <span>{formatRupiah(transaction.changeAmount)}</span>
                  </div>
                </>
              )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 rounded-sm border border-[#2f283e] bg-[#181521] py-3 text-xs font-semibold text-[#f2ece1] hover:border-[#4c4063]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#6bb897]" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Salin Struk WA
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm bg-[#d96b27] py-3 text-xs font-bold tracking-wider text-[#0b0a0e] uppercase hover:bg-[#e57834]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
