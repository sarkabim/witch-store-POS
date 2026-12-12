"use client";

import { Plus, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { CartItem, Product, ProductVariant } from "@/types/pos";

type VariantModalProps = {
  product: Product | null;
  cart: CartItem[];
  onClose: () => void;
  onAddVariant: (product: Product, variant: ProductVariant) => void;
};

export function VariantModal({
  product,
  cart,
  onClose,
  onAddVariant,
}: VariantModalProps) {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#050408]/80 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-sm border border-[#2d263b] bg-[#121018] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#221d2d] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#c9883e] uppercase">
              {product.category}
            </p>
            <h2 className="font-display mt-1 text-base font-bold text-[#f2ece1]">
              {product.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#8e869d]">
              Pilih varian ukuran untuk ditambahkan ke buku pesanan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pilihan ukuran"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#2a2436] bg-[#181521] text-[#8e869d] hover:text-[#f2ece1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-[#1f1a29]">
          {product.variants.map((variant) => {
            const qtyInCart =
              cart.find((item) => item.variantId === variant.id)?.quantity ?? 0;
            const remainingStock = variant.stock - qtyInCart;
            const isOutOfStock = remainingStock <= 0;

            return (
              <button
                key={variant.id}
                type="button"
                disabled={isOutOfStock}
                onClick={() => onAddVariant(product, variant)}
                className={`flex w-full items-center justify-between py-3.5 text-left transition ${
                  isOutOfStock
                    ? "cursor-not-allowed opacity-40"
                    : "hover:bg-[#181522] active:bg-[#1e1a2a]"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-[#f2ece1]">
                      {variant.sizeLabel}
                    </span>
                    <span className="font-mono text-[11px] text-[#736b82]">
                      {variant.sku}
                    </span>
                    {qtyInCart > 0 && (
                      <span className="font-mono text-[11px] font-semibold text-[#e59a4c]">
                        • {qtyInCart}× dipilih
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#8e869d]">
                    {variant.stock === 0
                      ? "Stok habis"
                      : remainingStock === 0
                        ? `Maksimal stok (${variant.stock})`
                        : `Tersedia ${remainingStock} unit`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#e59a4c]">
                    {formatRupiah(variant.price)}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-sm border ${
                      isOutOfStock
                        ? "border-[#262033] bg-[#16131d] text-[#554e63]"
                        : "border-[#d96b27] bg-[#d96b27] text-[#0b0a0e]"
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-sm border border-[#2f283e] bg-[#191622] py-2.5 text-xs font-semibold tracking-wider text-[#f2ece1] uppercase hover:border-[#493e60]"
        >
          Selesai Pilih Ukuran
        </button>
      </div>
    </div>
  );
}
