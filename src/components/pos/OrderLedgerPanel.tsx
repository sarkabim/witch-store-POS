"use client";

import { useState } from "react";
import { Pencil, Tag, Trash2, User, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { CartItem, PaymentMethod, Product } from "@/types/pos";

type OrderLedgerPanelProps = {
  cart: CartItem[];
  products: Product[];
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemoveItem: (variantId: string) => void;
  onCompletePayment: (payload: {
    paymentMethod: PaymentMethod;
    cashReceived?: number;
    customerName?: string;
    orderNote?: string;
  }) => void;
  onCloseMobile?: () => void;
};

const PAYMENT_METHODS: PaymentMethod[] = ["Tunai", "QRIS", "Transfer"];

export function OrderLedgerPanel({
  cart,
  products,
  onUpdateQty,
  onRemoveItem,
  onCompletePayment,
  onCloseMobile,
}: OrderLedgerPanelProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Tunai");
  const [cashInput, setCashInput] = useState("");
  const [customerName, setCustomerName] = useState("Pembeli Walk-In");
  const [isEditingCustomer, setIsEditingCustomer] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [isEditingNote, setIsEditingNote] = useState(false);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const parsedCash = Number(cashInput.replace(/[^0-9]/g, "")) || 0;
  const effectiveCash = cashInput === "" ? totalAmount : parsedCash;
  const changeAmount = effectiveCash - totalAmount;
  const isCashValid =
    paymentMethod !== "Tunai" ||
    (totalAmount > 0 && effectiveCash >= totalAmount);

  const quickCashOptions = Array.from(
    new Set([
      totalAmount,
      ...[20000, 50000, 100000, 200000, 500000].filter(
        (nominal) => nominal >= totalAmount,
      ),
    ]),
  ).slice(0, 4);

  const getVariantStock = (productId: string, variantId: string): number => {
    const prod = products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    return variant?.stock ?? 0;
  };

  const handleSubmit = () => {
    if (!isCashValid || cart.length === 0) return;
    const cleanCustomer = customerName.trim();
    const cleanNote = orderNote.trim();

    onCompletePayment({
      paymentMethod,
      cashReceived: paymentMethod === "Tunai" ? effectiveCash : undefined,
      customerName:
        cleanCustomer && cleanCustomer !== "Pembeli Walk-In"
          ? cleanCustomer
          : undefined,
      orderNote: cleanNote || undefined,
    });

    setCashInput("");
    setPaymentMethod("Tunai");
    setCustomerName("Pembeli Walk-In");
    setOrderNote("");
    setIsEditingCustomer(false);
    setIsEditingNote(false);
  };

  return (
    <div className="flex h-full flex-col bg-[#110f17] text-[#f2ece1]">
      {/* Baris Pelanggan di Atas Panel (Referensi Split POS) */}
      <div className="border-b border-[#221d2d] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-3 bg-[#171420] px-3 py-2 border border-[#262033] rounded-sm">
            <User className="h-4 w-4 shrink-0 text-[#8e869d]" />
            {isEditingCustomer ? (
              <input
                type="text"
                autoFocus
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                onBlur={() => {
                  if (!customerName.trim()) setCustomerName("Pembeli Walk-In");
                  setIsEditingCustomer(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setIsEditingCustomer(false);
                }}
                placeholder="Nama pembeli..."
                className="w-full bg-transparent text-xs font-medium text-[#f2ece1] focus:outline-none"
              />
            ) : (
              <span className="truncate text-xs font-medium text-[#f2ece1]">
                {customerName}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsEditingCustomer((prev) => !prev)}
            aria-label="Ubah nama pelanggan"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#2f3548] bg-[#1b2030] text-[#9eb2d8] transition hover:border-[#4b5a7d]"
          >
            <Pencil className="h-4 w-4" />
          </button>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup panel pesanan"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#2b2538] bg-[#181520] text-[#8e869d] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Daftar Pesanan Gaya Buku Kas (Ledger Rows Tanpa Card) */}
      <div className="flex-1 overflow-y-auto px-5 py-2">
        {cart.length === 0 ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center text-center">
            <p className="font-display text-sm tracking-wide text-[#a69eb3]">
              Daftar Pesanan Kosong
            </p>
            <p className="mt-1.5 max-w-[22ch] text-xs text-[#665f75]">
              Pilih produk di katalog dan tentukan ukurannya untuk memulai transaksi.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#1e1a28]">
            {cart.map((item) => {
              const maxStock = getVariantStock(item.productId, item.variantId);
              return (
                <div key={item.variantId} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium leading-snug text-[#f2ece1]">
                        {item.productName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8e869d]">
                        Ukuran {item.sizeLabel} •{" "}
                        <span className="font-mono">
                          {formatRupiah(item.unitPrice)}
                        </span>
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[13px] font-semibold tabular-nums text-[#f2ece1]">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <div className="flex items-center border border-[#262033] bg-[#16131e]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.variantId, -1)}
                        aria-label="Kurangi jumlah"
                        className="px-2.5 py-0.5 font-mono text-[#c4bcd1] hover:bg-[#221d2d]"
                      >
                        −
                      </button>
                      <span className="min-w-7 border-x border-[#262033] px-2 py-0.5 text-center font-mono font-semibold text-[#f2ece1]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= maxStock}
                        onClick={() => onUpdateQty(item.variantId, 1)}
                        aria-label="Tambah jumlah"
                        className="px-2.5 py-0.5 font-mono text-[#c4bcd1] hover:bg-[#221d2d] disabled:opacity-35"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.variantId)}
                      className="flex items-center gap-1 text-[#7d748d] transition hover:text-[#d46f6a]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Ringkasan Hitungan, Metode Bayar, & Tombol Cetak Struk */}
      <div className="border-t border-[#262033] bg-[#0e0c13] px-5 pt-4 pb-5">
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between text-[#9a92a6]">
            <span>Subtotal ({totalItems} item)</span>
            <span className="font-mono tabular-nums text-[#d8d1e2]">
              {formatRupiah(totalAmount)}
            </span>
          </div>

          {/* Metode Bayar Segmented Flat */}
          <div className="pt-1">
            <div className="grid grid-cols-3 border border-[#262033] bg-[#14121b]">
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`border-r border-[#262033] py-2 text-[11px] font-semibold tracking-wide transition last:border-r-0 ${
                      active
                        ? "bg-[#221d2d] text-[#e59a4c]"
                        : "text-[#847c93] hover:text-[#d8d1e2]"
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input Tunai & Kembalian */}
          {paymentMethod === "Tunai" && cart.length > 0 && (
            <div className="space-y-2 border-t border-[#1e1a28] pt-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#8e869d]">Tunai</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={cashInput}
                  onChange={(e) =>
                    setCashInput(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  placeholder={String(totalAmount)}
                  className="w-32 rounded-sm border border-[#2c2539] bg-[#16131e] px-2.5 py-1 text-right font-mono text-xs font-semibold text-[#f2ece1] placeholder:text-[#5c556a] focus:border-[#d96b27] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-1.5">
                {quickCashOptions.map((nominal) => (
                  <button
                    key={nominal}
                    type="button"
                    onClick={() =>
                      setCashInput(
                        nominal === totalAmount ? "" : String(nominal),
                      )
                    }
                    className="rounded-sm border border-[#282235] bg-[#15121c] px-2 py-0.5 font-mono text-[10px] text-[#a9a1b8] hover:border-[#c9883e]/60 hover:text-[#f2ece1]"
                  >
                    {nominal === totalAmount ? "Pas" : formatRupiah(nominal)}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#8e869d]">Kembalian</span>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    changeAmount < 0 ? "text-[#d46f6a]" : "text-[#6bb897]"
                  }`}
                >
                  {changeAmount < 0
                    ? `Kurang ${formatRupiah(Math.abs(changeAmount))}`
                    : formatRupiah(changeAmount)}
                </span>
              </div>
            </div>
          )}

          {paymentMethod !== "Tunai" && cart.length > 0 && (
            <p className="border-t border-[#1e1a28] pt-2 text-[11px] text-[#8e869d]">
              Pastikan dana {paymentMethod} sebesar{" "}
              <span className="font-mono font-semibold text-[#e59a4c]">
                {formatRupiah(totalAmount)}
              </span>{" "}
              sudah masuk sebelum konfirmasi.
            </p>
          )}

          <div className="flex items-center justify-between border-t border-[#262033] pt-2.5 text-sm">
            <span className="font-semibold text-[#f2ece1]">Total</span>
            <span className="font-mono text-lg font-bold tabular-nums text-[#e59a4c]">
              {formatRupiah(totalAmount)}
            </span>
          </div>
        </div>

        {/* Slot Catatan / Voucher Bergaris Putus-putus (Sesuai Referensi) */}
        <div className="mt-3.5">
          {isEditingNote ? (
            <input
              type="text"
              autoFocus
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              onBlur={() => setIsEditingNote(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setIsEditingNote(false);
              }}
              placeholder="Catatan order / promo..."
              className="w-full rounded-sm border border-dashed border-[#c9883e]/60 bg-[#15121c] px-3 py-2.5 text-center text-xs text-[#f2ece1] placeholder:text-[#665f75] focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingNote(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-dashed border-[#342d42] bg-[#120f19] px-3 py-2.5 text-xs text-[#8e869d] transition hover:border-[#534869] hover:text-[#d8d1e2]"
            >
              <Tag className="h-3.5 w-3.5" />
              <span>
                {orderNote ? `Catatan: ${orderNote}` : "Tambah Catatan / Kode Promo"}
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={!isCashValid || cart.length === 0}
          onClick={handleSubmit}
          className="mt-3 w-full rounded-sm bg-[#d96b27] py-3.5 text-xs font-bold tracking-wider text-[#0b0a0e] uppercase transition hover:bg-[#e77b36] disabled:cursor-not-allowed disabled:bg-[#241f2e] disabled:text-[#5d566b]"
        >
          Selesaikan & Cetak Struk
        </button>
      </div>
    </div>
  );
}
