import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/initialData';
import type { PaymentMethod, Product, Sale, TabView } from '../types/inventory';
import { formatARS } from '../utils/formatters';

interface RegisterSaleViewProps {
  products: Product[];
  onRegisterCartSale: (
    items: Array<{ productId: string; quantity: number }>,
    paymentMethod?: PaymentMethod
  ) => { ok: true; sales: Sale[]; grandTotal: number } | { ok: false; error: string };
  onNavigate: (tab: TabView) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

const PAYMENT_METHODS: Array<{
  id: PaymentMethod;
  label: string;
  icon: typeof Banknote;
}> = [
  { id: 'Efectivo', label: 'Efectivo', icon: Banknote },
  { id: 'Transferencia', label: 'Transferencia', icon: Smartphone },
  { id: 'Tarjeta', label: 'Tarjeta', icon: CreditCard },
];

type VentasSubScreen = 'productos' | 'seleccionados';

export function RegisterSaleView({
  products,
  onRegisterCartSale,
  onNavigate,
  onNotify,
}: RegisterSaleViewProps) {
  const [subScreen, setSubScreen] = useState<VentasSubScreen>('productos');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (query && !product.name.toLowerCase().includes(query)) return false;
      if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
      return true;
    });
  }, [products, searchQuery, categoryFilter]);

  const selectedItems = useMemo(() => {
    const list: Array<{ product: Product; quantity: number; subtotal: number }> = [];
    for (const product of products) {
      const rawQty = cartQuantities[product.id] ?? 0;
      const clampedQty = Math.min(rawQty, product.stock);
      if (clampedQty > 0) {
        list.push({
          product,
          quantity: clampedQty,
          subtotal: product.price * clampedQty,
        });
      }
    }
    return list;
  }, [products, cartQuantities]);

  const totalUnitsSelected = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.quantity, 0),
    [selectedItems]
  );

  const totalToPay = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.subtotal, 0),
    [selectedItems]
  );

  const previewSummaryText = useMemo(() => {
    if (selectedItems.length === 0) return 'Tocá Agregar para sumar productos';
    return selectedItems
      .slice(0, 2)
      .map((i) => `${i.quantity}× ${i.product.name}`)
      .join(', ')
      .concat(selectedItems.length > 2 ? ` +${selectedItems.length - 2} más` : '');
  }, [selectedItems]);

  const setProductQty = (product: Product, nextQty: number) => {
    setCartQuantities((prev) => {
      const clamped = Math.max(0, Math.min(Math.floor(nextQty), product.stock));
      if (clamped === 0) {
        const next = { ...prev };
        delete next[product.id];
        return next;
      }
      return { ...prev, [product.id]: clamped };
    });
  };

  const clearCart = () => {
    setCartQuantities({});
  };

  const handleConfirmSale = () => {
    if (selectedItems.length === 0) return;

    const payload = selectedItems.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
    }));

    const result = onRegisterCartSale(payload, paymentMethod);
    if (result.ok === false) {
      onNotify('error', 'No se pudo completar la venta', result.error);
      return;
    }

    const usedMethod = paymentMethod;
    setCartQuantities({});
    setPaymentMethod('Efectivo');
    setSubScreen('productos');
    onNotify(
      'success',
      'Venta confirmada',
      `${totalUnitsSelected} ${totalUnitsSelected === 1 ? 'unidad' : 'unidades'} · ${usedMethod} · Total ${formatARS(result.grandTotal)}`
    );
  };

  return (
    <div className="w-full">
      {/* Two-Screen Switcher (< xl) */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-[#FFFDF9] p-1 shadow-xs border border-[#EADBC8] sm:rounded-2xl sm:p-1.5 xl:hidden">
        <button
          type="button"
          onClick={() => setSubScreen('productos')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subScreen === 'productos'
              ? 'bg-[#D47214] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span>Productos ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubScreen('seleccionados')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subScreen === 'seleccionados'
              ? 'bg-[#1F4E78] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <ShoppingCart className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span className="tabular-nums">
            Seleccionados ({totalUnitsSelected})
          </span>
        </button>
      </div>

      {/* Two Screens: Side-by-side on xl+, Switched screens on < xl */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
        {/* SCREEN 1: All Products + Search + Live Pre-calculation Footer */}
        <section
          aria-label="Todos los productos"
          className={`xl:col-span-7 flex flex-col gap-3 ${
            subScreen === 'productos' ? 'flex' : 'hidden xl:flex'
          } ${totalUnitsSelected > 0 ? 'pb-[124px] lg:pb-[132px] xl:pb-0' : ''}`}
        >
          <div className="rounded-2xl bg-[#FFFDF9] p-3.5 shadow-sm border border-[#EADBC8] sm:rounded-3xl sm:p-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-extrabold text-[#2A1E17] sm:text-base">
                Todos los Productos
              </h3>
              <span className="text-[11px] font-medium text-[#7C6756] tabular-nums sm:text-xs">
                {filteredProducts.length} visibles
              </span>
            </div>

            {/* Search & Category Filter */}
            <div className="mb-3 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#957A63]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar producto..."
                  aria-label="Buscar producto"
                  className="min-h-[42px] w-full rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] py-1.5 pr-3 pl-9 text-xs text-[#2A1E17] placeholder:text-[#957A63] focus:border-[#D47214] focus:bg-[#FFFDF9] focus:outline-none sm:text-sm"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filtrar productos por categoría"
                className="min-h-[42px] w-full rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] px-2.5 text-xs font-medium text-[#2A1E17] focus:border-[#D47214] focus:outline-none sm:w-44 sm:text-sm"
              >
                <option value="all">Todas las categorías</option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {products.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-[#2A1E17]">
                  No hay productos cargados todavía
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('productos')}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-[#1F4E78] px-4 text-xs font-bold text-white hover:bg-[#173d5e]"
                >
                  Ir a Gestionar Productos
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-8 text-center">
                <Package className="mx-auto h-7 w-7 text-[#C6B099]" aria-hidden="true" />
                <p className="mt-1.5 text-sm font-semibold text-[#2A1E17]">
                  Sin coincidencias
                </p>
                <p className="mt-0.5 text-xs text-[#7C6756]">
                  Probá con otro nombre o limpiá el filtro.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#F4E9D8]">
                {filteredProducts.map((product) => {
                  const selectedQty = Math.min(
                    cartQuantities[product.id] ?? 0,
                    product.stock
                  );
                  const isOut = product.stock === 0;

                  return (
                    <li
                      key={product.id}
                      className="flex items-center justify-between gap-2.5 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#2A1E17] truncate sm:text-sm">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#7C6756] tabular-nums sm:text-xs">
                          <strong className="font-bold text-[#2A1E17]">
                            {formatARS(product.price)}
                          </strong>{' '}
                          ·{' '}
                          <span
                            className={
                              isOut
                                ? 'font-bold text-[#B83227]'
                                : product.stock <= product.minStock
                                ? 'font-semibold text-[#B85D11]'
                                : 'text-[#6E5644]'
                            }
                          >
                            {isOut ? 'Sin stock' : `${product.stock} disp.`}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center shrink-0">
                        {isOut ? (
                          <span className="inline-flex h-9 items-center rounded-xl bg-[#FDECEB] px-3 text-[11px] font-bold text-[#B83227]">
                            Agotado
                          </span>
                        ) : selectedQty === 0 ? (
                          <button
                            type="button"
                            onClick={() => setProductQty(product, 1)}
                            className="inline-flex h-10 items-center gap-1 rounded-xl bg-[#D47214] px-3.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#bc620e] active:scale-95"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Agregar</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Quitar 1 ${product.name}`}
                              onClick={() => setProductQty(product, selectedQty - 1)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] text-[#2A1E17] hover:bg-[#F4E9D8] active:scale-95"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-[26px] text-center font-display text-sm font-extrabold text-[#D47214] tabular-nums">
                              {selectedQty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Sumar 1 ${product.name}`}
                              disabled={selectedQty >= product.stock}
                              onClick={() => setProductQty(product, selectedQty + 1)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] text-[#2A1E17] hover:bg-[#F4E9D8] active:scale-95 disabled:opacity-40"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Anchored Live Pre-calculation & Payment Bar (appears when at least 1 product is selected) */}
          {totalUnitsSelected > 0 && (
            <div
              aria-live="polite"
              className="fixed inset-x-2 bottom-[60px] z-20 rounded-2xl border border-[#173d5e] bg-[#1F4E78] px-3 py-2.5 text-white shadow-xl sm:inset-x-4 lg:bottom-4 lg:left-auto lg:right-6 lg:w-[min(660px,calc(66.666%-2rem))] xl:sticky xl:bottom-3 xl:inset-x-auto xl:w-full sm:px-4"
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-white/80 uppercase sm:text-[11px]">
                    <span>Cálculo previo</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{totalUnitsSelected} u.</span>
                  </div>
                  <p className="truncate text-xs text-white/95 sm:text-sm">
                    {previewSummaryText}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-display text-base font-extrabold text-[#B8E8CA] tabular-nums sm:text-lg">
                    {formatARS(totalToPay)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSubScreen('seleccionados')}
                    className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#D47214] px-3 text-xs font-bold text-white transition-all hover:bg-[#bc620e] active:scale-95 xl:hidden"
                  >
                    <span>Cobrar</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="mt-2 flex items-center gap-1.5 border-t border-white/15 pt-2">
                <span className="text-[10px] font-bold tracking-wide text-white/75 uppercase shrink-0 sm:text-[11px]">
                  Pago:
                </span>
                <div
                  role="group"
                  aria-label="Forma de pago"
                  className="grid flex-1 grid-cols-3 gap-1"
                >
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    const isSelected = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        aria-pressed={isSelected}
                        className={`inline-flex min-h-[32px] items-center justify-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-bold transition-colors sm:text-xs ${
                          isSelected
                            ? 'bg-[#D47214] text-white shadow-xs'
                            : 'bg-white/12 text-white/85 hover:bg-white/20'
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        <span className="truncate">{method.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SCREEN 2: Selected Products + Amount to Pay */}
        <section
          aria-label="Productos seleccionados e importe a pagar"
          className={`xl:col-span-5 rounded-2xl bg-[#FFFDF9] p-3.5 shadow-sm border border-[#EADBC8] sm:rounded-3xl sm:p-5 ${
            subScreen === 'seleccionados' ? 'block' : 'hidden xl:block'
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-extrabold text-[#2A1E17] sm:text-base">
                Productos Seleccionados
              </h3>
              <p className="text-[11px] text-[#7C6756] tabular-nums sm:text-xs">
                {totalUnitsSelected}{' '}
                {totalUnitsSelected === 1 ? 'unidad seleccionada' : 'unidades seleccionadas'}
              </p>
            </div>

            {selectedItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-[#7C6756] hover:text-[#B83227]"
              >
                Vaciar
              </button>
            )}
          </div>

          {selectedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DFCBB3] bg-[#FBF6EE] px-4 py-8 text-center">
              <ShoppingCart
                className="mx-auto h-7 w-7 text-[#C6B099]"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-semibold text-[#2A1E17]">
                No hay productos seleccionados
              </p>
              <p className="mt-1 text-xs text-[#7C6756]">
                Agregá artículos desde Productos para calcular el importe a pagar.
              </p>
              <button
                type="button"
                onClick={() => setSubScreen('productos')}
                className="mt-3.5 inline-flex min-h-[40px] items-center rounded-xl bg-[#D47214] px-4 text-xs font-bold text-white hover:bg-[#bc620e] xl:hidden"
              >
                Buscar productos
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <ul className="divide-y divide-[#F4E9D8]">
                {selectedItems.map(({ product, quantity, subtotal }) => (
                  <li key={product.id} className="py-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#2A1E17] break-words sm:text-sm">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#7C6756] tabular-nums sm:text-xs">
                          {formatARS(product.price)} c/u · Disp: {product.stock}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setProductQty(product, 0)}
                        aria-label={`Quitar ${product.name} de la venta`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#957A63] hover:bg-[#FDECEB] hover:text-[#B83227]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Disminuir cantidad de ${product.name}`}
                          onClick={() => setProductQty(product, quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] text-[#2A1E17] hover:bg-[#F4E9D8]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[26px] text-center font-display text-xs font-bold text-[#2A1E17] tabular-nums sm:text-sm">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar cantidad de ${product.name}`}
                          disabled={quantity >= product.stock}
                          onClick={() => setProductQty(product, quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] text-[#2A1E17] hover:bg-[#F4E9D8] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="font-display text-xs font-extrabold text-[#2A1E17] tabular-nums sm:text-sm">
                        {formatARS(subtotal)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Forma de Pago & Importe a Pagar Summary Box */}
              <div className="rounded-xl border border-[#EADBC8] bg-[#FBF6EE] p-3.5 sm:rounded-2xl sm:p-4">
                <div className="mb-2.5">
                  <p className="mb-1.5 text-[11px] font-bold tracking-wide text-[#6E5644] uppercase">
                    Forma de pago
                  </p>
                  <div
                    role="group"
                    aria-label="Seleccionar forma de pago"
                    className="grid grid-cols-3 gap-1.5"
                  >
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      const isSelected = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          aria-pressed={isSelected}
                          className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-colors sm:text-xs ${
                            isSelected
                              ? 'border-[#1F4E78] bg-[#1F4E78] text-white shadow-xs'
                              : 'border-[#E5D3BE] bg-[#FFFDF9] text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{method.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#6E5644]">
                  <span>Artículos ({selectedItems.length})</span>
                  <span className="font-semibold tabular-nums">
                    {totalUnitsSelected}{' '}
                    {totalUnitsSelected === 1 ? 'unidad' : 'unidades'}
                  </span>
                </div>
                <div className="my-2 h-px bg-[#EADBC8]" />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-extrabold tracking-wide text-[#2A1E17] uppercase sm:text-sm">
                    Importe a Pagar
                  </span>
                  <span className="font-display text-xl font-extrabold text-[#2A7B4C] tabular-nums sm:text-2xl">
                    {formatARS(totalToPay)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirmSale}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D47214] px-4 py-2.5 font-display text-sm font-extrabold tracking-wide text-white uppercase shadow-sm transition-all duration-150 hover:bg-[#bc620e] active:scale-[0.98] sm:min-h-[50px] sm:rounded-2xl sm:text-base"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Confirmar Venta</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
