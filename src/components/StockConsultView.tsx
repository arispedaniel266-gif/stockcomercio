import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ClipboardList,
  Minus,
  Package,
  PackageX,
  Plus,
  Search,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/initialData';
import type { Product } from '../types/inventory';
import { formatARS } from '../utils/formatters';

interface StockConsultViewProps {
  products: Product[];
  onAdjustStock: (id: string, delta: number) => void;
  onUpdateProduct: (id: string, updates: { stock: number }) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

type StockSubTab = 'general' | 'todos';
type StockStatusFilter = 'all' | 'low' | 'out';

export function StockConsultView({
  products,
  onAdjustStock,
  onUpdateProduct,
  onNotify,
}: StockConsultViewProps) {
  const [subTab, setSubTab] = useState<StockSubTab>('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StockStatusFilter>('all');
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [customStockValue, setCustomStockValue] = useState<string>('');

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length,
    [products]
  );
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.stock === 0).length,
    [products]
  );
  const totalUnits = useMemo(
    () => products.reduce((sum, p) => sum + p.stock, 0),
    [products]
  );
  const totalValuation = useMemo(
    () => products.reduce((sum, p) => sum + p.stock * p.price, 0),
    [products]
  );

  const productsToRestock = useMemo(() => {
    return products
      .filter((p) => p.stock <= p.minStock)
      .sort((a, b) => a.stock - b.stock);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (query && !product.name.toLowerCase().includes(query)) return false;
      if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
      if (statusFilter === 'low' && !(product.stock > 0 && product.stock <= product.minStock)) {
        return false;
      }
      if (statusFilter === 'out' && product.stock !== 0) return false;
      return true;
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  const handleSaveCustomStock = (product: Product) => {
    const parsed = Number(customStockValue);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    const nextStock = Math.floor(parsed);
    onUpdateProduct(product.id, { stock: nextStock });
    setEditingStockId(null);
    onNotify('success', 'Stock actualizado', `${product.name}: ${nextStock} unidades`);
  };

  const handleGoToProductControl = (productName: string) => {
    setSearchQuery(productName);
    setCategoryFilter('all');
    setStatusFilter('all');
    setSubTab('todos');
  };

  return (
    <div className="w-full">
      {/* Two Sub-Tabs: Vista General vs Todos los Productos */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-[#FFFDF9] p-1 shadow-xs border border-[#EADBC8] max-w-xl mx-auto sm:mb-4 sm:rounded-2xl sm:p-1.5 lg:mx-0">
        <button
          type="button"
          onClick={() => setSubTab('general')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subTab === 'general'
              ? 'bg-[#2A7B4C] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <ClipboardList className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span>Vista General</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('todos')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subTab === 'todos'
              ? 'bg-[#1F4E78] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <Package className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span className="tabular-nums">Todos ({products.length})</span>
        </button>
      </div>

      {/* TAB 1: Vista General */}
      {subTab === 'general' && (
        <div className="space-y-3 sm:space-y-4">
          <section aria-label="Valores generales del stock">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              <div className="rounded-xl bg-[#FFFDF9] p-3 shadow-xs border border-[#EADBC8] sm:rounded-2xl sm:p-3.5">
                <p className="text-[10px] font-medium text-[#7C6756] sm:text-xs">
                  Artículos
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-[#2A1E17] tabular-nums sm:text-xl">
                  {products.length}
                </p>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] p-3 shadow-xs border border-[#EADBC8] sm:rounded-2xl sm:p-3.5">
                <p className="text-[10px] font-medium text-[#7C6756] sm:text-xs">
                  Unidades totales
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-[#2A7B4C] tabular-nums sm:text-xl">
                  {totalUnits}
                </p>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] p-3 shadow-xs border border-[#EADBC8] sm:rounded-2xl sm:p-3.5">
                <p className="text-[10px] font-medium text-[#7C6756] sm:text-xs">
                  A reponer
                </p>
                <p
                  className={`mt-0.5 font-display text-lg font-extrabold tabular-nums sm:text-xl ${
                    productsToRestock.length > 0 ? 'text-[#B83227]' : 'text-[#2A7B4C]'
                  }`}
                >
                  {productsToRestock.length}
                </p>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] p-3 shadow-xs border border-[#EADBC8] sm:rounded-2xl sm:p-3.5">
                <p className="text-[10px] font-medium text-[#7C6756] sm:text-xs">
                  Valorización
                </p>
                <p className="mt-0.5 font-display text-base font-extrabold text-[#2A1E17] tabular-nums truncate sm:text-xl">
                  {formatARS(totalValuation)}
                </p>
              </div>
            </div>
          </section>

          <section
            aria-label="Productos que hace falta reponer"
            className="rounded-2xl bg-[#FFFDF9] p-3.5 shadow-sm border border-[#EADBC8] sm:rounded-3xl sm:p-5"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[#D47214]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-sm font-extrabold text-[#2A1E17] sm:text-base">
                  Productos para Reponer
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                  setSubTab('todos');
                }}
                className="text-xs font-bold text-[#2A7B4C] hover:underline whitespace-nowrap"
              >
                Ver todos
              </button>
            </div>

            {productsToRestock.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm font-semibold text-[#2A7B4C]">
                  No hay productos faltantes
                </p>
                <p className="mt-0.5 text-xs text-[#7C6756]">
                  Todo el inventario está por encima del stock mínimo configurado.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#F4E9D8]">
                {productsToRestock.map((product) => {
                  const isOut = product.stock === 0;
                  return (
                    <li
                      key={product.id}
                      className="flex items-center justify-between gap-2.5 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {isOut ? (
                            <PackageX
                              className="h-3.5 w-3.5 shrink-0 text-[#B83227]"
                              aria-label="Sin stock"
                            />
                          ) : (
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0 text-[#B85D11]"
                              aria-label="Stock bajo"
                            />
                          )}
                          <p className="text-xs font-bold text-[#2A1E17] truncate sm:text-sm">
                            {product.name}
                          </p>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#7C6756] tabular-nums truncate sm:text-xs">
                          <span
                            className={`font-bold ${
                              isOut ? 'text-[#B83227]' : 'text-[#B85D11]'
                            }`}
                          >
                            {isOut ? 'Sin stock' : `Quedan ${product.stock} u.`}
                          </span>{' '}
                          · Mínimo: {product.minStock} u.
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onAdjustStock(product.id, 5);
                            onNotify(
                              'success',
                              'Reposición rápida (+5)',
                              `${product.name}: ahora ${product.stock + 5} unidades`
                            );
                          }}
                          className="h-9 rounded-xl bg-[#2A7B4C] px-3 text-[11px] font-bold text-white transition-colors hover:bg-[#21633D] active:scale-95 whitespace-nowrap sm:text-xs"
                        >
                          +5 u.
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGoToProductControl(product.name)}
                          className="h-9 rounded-xl border border-[#E5D3BE] bg-[#FFFDF9] px-3 text-[11px] font-semibold text-[#2A1E17] hover:bg-[#FBF6EE] whitespace-nowrap sm:text-xs"
                        >
                          Ajustar
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Todos los Productos */}
      {subTab === 'todos' && (
        <div>
          <div className="mb-3 rounded-2xl bg-[#FFFDF9] p-3 shadow-sm border border-[#EADBC8] sm:mb-4 sm:rounded-3xl sm:p-4">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
                    aria-label="Buscar producto por nombre"
                    className="min-h-[42px] w-full rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] py-1.5 pr-3 pl-9 text-xs text-[#2A1E17] placeholder:text-[#957A63] focus:border-[#1F4E78] focus:bg-[#FFFDF9] focus:outline-none sm:text-sm"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filtrar por categoría"
                  className="min-h-[42px] w-full rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] px-2.5 text-xs font-medium text-[#2A1E17] focus:border-[#1F4E78] focus:outline-none sm:w-48 sm:text-sm"
                >
                  <option value="all">Todas las categorías</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl bg-[#F4E9D8] p-1 sm:inline-flex sm:flex-none">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={`min-h-[36px] rounded-lg px-2 text-[11px] font-semibold transition-colors sm:text-xs whitespace-nowrap ${
                      statusFilter === 'all'
                        ? 'bg-[#FFFDF9] text-[#2A1E17] shadow-xs'
                        : 'text-[#7C6756] hover:text-[#2A1E17]'
                    }`}
                  >
                    Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('low')}
                    className={`min-h-[36px] rounded-lg px-2 text-[11px] font-semibold transition-colors sm:text-xs whitespace-nowrap ${
                      statusFilter === 'low'
                        ? 'bg-[#FFFDF9] text-[#B85D11] shadow-xs'
                        : 'text-[#7C6756] hover:text-[#2A1E17]'
                    }`}
                  >
                    Bajo ({lowStockCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('out')}
                    className={`min-h-[36px] rounded-lg px-2 text-[11px] font-semibold transition-colors sm:text-xs whitespace-nowrap ${
                      statusFilter === 'out'
                        ? 'bg-[#FFFDF9] text-[#B83227] shadow-xs'
                        : 'text-[#7C6756] hover:text-[#2A1E17]'
                    }`}
                  >
                    Sin stock ({outOfStockCount})
                  </button>
                </div>

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-semibold text-[#1F4E78] hover:underline whitespace-nowrap"
                  >
                    Limpiar búsqueda
                  </button>
                )}
              </div>
            </div>
          </div>

          <section aria-label="Listado completo de productos y control de stock" className="space-y-2.5">
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl bg-[#FFFDF9] p-8 text-center shadow-sm border border-[#EADBC8]">
                <p className="font-display text-sm font-bold text-[#2A1E17]">
                  No se encontraron productos
                </p>
                <p className="mt-0.5 text-xs text-[#7C6756]">
                  Probá limpiando los filtros de búsqueda.
                </p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const isOut = product.stock === 0;
                const isLow = product.stock > 0 && product.stock <= product.minStock;
                const isEditingCount = editingStockId === product.id;

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-2.5 rounded-2xl bg-[#FFFDF9] p-3.5 shadow-xs border border-[#EADBC8] sm:flex-row sm:items-center sm:justify-between sm:px-4"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-bold text-[#2A1E17] truncate sm:text-sm">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#7C6756] tabular-nums">
                        {formatARS(product.price)} · {product.category} · Mín: {product.minStock} u.
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 border-t border-[#F4E9D8] pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0 shrink-0">
                      {isEditingCount ? (
                        <div className="flex w-full items-center justify-end gap-1.5 sm:w-auto">
                          <input
                            type="number"
                            min={0}
                            value={customStockValue}
                            onChange={(e) => setCustomStockValue(e.target.value)}
                            aria-label={`Nuevo stock para ${product.name}`}
                            className="h-10 w-20 rounded-xl border-2 border-[#1F4E78] bg-[#FFFDF9] px-2 text-center text-xs font-bold text-[#2A1E17] tabular-nums focus:outline-none sm:text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveCustomStock(product)}
                            className="h-10 rounded-xl bg-[#2A7B4C] px-3.5 text-xs font-bold text-white hover:bg-[#21633D]"
                          >
                            Aplicar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingStockId(null)}
                            className="h-10 rounded-xl border border-[#E5D3BE] px-3 text-xs font-medium text-[#6E5644] hover:bg-[#FBF6EE]"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={product.stock === 0}
                              onClick={() => onAdjustStock(product.id, -5)}
                              aria-label={`Restar 5 unidades a ${product.name}`}
                              className="h-10 rounded-xl border border-[#E5D3BE] bg-[#FFFDF9] px-2.5 text-[11px] font-bold text-[#6E5644] transition-colors hover:bg-[#FBF6EE] active:scale-95 disabled:opacity-40 sm:text-xs"
                            >
                              -5
                            </button>

                            <button
                              type="button"
                              aria-label={`Restar 1 unidad a ${product.name}`}
                              disabled={product.stock === 0}
                              onClick={() => onAdjustStock(product.id, -1)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] text-[#2A1E17] transition-colors hover:bg-[#F4E9D8] active:scale-95 disabled:opacity-40"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingStockId(product.id);
                              setCustomStockValue(String(product.stock));
                            }}
                            title="Clic para ingresar stock exacto"
                            className={`min-h-[40px] min-w-[60px] rounded-xl px-2.5 text-center font-display text-xs font-extrabold tabular-nums transition-colors sm:text-sm ${
                              isOut
                                ? 'bg-[#FDECEB] text-[#B83227] hover:bg-[#f9d9d7]'
                                : isLow
                                ? 'bg-[#FEF4E4] text-[#B85D11] hover:bg-[#fde7c6]'
                                : 'bg-[#E8F4ED] text-[#2A7B4C] hover:bg-[#d7ecdf]'
                            }`}
                          >
                            {product.stock} u.
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Sumar 1 unidad a ${product.name}`}
                              onClick={() => onAdjustStock(product.id, 1)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] text-[#2A1E17] transition-colors hover:bg-[#F4E9D8] active:scale-95"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onAdjustStock(product.id, 5);
                                onNotify(
                                  'success',
                                  'Stock aumentado (+5)',
                                  `${product.name}: ahora ${product.stock + 5} unidades`
                                );
                              }}
                              aria-label={`Sumar 5 unidades a ${product.name}`}
                              className="h-10 rounded-xl border border-[#2A7B4C]/30 bg-[#E8F4ED] px-2.5 text-[11px] font-bold text-[#2A7B4C] transition-colors hover:bg-[#d7ecdf] active:scale-95 sm:text-xs"
                            >
                              +5
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>
      )}
    </div>
  );
}
