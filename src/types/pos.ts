export type MerchCategory = "Gantungan Kunci" | "Stiker" | "Action Figure";

export type CategoryFilter = "Semua" | MerchCategory;

export type PaymentMethod = "Tunai" | "QRIS" | "Transfer";

export type ArtworkMotif =
  | "keychain-chibi"
  | "keychain-maskot"
  | "sticker-diecut"
  | "sticker-pack"
  | "figure-mecha"
  | "figure-chibi";

/**
 * Setiap produk merchandise bisa punya beberapa ukuran (mis. 4cm, 6cm, 16cm).
 * Harga jual, harga modal, dan stok disimpan per varian agar setiap ukuran fleksibel.
 */
export type ProductVariant = {
  id: string;
  sizeLabel: string;
  sku: string;
  price: number;
  costPrice: number;
  stock: number;
};

export type Product = {
  id: string;
  name: string;
  category: MerchCategory;
  shortCode: string;
  artworkMotif: ArtworkMotif;
  variants: ProductVariant[];
};

export type CartItem = {
  productId: string;
  productName: string;
  category: MerchCategory;
  variantId: string;
  sizeLabel: string;
  sku: string;
  unitPrice: number;
  unitCost: number;
  quantity: number;
};

export type TransactionItem = {
  productId: string;
  variantId: string;
  productName: string;
  sizeLabel: string;
  sku: string;
  unitPrice: number;
  unitCost: number;
  quantity: number;
  subtotal: number;
};

export type Transaction = {
  id: string;
  invoiceNumber: string;
  createdAtIso: string;
  paymentMethod: PaymentMethod;
  customerName?: string;
  orderNote?: string;
  items: TransactionItem[];
  totalAmount: number;
  cashReceived?: number;
  changeAmount?: number;
};
