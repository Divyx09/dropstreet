export type CurrencyCode = "INR" | "USD";

export type ProductCategory = "Hoodies" | "Tees" | "Outerwear" | "Bottoms" | "Accessories";

export interface SizeInventory {
  size: string;
  stock: number;
  initialStock: number;
}

export interface ProductVariant {
  color: string;
  hex: string;
  imageUrl: string;
  hoverImageUrl: string;
  sizes: SizeInventory[];
}

export interface ProductRecord {
  _id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  dropSlug: string;
  dropStatus: "live" | "upcoming" | "core" | "archive";
  priceInr: number;
  compareAtPriceInr?: number;
  gsm?: string;
  composition: string;
  fit: string;
  careInstructions: string[];
  features: string[];
  tags: string[];
  isFeatured: boolean;
  isUpsell: boolean;
  variants: ProductVariant[];
  totalStock: number;
  initialStock: number;
  soldOut: boolean;
}

export interface LookbookHotspot {
  productSlug: string;
  label: string;
  xPercent: number;
  yPercent: number;
}

export interface LookbookPlate {
  plateNumber: string;
  title: string;
  caption: string;
  imageUrl: string;
  hotspots: LookbookHotspot[];
}

export interface DropRecord {
  _id: string;
  slug: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  startsAt: string;
  endsAt: string;
  isFeatured: boolean;
  isArchive: boolean;
  totalAllocation: number;
  lookbook: LookbookPlate[];
  phase: "live" | "upcoming" | "ended" | "archive";
  productCount: number;
  remainingStock: number;
  initialStock: number;
  waitlistCount: number;
}

export interface CartItemRecord {
  itemId: string;
  productId: string;
  productSlug: string;
  sku: string;
  name: string;
  color: string;
  colorHex: string;
  size: string;
  imageUrl: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
  availableStock: number;
  inStock: boolean;
}

export interface CartSummary {
  sessionId: string;
  items: CartItemRecord[];
  itemCount: number;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  freeShippingThresholdInr: number;
  remainingForFreeShippingInr: number;
  gstIncludedInr: number;
  totalInr: number;
  coupon: {
    code: string;
    description: string;
    discountType: "percent" | "flat";
    value: number;
  } | null;
  couponWarning?: string;
  currencyRates: {
    INR: number;
    USD: number;
  };
  serverTime: string;
}

export type OrderStatus = "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: "COD" | "SANDBOX_DEMO";
  paymentStatus: "pending_cod" | "demo_confirmed";
  customer: {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: Array<{
    productSlug: string;
    sku: string;
    name: string;
    color: string;
    size: string;
    imageUrl: string;
    unitPriceInr: number;
    quantity: number;
    lineTotalInr: number;
  }>;
  couponCode?: string;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  gstIncludedInr: number;
  totalInr: number;
  notes?: string;
  statusHistory: Array<{
    status: OrderStatus;
    note: string;
    timestamp: string;
  }>;
  createdAt: string;
}

export interface WaitlistEntryRecord {
  _id: string;
  email: string;
  phone?: string;
  dropSlug: string;
  preferredSize?: string;
  createdAt: string;
}
