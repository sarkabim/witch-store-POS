"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  KeyRound,
  LayoutGrid,
  Package,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Swords,
  X,
} from "lucide-react";
import { OrderLedgerPanel } from "@/components/pos/OrderLedgerPanel";
import { ProductArtwork } from "@/components/pos/ProductArtwork";
import { ReceiptModal } from "@/components/pos/ReceiptModal";
import { ReportTab } from "@/components/pos/ReportTab";
import { StockTab } from "@/components/pos/StockTab";
import { VariantModal } from "@/components/pos/VariantModal";
import {
  INITIAL_PRODUCTS,
  INITIAL_TRANSACTIONS,
  MERCH_CATEGORIES,
} from "@/data/mock-products";
import { formatRupiah, getPriceRangeLabel, getTotalStock } from "@/lib/format";
import type {
  CartItem,
  CategoryFilter,
  PaymentMethod,
  Product,
  ProductVariant,
  Transaction,
} from "@/types/pos";

type ActiveTab = "kasir" | "stok" | "laporan";

const STORE_NAME = "NOCTURNE MERCH";

const CATEGORY_ICONS: Record<CategoryFilter, typeof LayoutGrid> = {
  Semua: Sparkles,
  "Gantungan Kunci": KeyRound,
  Stiker: Sticker,
  "Action Figure": Swords,
};

