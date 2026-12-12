"use client";

import { ChevronRight, Receipt } from "lucide-react";
import { formatRupiah, formatTimeWib } from "@/lib/format";
import type { PaymentMethod, Transaction } from "@/types/pos";

type ReportTabProps = {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
};

export function ReportTab({
  transactions,
  onSelectTransaction,
}: ReportTabProps) {
  const totalRevenue = transactions.reduce(
    (sum, tx) => sum + tx.totalAmount,
    0,
  );
  const totalCost = transactions.reduce(
    (sum, tx) =>
      sum +
      tx.items.reduce(
        (itemSum, item) => itemSum + item.unitCost * item.quantity,
        0,
      ),
    0,
  );
  const grossProfit = totalRevenue - totalCost;
  const totalItemsSold = transactions.reduce(
    (sum, tx) =>
      sum + tx.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );

  const methodTotals: Record<PaymentMethod, number> = {
    Tunai: 0,
    QRIS: 0,
    Transfer: 0,
  };
  for (const tx of transactions) {
    methodTotals[tx.paymentMethod] += tx.totalAmount;
  }

  return (
    <div className="space-y-6">
      {/* Ledger Summary Tanpa Card */}
      <div className="border border-[#241f2e] bg-[#110f17]">
        <div className="border-b border-[#241f2e] px-5 py-4">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[#c9883e] uppercase">
            Ringkasan Omzet Hari Ini
          </p>
          <p className="mt-1 font-mono text-3xl font-bold tracking-tight tabular-nums text-[#f2ece1]">
            {formatRupiah(totalRevenue)}
          </p>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#241f2e]">
          <div className="px-4 py-3">
            <p className="text-[11px] text-[#8e869d]">Laba Kotor</p>
            <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#6bb897]">
              {formatRupiah(grossProfit)}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[11px] text-[#8e869d]">Transaksi</p>
            <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#f2ece1]">
              {transactions.length}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[11px] text-[#8e869d]">Item Terjual</p>
            <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#f2ece1]">
              {totalItemsSold}
            </p>
          </div>
        </div>
      </div>

      {/* Breakdown per Metode Bayar */}
      <div className="grid grid-cols-3 divide-x divide-[#241f2e] border-y border-[#241f2e] bg-[#0e0c13]">
        {(["Tunai", "QRIS", "Transfer"] as const).map((method) => (
          <div key={method} className="px-4 py-3">
            <p className="text-[11px] tracking-wider text-[#8e869d] uppercase">
              {method}
            </p>
            <p className="mt-1 font-mono text-xs font-semibold tabular-nums text-[#e59a4c]">
              {formatRupiah(methodTotals[method])}
            </p>
          </div>
        ))}
      </div>

      {/* Riwayat Nota Bergaris Tipis */}
      <div>
        <h2 className="font-display mb-3 border-b border-[#221d2d] pb-2.5 text-sm font-bold tracking-wide text-[#f2ece1]">
          Buku Riwayat Transaksi
        </h2>

        {transactions.length === 0 ? (
          <div className="border-b border-[#1f1a29] py-10 text-center text-xs text-[#8e869d]">
            Belum ada transaksi tercatat hari ini.
          </div>
        ) : (
          <div className="divide-y divide-[#1f1a29]">
            {transactions.map((tx) => {
              const itemCount = tx.items.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="flex w-full items-center justify-between py-3.5 text-left transition hover:bg-[#15121d]"
                >
                  <div className="flex items-center gap-3">
                    <Receipt className="h-4 w-4 shrink-0 text-[#c9883e]" />
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#f2ece1]">
                        {tx.invoiceNumber}
                        {tx.customerName ? (
                          <span className="font-sans font-normal text-[#9a92a6]">
                            {" "}
                            • {tx.customerName}
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#847c93]">
                        {formatTimeWib(tx.createdAtIso)} WIB • {itemCount} item •{" "}
                        {tx.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold tabular-nums text-[#e59a4c]">
                      {formatRupiah(tx.totalAmount)}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#5e566d]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
