import type { Product, ProductCategory, Sale } from '../types/inventory';
import { getLocalDateKey } from '../utils/formatters';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Textiles Andinos',
  'Indumentaria',
  'Alimentos Regionales',
  'Cerámica y Artesanías',
  'Cuero y Accesorios',
  'Otros',
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-poncho-llama',
    name: 'Poncho de lana de llama',
    category: 'Indumentaria',
    price: 45000,
    stock: 5,
    minStock: 3,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-chullo-andino',
    name: 'Chullo tejido andino',
    category: 'Indumentaria',
    price: 8500,
    stock: 14,
    minStock: 4,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-dulce-cayote',
    name: 'Dulce de cayote artesanal (450g)',
    category: 'Alimentos Regionales',
    price: 6200,
    stock: 3,
    minStock: 4,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-aguayo-mano',
    name: 'Aguayo tejido a mano',
    category: 'Textiles Andinos',
    price: 28500,
    stock: 7,
    minStock: 3,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-vasija-barro',
    name: 'Vasija de cerámica quebradeña',
    category: 'Cerámica y Artesanías',
    price: 14800,
    stock: 2,
    minStock: 3,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-cinto-cuero',
    name: 'Cinturón de cuero grabado',
    category: 'Cuero y Accesorios',
    price: 19500,
    stock: 9,
    minStock: 3,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-quinoa-real',
    name: 'Quinoa orgánica de altura (1kg)',
    category: 'Alimentos Regionales',
    price: 5400,
    stock: 0,
    minStock: 5,
    updatedAt: new Date().toISOString(),
  },
];

export function createInitialSales(): Sale[] {
  const todayKey = getLocalDateKey();
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'sale-init-1',
      productId: 'prod-poncho-llama',
      productName: 'Poncho de lana de llama',
      category: 'Indumentaria',
      quantity: 1,
      unitPrice: 45000,
      total: 45000,
      paymentMethod: 'Transferencia',
      dateKey: todayKey,
      timeLabel: '17:06 hs',
      createdAt: nowIso,
    },
    {
      id: 'sale-init-2',
      productId: 'prod-chullo-andino',
      productName: 'Chullo tejido andino',
      category: 'Indumentaria',
      quantity: 2,
      unitPrice: 8500,
      total: 17000,
      paymentMethod: 'Efectivo',
      dateKey: todayKey,
      timeLabel: '10:30 hs',
      createdAt: nowIso,
    },
    {
      id: 'sale-init-3',
      productId: 'prod-dulce-cayote',
      productName: 'Dulce de cayote artesanal (450g)',
      category: 'Alimentos Regionales',
      quantity: 1,
      unitPrice: 6200,
      total: 6200,
      paymentMethod: 'Tarjeta',
      dateKey: todayKey,
      timeLabel: '11:45 hs',
      createdAt: nowIso,
    },
  ];
}
