export interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice: number | null;
  category: string;
  supplyType: string;
  imageUrl: string;
  description: string;
  order: number;
  isPaused: boolean;
  isOnDemand: boolean;
}

export interface ShippingRate {
  governorate: string;
  price: number;
  note: string;
  group?: string;
  isShorouk?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface PromoConfig {
  enabled: boolean;
  label: string;
  type: 'fixed' | 'percent';
  value: number;
  minOrderAmount: number;
}

export interface CompletedOrder {
  orderCode: string;
  whatsappUrl: string;
  messageText: string;
  finalTotal: number;
  governorate: string;
}