export function PosApp() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);

  const [activeTab, setActiveTab] = useState<ActiveTab>("kasir");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("Semua");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isMobileLedgerOpen, setIsMobileLedgerOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "Semua" || product.category === selectedCategory;
      if (!matchesCategory) return false;

      if (onlyAvailable && getTotalStock(product.variants) === 0) {
        return false;
      }

      if (!query) return true;
      const matchesName = product.name.toLowerCase().includes(query);
      const matchesSku = product.variants.some((v) =>
        v.sku.toLowerCase().includes(query),
      );
      return matchesName || matchesSku;
    });
  }, [products, searchQuery, selectedCategory, onlyAvailable]);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartAmount = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const hasLowStock = products.some((p) =>
    p.variants.some((v) => v.stock <= 5),
  );

  const handleAddVariant = (product: Product, variant: ProductVariant) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        if (existing.quantity >= variant.stock) return prev;
        return prev.map((item) =>
          item.variantId === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      if (variant.stock <= 0) return prev;
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          category: product.category,
          variantId: variant.id,
          sizeLabel: variant.sizeLabel,
          sku: variant.sku,
          unitPrice: variant.price,
          unitCost: variant.costPrice,
          quantity: 1,
        },
      ];
    });
  };

  const handleUpdateCartQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.variantId !== variantId) return item;
          const nextQty = item.quantity + delta;
          return nextQty <= 0 ? null : { ...item, quantity: nextQty };
        })
        .filter((item): item is CartItem => item !== null),
    );
  };

  const handleRemoveCartItem = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
  };

  const handleAdjustStock = (
    productId: string,
    variantId: string,
    delta: number,
  ) => {
    let updatedVariantStock = 0;
    setProducts((prev) =>
      prev.map((product) => {
        if (product.id !== productId) return product;
        return {
          ...product,
          variants: product.variants.map((variant) => {
            if (variant.id !== variantId) return variant;
            updatedVariantStock = Math.max(0, variant.stock + delta);
            return { ...variant, stock: updatedVariantStock };
          }),
        };
      }),
    );

    if (delta < 0) {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.variantId !== variantId) return item;
            const clamped = Math.min(item.quantity, updatedVariantStock);
            return clamped <= 0 ? null : { ...item, quantity: clamped };
          })
          .filter((item): item is CartItem => item !== null),
      );
    }
  };

  const handleCompletePayment = ({
    paymentMethod,
    cashReceived,
    customerName,
    orderNote,
  }: {
    paymentMethod: PaymentMethod;
    cashReceived?: number;
    customerName?: string;
    orderNote?: string;
  }) => {
    if (cart.length === 0) return;

    const totalAmount = cart.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const invoiceNumber = `INV-${String(transactions.length + 1).padStart(3, "0")}`;

    const newTransaction: Transaction = {
      id: `trx-${Date.now()}`,
      invoiceNumber,
      createdAtIso: new Date().toISOString(),
      paymentMethod,
      customerName,
      orderNote,
      items: cart.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        productName: item.productName,
        sizeLabel: item.sizeLabel,
        sku: item.sku,
        unitPrice: item.unitPrice,
        unitCost: item.unitCost,
        quantity: item.quantity,
        subtotal: item.unitPrice * item.quantity,
      })),
      totalAmount,
      cashReceived: paymentMethod === "Tunai" ? cashReceived : undefined,
      changeAmount:
        paymentMethod === "Tunai" && cashReceived !== undefined
          ? cashReceived - totalAmount
          : undefined,
    };

    const qtyByVariantId = new Map<string, number>();
    for (const item of cart) {
      qtyByVariantId.set(item.variantId, item.quantity);
    }

    setProducts((prev) =>
      prev.map((product) => ({
        ...product,
        variants: product.variants.map((variant) => {
          const soldQty = qtyByVariantId.get(variant.id) ?? 0;
          return soldQty > 0
            ? { ...variant, stock: Math.max(0, variant.stock - soldQty) }
            : variant;
        }),
      })),
    );

    setTransactions((prev) => [newTransaction, ...prev]);
    setCart([]);
    setIsMobileLedgerOpen(false);
    setActiveReceipt(newTransaction);
  };

  const getProductCartCount = (productId: string) =>
    cart
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b0a0e] text-[#f2ece1]">
      {/* Area Kerja Split (Katalog Kiri + Buku Pesanan Kanan di Layar Lebar) */}
      <div className="flex flex-1 pb-14">
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header Top Bar */}
          <header className="sticky top-0 z-20 border-b border-[#201b2a] bg-[#0b0a0e]/95 px-4 pt-4 pb-3.5 backdrop-blur sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2.5">
                <h1 className="font-display text-base font-bold tracking-[0.12em] text-[#f2ece1]">
                  {STORE_NAME}
                </h1>
                <span className="text-[11px] tracking-wider text-[#7e758f] uppercase">
                  Kasir Merchandise
                </span>
              </div>
              <span className="border border-[#2c2538] bg-[#14111c] px-2 py-0.5 font-mono text-[10px] tracking-wider text-[#c9883e] uppercase">
                Prototype
              </span>
            </div>

            {activeTab === "kasir" && (
              <div className="mt-3.5 space-y-3">
                {/* Baris Pencarian Datar Sesuai Referensi */}
                <div className="flex items-stretch gap-2">
                  <div className="flex flex-1 items-stretch border border-[#282234] bg-[#13111a]">
                    <div className="relative flex flex-1 items-center">
                      <Search className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-[#6e667e]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari gantungan kunci, stiker, figure, atau SKU..."
                        className="w-full bg-transparent px-2.5 py-2.5 text-xs text-[#f2ece1] placeholder:text-[#635c72] focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          aria-label="Hapus pencarian"
                          className="mr-2 text-[#736b82] hover:text-[#f2ece1]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSearchQuery((prev) => prev.trim())}
                      className="bg-[#d96b27] px-4 text-xs font-bold tracking-wide text-[#0b0a0e] transition hover:bg-[#e77b36]"
                    >
                      Cari
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOnlyAvailable((prev) => !prev)}
                    title={
                      onlyAvailable
                        ? "Tampilkan semua termasuk stok habis"
                        : "Hanya tampilkan produk tersedia"
                    }
                    aria-label="Filter ketersediaan stok"
                    className={`flex w-10 shrink-0 items-center justify-center border transition ${
                      onlyAvailable
                        ? "border-[#c9883e] bg-[#221a16] text-[#e59a4c]"
                        : "border-[#282234] bg-[#13111a] text-[#8e869d] hover:text-[#f2ece1]"
                    }`}
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                  </button>
                </div>

                {/* Tab Kategori Berikon Sejajar (Tanpa Card Pill Berlebihan) */}
                <div className="flex gap-2 overflow-x-auto pb-0.5">
                  {MERCH_CATEGORIES.map((category) => {
                    const Icon = CATEGORY_ICONS[category];
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`flex shrink-0 items-center gap-2 rounded-sm border px-3.5 py-2 text-xs font-medium transition ${
                          active
                            ? "border-[#4b5a7d] bg-[#1e2638] text-[#f2ece1]"
                            : "border-[#231e2d] bg-[#121018] text-[#8e869d] hover:border-[#342c43] hover:text-[#d8d1e2]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{category}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </header>

          {/* Konten Utama */}
          <main
            className={`flex-1 px-4 pt-5 sm:px-6 ${
              activeTab === "kasir" && totalCartItems > 0 ? "pb-24 lg:pb-8" : "pb-8"
            }`}
          >
            {activeTab === "kasir" && (
              <>
                {filteredProducts.length === 0 ? (
                  <div className="border-y border-[#221d2d] py-14 text-center">
                    <p className="font-display text-sm text-[#d8d1e2]">
                      Tidak Ada Produk Ditemukan
                    </p>
                    <p className="mt-1 text-xs text-[#7c748b]">
                      Ubah kata kunci pencarian atau pilih kategori Semua.
                    </p>
                  </div>
                ) : (
                  /* Grid Datar Tanpa Card (Artwork Persegi + Tipografi Bersih) */
                  <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
                    {filteredProducts.map((product) => {
                      const totalStock = getTotalStock(product.variants);
                      const cartCount = getProductCartCount(product.id);
                      const isAllEmpty = totalStock === 0;

                      return (
                        <button
                          key={product.id}
                          type="button"
                          disabled={isAllEmpty}
                          onClick={() => setSelectedProduct(product)}
                          className={`group flex flex-col text-left transition ${
                            isAllEmpty
                              ? "cursor-not-allowed opacity-55"
                              : "cursor-pointer"
                          }`}
                        >
                          <div className="relative aspect-square w-full border border-[#241f2e] transition group-hover:border-[#c9883e]/70">
                            <ProductArtwork
                              motif={product.artworkMotif}
                              isOutOfStock={isAllEmpty}
                            />

                            {cartCount > 0 && (
                              <span className="absolute top-2 right-2 bg-[#d96b27] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0b0a0e]">
                                {cartCount}×
                              </span>
                            )}

                            {isAllEmpty && (
                              <span className="absolute inset-x-0 bottom-0 bg-[#1a1114]/90 py-1 text-center text-[10px] font-semibold tracking-wider text-[#d46f6a] uppercase">
                                Stok Habis
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5">
                            <h2 className="line-clamp-2 text-[13px] font-medium leading-snug text-[#f2ece1] group-hover:text-[#e59a4c]">
                              {product.name}
                            </h2>
                            <p className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-[#e59a4c]">
                              {getPriceRangeLabel(product.variants)}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-[#756d85]">
                              {product.variants
                                .map((v) => v.sizeLabel)
                                .join(" · ")}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {activeTab === "stok" && (
              <StockTab products={products} onAdjustStock={handleAdjustStock} />
            )}

            {activeTab === "laporan" && (
              <ReportTab
                transactions={transactions}
                onSelectTransaction={(tx) => setActiveReceipt(tx)}
              />
            )}
          </main>
        </div>

        {/* Panel Kanan Permanen di Layar Tablet/Desktop (Sesuai Referensi) */}
        <aside className="hidden lg:block lg:w-[360px] xl:w-[390px] lg:shrink-0 lg:border-l lg:border-[#221d2d]">
          <div className="sticky top-0 h-[calc(100dvh-3.5rem)]">
            <OrderLedgerPanel
              cart={cart}
              products={products}
              onUpdateQty={handleUpdateCartQty}
              onRemoveItem={handleRemoveCartItem}
              onCompletePayment={handleCompletePayment}
            />
          </div>
        </aside>
      </div>

      {/* Bilah Ringkasan Order di HP (< lg) */}
      {activeTab === "kasir" && totalCartItems > 0 && (
        <div className="fixed inset-x-0 bottom-14 z-30 border-t border-[#2d2538] bg-[#14111c]/95 px-4 py-2.5 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileLedgerOpen(true)}
            className="flex w-full items-center justify-between"
          >
            <div className="text-left">
              <p className="text-[11px] text-[#8e869d]">
                {totalCartItems} item di pesanan
              </p>
              <p className="font-mono text-sm font-bold tabular-nums text-[#e59a4c]">
                {formatRupiah(totalCartAmount)}
              </p>
            </div>
            <span className="rounded-sm bg-[#d96b27] px-4 py-2 text-xs font-bold tracking-wider text-[#0b0a0e] uppercase">
              Lihat Order
            </span>
          </button>
        </div>
      )}

      {/* Dock Bawah Gelap Minimalis (Sesuai Referensi) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid h-14 grid-cols-3 border-t border-[#221d2d] bg-[#070609]">
        <button
          type="button"
          onClick={() => setActiveTab("kasir")}
          className={`flex items-center justify-center gap-2 text-xs font-medium transition ${
            activeTab === "kasir"
              ? "text-[#e59a4c]"
              : "text-[#716981] hover:text-[#d8d1e2]"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Kasir</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("stok")}
          className={`flex items-center justify-center gap-2 border-x border-[#16131d] text-xs font-medium transition ${
            activeTab === "stok"
              ? "text-[#e59a4c]"
              : "text-[#716981] hover:text-[#d8d1e2]"
          }`}
        >
          <div className="relative">
            <Package className="h-4 w-4" />
            {hasLowStock && (
              <span className="absolute -top-0.5 -right-1 h-1.5 w-1.5 rounded-full bg-[#d96b27]" />
            )}
          </div>
          <span>Stok</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("laporan")}
          className={`flex items-center justify-center gap-2 text-xs font-medium transition ${
            activeTab === "laporan"
              ? "text-[#e59a4c]"
              : "text-[#716981] hover:text-[#d8d1e2]"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>Laporan</span>
        </button>
      </nav>

      {/* Drawer Order Ledger untuk Layar HP */}
      {isMobileLedgerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#050408]/80 backdrop-blur-[2px] lg:hidden"
          onClick={() => setIsMobileLedgerOpen(false)}
        >
          <div
            className="h-full w-full max-w-md border-l border-[#262033]"
            onClick={(e) => e.stopPropagation()}
          >
            <OrderLedgerPanel
              cart={cart}
              products={products}
              onUpdateQty={handleUpdateCartQty}
              onRemoveItem={handleRemoveCartItem}
              onCompletePayment={handleCompletePayment}
              onCloseMobile={() => setIsMobileLedgerOpen(false)}
            />
          </div>
        </div>
      )}

      <VariantModal
        product={selectedProduct}
        cart={cart}
        onClose={() => setSelectedProduct(null)}
        onAddVariant={handleAddVariant}
      />

      <ReceiptModal
        transaction={activeReceipt}
        storeName={STORE_NAME}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
}
