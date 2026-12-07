export type TabView = 'inicio' | 'vender' | 'productos' | 'stock' | 'reporte';

export type ProductCategory =
  | 'Textiles Andinos'
  | 'Indumentaria'
  | 'Alimentos Regionales'
  | 'Cerámica y Artesanías'
  | 'Cuero y Accesorios'
  | 'Otros';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  minStock: number;
  updatedAt: string;
}

export type PaymentMethod = 'Efectivo' | 'Transferencia' | 'Tarjeta';

export interface Sale {
  id: string;
  receiptId?: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  total: number;
  paymentMethod?: PaymentMethod;
  dateKey: string; // YYYY-MM-DD local date
  timeLabel: string; // HH:MM hs
  createdAt: string; // ISO string
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
