"use client";

import { useState } from "react";
import { AlertTriangle, Minus, Plus } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/types/pos";

type StockTabProps = {
  products: Product[];
  onAdjustStock: (productId: string, variantId: string, delta: number) => void;
};

export function StockTab({ products, onAdjustStock }: StockTabProps) {
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  const allVariants = products.flatMap((p) => p.variants);
  const lowOrEmptyCount = allVariants.filter((v) => v.stock <= 5).length;

  const displayedProducts = products
    .map((product) => ({
      ...product,
      variants: onlyLowStock
        ? product.variants.filter((v) => v.stock <= 5)
        : product.variants,
    }))
    .filter((product) => product.variants.length > 0);

  return (
    <div className="space-y-6">
      {/* Strip Statistik Datar (Tanpa Card) */}
      <div className="grid grid-cols-2 divide-x divide-[#241f2e] border-y border-[#241f2e] bg-[#110f17]">
        <div className="px-4 py-3.5">
          <p className="text-[11px] tracking-wider text-[#8e869d] uppercase">
            Total Varian Ukuran
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#f2ece1]">
            {allVariants.length}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] tracking-wider text-[#e59a4c] uppercase">
            <AlertTriangle className="h-3.5 w-3.5" />
            Stok Menipis (≤ 5)
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#e59a4c]">
            {lowOrEmptyCount}
          </p>
        </div>
      </div>

      {/* Filter Header */}
      <div className="flex items-center justify-between border-b border-[#221d2d] pb-3">
        <h2 className="font-display text-sm font-bold tracking-wide text-[#f2ece1]">
          Inventori per Ukuran
        </h2>
        <div className="flex border border-[#262033] bg-[#14121b]">
          <button
            type="button"
            onClick={() => setOnlyLowStock(false)}
            className={`px-3 py-1.5 text-[11px] font-semibold transition ${
              !onlyLowStock
                ? "bg-[#221d2d] text-[#f2ece1]"
                : "text-[#847c93] hover:text-[#d8d1e2]"
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => setOnlyLowStock(true)}
            className={`border-l border-[#262033] px-3 py-1.5 text-[11px] font-semibold transition ${
              onlyLowStock
                ? "bg-[#2a1f1a] text-[#e59a4c]"
                : "text-[#847c93] hover:text-[#d8d1e2]"
            }`}
          >
            Perlu Restok
          </button>
        </div>
      </div>

      {displayedProducts.length === 0 ? (
        <div className="border-y border-[#1f1a29] py-10 text-center text-xs text-[#8e869d]">
          Seluruh varian ukuran memiliki stok aman (&gt; 5).
        </div>
      ) : (
        <div className="divide-y divide-[#221d2d]">
          {displayedProducts.map((product) => (
            <section key={product.id} className="py-4 first:pt-0">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.14em] text-[#c9883e] uppercase">
                    {product.category}
                  </span>
                  <h3 className="text-sm font-semibold text-[#f2ece1]">
                    {product.name}
                  </h3>
                </div>
              </div>

              <div className="divide-y divide-[#1a1623] pl-2">
                {product.variants.map((variant) => {
                  const stockTextColor =
                    variant.stock === 0
                      ? "text-[#d46f6a]"
                      : variant.stock <= 5
                        ? "text-[#e59a4c]"
                        : "text-[#6bb897]";

                  return (
                    <div
                      key={variant.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[#e4ddcf]">
                            {variant.sizeLabel}
                          </span>
                          <span className="font-mono text-[10px] text-[#6d657c]">
                            {variant.sku}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-[#847c93]">
                          Jual {formatRupiah(variant.price)} • Modal{" "}
                          {formatRupiah(variant.costPrice)}
                        </p>
                      </div>

                      <div className="flex items-center border border-[#262033] bg-[#14121b]">
                        <button
                          type="button"
                          disabled={variant.stock === 0}
                          onClick={() =>
                            onAdjustStock(product.id, variant.id, -1)
                          }
                          aria-label="Kurangi stok"
                          className="flex h-8 w-8 items-center justify-center text-[#a69eb3] hover:bg-[#1e1a28] disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span
                          className={`min-w-11 border-x border-[#262033] px-2 text-center font-mono text-xs font-bold tabular-nums ${stockTextColor}`}
                        >
                          {variant.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAdjustStock(product.id, variant.id, 1)
                          }
                          aria-label="Tambah stok"
                          className="flex h-8 w-8 items-center justify-center text-[#a69eb3] hover:bg-[#1e1a28]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
