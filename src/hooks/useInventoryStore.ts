import { useState, useEffect, useCallback } from 'react';
import type { PaymentMethod, Product, ProductCategory, Sale } from '../types/inventory';
import { INITIAL_PRODUCTS, createInitialSales } from '../data/initialData';
import { formatTimeLabel, getLocalDateKey } from '../utils/formatters';

const PRODUCTS_STORAGE_KEY = 'stock_regional_humahuaca_products_v1';
const SALES_STORAGE_KEY = 'stock_regional_humahuaca_sales_v1';

function loadProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_PRODUCTS;
  } catch {
    return INITIAL_PRODUCTS;
  }
}

function loadSales(): Sale[] {
  try {
    const raw = localStorage.getItem(SALES_STORAGE_KEY);
    if (!raw) return createInitialSales();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createInitialSales();
  } catch {
    return createInitialSales();
  }
}

export function useInventoryStore() {
  const [products, setProducts] = useState<Product[]>(loadProducts);
  const [sales, setSales] = useState<Sale[]>(loadSales);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(sales));
    } catch {
      // Ignore storage quota errors
    }
  }, [sales]);

  const addProduct = useCallback(
    (input: {
      name: string;
      category: ProductCategory;
      price: number;
      stock: number;
      minStock?: number;
    }): Product => {
      const newProduct: Product = {
        id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: input.name.trim(),
        category: input.category,
        price: Math.max(0, Math.round(input.price)),
        stock: Math.max(0, Math.floor(input.stock)),
        minStock: input.minStock ?? 3,
        updatedAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);
      return newProduct;
    },
    []
  );

  const updateProduct = useCallback(
    (
      id: string,
      updates: Partial<Pick<Product, 'name' | 'category' | 'price' | 'stock' | 'minStock'>>
    ) => {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...updates,
                price:
                  updates.price !== undefined
                    ? Math.max(0, Math.round(updates.price))
                    : item.price,
                stock:
                  updates.stock !== undefined
                    ? Math.max(0, Math.floor(updates.stock))
                    : item.stock,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
    },
    []
  );

  const adjustStock = useCallback((id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStock = Math.max(0, item.stock + delta);
        return {
          ...item,
          stock: nextStock,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const registerSale = useCallback(
    (
      productId: string,
      quantity: number,
      paymentMethod: PaymentMethod = 'Efectivo'
    ): { ok: true; sale: Sale } | { ok: false; error: string } => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'El producto seleccionado no existe.' };
      }
      const cleanQty = Math.floor(quantity);
      if (!Number.isFinite(cleanQty) || cleanQty <= 0) {
        return { ok: false, error: 'La cantidad debe ser al menos 1 unidad.' };
      }
      if (cleanQty > product.stock) {
        return {
          ok: false,
          error: `Stock insuficiente. Solo quedan ${product.stock} unidades disponibles.`,
        };
      }

      const now = new Date();
      const receiptId = `comp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const newSale: Sale = {
        id: `sale-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        receiptId,
        productId: product.id,
        productName: product.name,
        category: product.category,
        quantity: cleanQty,
        unitPrice: product.price,
        total: product.price * cleanQty,
        paymentMethod,
        dateKey: getLocalDateKey(now),
        timeLabel: formatTimeLabel(now),
        createdAt: now.toISOString(),
      };

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                stock: Math.max(0, p.stock - cleanQty),
                updatedAt: now.toISOString(),
              }
            : p
        )
      );

      setSales((prev) => [newSale, ...prev]);

      return { ok: true, sale: newSale };
    },
    [products]
  );

  const registerCartSale = useCallback(
    (
      items: Array<{ productId: string; quantity: number }>,
      paymentMethod: PaymentMethod = 'Efectivo'
    ): { ok: true; sales: Sale[]; grandTotal: number } | { ok: false; error: string } => {
      if (items.length === 0) {
        return { ok: false, error: 'Seleccioná al menos un producto para vender.' };
      }

      const productMap = new Map(products.map((p) => [p.id, p]));
      const validated: Array<{ product: Product; quantity: number }> = [];

      for (const item of items) {
        const product = productMap.get(item.productId);
        if (!product) {
          return { ok: false, error: 'Uno de los productos seleccionados ya no existe.' };
        }
        const cleanQty = Math.floor(item.quantity);
        if (!Number.isFinite(cleanQty) || cleanQty <= 0) {
          return { ok: false, error: `Cantidad inválida para ${product.name}.` };
        }
        if (cleanQty > product.stock) {
          return {
            ok: false,
            error: `Stock insuficiente para ${product.name} (quedan ${product.stock} u.).`,
          };
        }
        validated.push({ product, quantity: cleanQty });
      }

      const now = new Date();
      const nowIso = now.toISOString();
      const dateKey = getLocalDateKey(now);
      const timeLabel = formatTimeLabel(now);
      const receiptId = `comp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const qtyByProductId = new Map(validated.map((v) => [v.product.id, v.quantity]));

      const createdSales: Sale[] = validated.map(({ product, quantity }, idx) => ({
        id: `sale-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        receiptId,
        productId: product.id,
        productName: product.name,
        category: product.category,
        quantity,
        unitPrice: product.price,
        total: product.price * quantity,
        paymentMethod,
        dateKey,
        timeLabel,
        createdAt: nowIso,
      }));

      setProducts((prev) =>
        prev.map((p) => {
          const soldQty = qtyByProductId.get(p.id);
          if (!soldQty) return p;
          return {
            ...p,
            stock: Math.max(0, p.stock - soldQty),
            updatedAt: nowIso,
          };
        })
      );

      setSales((prev) => [...createdSales, ...prev]);

      const grandTotal = createdSales.reduce((sum, s) => sum + s.total, 0);
      return { ok: true, sales: createdSales, grandTotal };
    },
    [products]
  );

  const voidSale = useCallback(
    (saleId: string) => {
      const target = sales.find((s) => s.id === saleId);
      if (!target) return;

      // Restore stock if the product still exists
      setProducts((prev) =>
        prev.map((p) =>
          p.id === target.productId
            ? {
                ...p,
                stock: p.stock + target.quantity,
                updatedAt: new Date().toISOString(),
              }
            : p
        )
      );

      setSales((prev) => prev.filter((s) => s.id !== saleId));
    },
    [sales]
  );

  const voidReceipt = useCallback(
    (receiptKey: string) => {
      const targets = sales.filter((s) => (s.receiptId ?? s.id) === receiptKey);
      if (targets.length === 0) return;

      const qtyToRestore = new Map<string, number>();
      for (const s of targets) {
        qtyToRestore.set(s.productId, (qtyToRestore.get(s.productId) ?? 0) + s.quantity);
      }

      const nowIso = new Date().toISOString();
      setProducts((prev) =>
        prev.map((p) => {
          const restore = qtyToRestore.get(p.id);
          if (!restore) return p;
          return {
            ...p,
            stock: p.stock + restore,
            updatedAt: nowIso,
          };
        })
      );

      const targetIds = new Set(targets.map((t) => t.id));
      setSales((prev) => prev.filter((s) => !targetIds.has(s.id)));
    },
    [sales]
  );

  const resetDemoData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setSales(createInitialSales());
  }, []);

  return {
    products,
    sales,
    addProduct,
    updateProduct,
    adjustStock,
    deleteProduct,
    registerSale,
    registerCartSale,
    voidSale,
    voidReceipt,
    resetDemoData,
  };
}
