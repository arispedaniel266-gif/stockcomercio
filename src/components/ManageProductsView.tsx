import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  ChevronDown,
  DollarSign,
  Layers,
  ListChecks,
  PackagePlus,
  Pencil,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/initialData';
import type { Product, ProductCategory } from '../types/inventory';
import { formatARS } from '../utils/formatters';

interface ManageProductsViewProps {
  products: Product[];
  onAddProduct: (input: {
    name: string;
    category: ProductCategory;
    price: number;
    stock: number;
    minStock?: number;
  }) => Product;
  onUpdateProduct: (
    id: string,
    updates: Partial<Pick<Product, 'name' | 'category' | 'price' | 'stock' | 'minStock'>>
  ) => void;
  onDeleteProduct: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

type ProductSubScreen = 'nuevo' | 'existentes';

function normalizeProductName(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function ManageProductsView({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onNotify,
}: ManageProductsViewProps) {
  const [subScreen, setSubScreen] = useState<ProductSubScreen>('nuevo');
  const [searchQuery, setSearchQuery] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory | ''>('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const existingDuplicate = useMemo(() => {
    const normalized = normalizeProductName(name);
    if (!normalized) return null;
    return (
      products.find(
        (p) => p.id !== editingId && normalizeProductName(p.name) === normalized
      ) ?? null
    );
  }, [products, name, editingId]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  const resetForm = () => {
    setName('');
    setCategory('');
    setPrice('');
    setStock('');
    setEditingId(null);
    setFormError('');
  };

  const handleStartEdit = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setFormError('');
    setSubScreen('nuevo');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, ' ');
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!cleanName) {
      setFormError('Ingresá el nombre del producto.');
      return;
    }
    if (existingDuplicate) {
      const msg = `El producto "${existingDuplicate.name}" ya existe en el catálogo.`;
      setFormError(msg);
      onNotify('error', 'Producto ya existente', msg);
      return;
    }
    if (!category) {
      setFormError('Seleccioná una categoría.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Ingresá un precio unitario válido mayor a 0.');
      return;
    }
    if (editingId) {
      if (!stock.trim() || !Number.isFinite(parsedStock) || Math.floor(parsedStock) < 0) {
        setFormError('Ingresá una cantidad de stock válida (0 o mayor).');
        return;
      }
    } else if (!stock.trim() || !Number.isFinite(parsedStock) || Math.floor(parsedStock) <= 0) {
      setFormError('La cantidad de stock inicial debe ser mayor a 0 (nunca 0).');
      return;
    }

    if (editingId) {
      onUpdateProduct(editingId, {
        name: cleanName,
        category,
        price: parsedPrice,
        stock: parsedStock,
      });
      onNotify(
        'success',
        'Producto actualizado',
        `${cleanName} · ${formatARS(parsedPrice)} (${Math.floor(parsedStock)} u.)`
      );
      resetForm();
      return;
    }

    const created = onAddProduct({
      name: cleanName,
      category,
      price: parsedPrice,
      stock: parsedStock,
    });

    onNotify(
      'success',
      'Producto guardado en catálogo',
      `${created.name} · ${created.stock} unidades iniciales`
    );
    resetForm();
  };

  return (
    <div className="w-full">
      {/* Sub-screen Switcher (< xl) */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-[#FFFDF9] p-1 shadow-xs border border-[#EADBC8] sm:rounded-2xl sm:p-1.5 xl:hidden">
        <button
          type="button"
          onClick={() => setSubScreen('nuevo')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subScreen === 'nuevo'
              ? 'bg-[#1F4E78] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <PackagePlus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span>{editingId ? 'Editar Producto' : 'Cargar Nuevo'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSubScreen('existentes')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subScreen === 'existentes'
              ? 'bg-[#1F4E78] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <ListChecks className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span className="tabular-nums">Existentes ({products.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
        {/* SECTION 1: Carga de Productos Nuevos */}
        <form
          onSubmit={handleSubmit}
          className={`xl:col-span-5 rounded-2xl bg-[#FFFDF9] p-3.5 shadow-sm border border-[#EADBC8] sm:rounded-3xl sm:p-5 ${
            subScreen === 'nuevo' ? 'block' : 'hidden xl:block'
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#2A1E17] sm:text-base">
              {editingId ? 'Modificar producto' : 'Cargar producto nuevo'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C6756] hover:text-[#2A1E17]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancelar</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {/* Field 1: Product Name (Maíz / Azafrán del Norte) */}
            <div>
              <div className="flex min-h-[46px] items-stretch overflow-hidden rounded-xl border-2 border-[#D47214] bg-[#FFFDF9] focus-within:ring-2 focus-within:ring-[#D47214]/25 sm:rounded-2xl">
                <label htmlFor="product-name-input" className="sr-only">
                  Nombre del Producto
                </label>
                <div className="flex w-11 shrink-0 items-center justify-center bg-[#D47214] text-white sm:w-12">
                  <Tag className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                </div>
                <input
                  id="product-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Nombre del Producto (ej. Aguayo)"
                  className="w-full min-w-0 bg-transparent px-3 py-2 text-xs font-medium text-[#2A1E17] placeholder:text-[#957A63] focus:outline-none sm:text-sm"
                />
              </div>

              {existingDuplicate && (
                <div
                  role="status"
                  className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#ECC18B] bg-[#FEF4E4] px-3 py-2 text-xs text-[#8E460C]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D47214]" aria-hidden="true" />
                    <span className="truncate">
                      Ya existe <strong>{existingDuplicate.name}</strong> ({existingDuplicate.stock} u.)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(existingDuplicate)}
                    className="shrink-0 font-bold text-[#A54B07] underline underline-offset-2"
                  >
                    Editar
                  </button>
                </div>
              )}
            </div>

            {/* Field 2: Category (Azul Añil) */}
            <div className="relative flex min-h-[46px] items-stretch overflow-hidden rounded-xl border-2 border-[#1F4E78] bg-[#FFFDF9] focus-within:ring-2 focus-within:ring-[#1F4E78]/20 sm:rounded-2xl">
              <label htmlFor="product-category-select" className="sr-only">
                Categoría
              </label>
              <div className="flex w-11 shrink-0 items-center justify-center bg-[#1F4E78] text-white sm:w-12">
                <Box className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <select
                id="product-category-select"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ProductCategory | '');
                  setFormError('');
                }}
                className={`w-full min-w-0 appearance-none bg-transparent py-2 pr-8 pl-3 text-xs font-medium focus:outline-none sm:pr-9 sm:text-sm ${
                  category ? 'text-[#2A1E17]' : 'text-[#7C6756]'
                }`}
              >
                <option value="">Seleccionar Categoría...</option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-[#7C6756] sm:h-5 sm:w-5"
                aria-hidden="true"
              />
            </div>

            {/* Field 3: Unit Price (Verde Cardón Norteño) */}
            <div className="flex min-h-[46px] items-stretch overflow-hidden rounded-xl border-2 border-[#2A7B4C] bg-[#FFFDF9] focus-within:ring-2 focus-within:ring-[#2A7B4C]/20 sm:rounded-2xl">
              <label htmlFor="product-price-input" className="sr-only">
                Precio Unitario (ARS)
              </label>
              <div className="flex w-11 shrink-0 items-center justify-center bg-[#2A7B4C] text-white sm:w-12">
                <DollarSign className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <input
                id="product-price-input"
                type="number"
                min={1}
                step={1}
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  setFormError('');
                }}
                placeholder="Precio Unitario (ARS)"
                className="w-full min-w-0 bg-transparent px-3 py-2 text-xs font-medium text-[#2A1E17] tabular-nums placeholder:text-[#957A63] focus:outline-none sm:text-sm"
              />
            </div>

            {/* Field 4: Initial Stock (Rojo Cerro Colorado) */}
            <div className="flex min-h-[46px] items-stretch overflow-hidden rounded-xl border-2 border-[#B83227] bg-[#FFFDF9] focus-within:ring-2 focus-within:ring-[#B83227]/20 sm:rounded-2xl">
              <label htmlFor="product-stock-input" className="sr-only">
                Cantidad de Stock Inicial
              </label>
              <div className="flex w-11 shrink-0 items-center justify-center bg-[#B83227] text-white sm:w-12">
                <Layers className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <input
                id="product-stock-input"
                type="number"
                min={editingId ? 0 : 1}
                step={1}
                value={stock}
                onChange={(e) => {
                  setStock(e.target.value);
                  setFormError('');
                }}
                placeholder={editingId ? 'Stock Actual' : 'Cantidad de Stock Inicial (mín. 1)'}
                className="w-full min-w-0 bg-transparent px-3 py-2 text-xs font-medium text-[#2A1E17] tabular-nums placeholder:text-[#957A63] focus:outline-none sm:text-sm"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#B83227] sm:text-sm">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1F4E78] px-4 py-2.5 font-display text-sm font-extrabold tracking-wide text-white uppercase shadow-sm transition-all duration-150 hover:bg-[#173d5e] active:scale-[0.98] sm:min-h-[50px] sm:rounded-2xl sm:text-base"
            >
              {editingId ? 'Guardar Cambios' : 'Guardar Producto'}
            </button>
          </div>
        </form>

        {/* SECTION 2: Productos Existentes */}
        <section
          aria-label="Productos existentes"
          className={`xl:col-span-7 rounded-2xl bg-[#FFFDF9] p-3.5 shadow-sm border border-[#EADBC8] sm:rounded-3xl sm:p-5 ${
            subScreen === 'existentes' ? 'block' : 'hidden xl:block'
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[#2A1E17] sm:text-base">
                Productos Existentes
              </h3>
              <p className="text-[11px] text-[#7C6756] tabular-nums sm:text-xs">
                {products.length} {products.length === 1 ? 'producto' : 'productos'} en catálogo
              </p>
            </div>
          </div>

          {products.length > 0 && (
            <div className="relative mb-3">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#957A63]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar en productos existentes..."
                aria-label="Buscar en productos existentes"
                className="min-h-[42px] w-full rounded-xl border border-[#E5D3BE] bg-[#FBF6EE] py-1.5 pr-3 pl-9 text-xs text-[#2A1E17] placeholder:text-[#957A63] focus:border-[#1F4E78] focus:bg-[#FFFDF9] focus:outline-none sm:text-sm"
              />
            </div>
          )}

          {products.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#7C6756] sm:text-sm">
              No hay productos cargados. Usá Cargar Nuevo para dar de alta mercadería.
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#7C6756] sm:text-sm">
              No se encontraron productos para esa búsqueda.
            </p>
          ) : (
            <ul className="divide-y divide-[#F4E9D8]">
              {filteredProducts.map((product) => {
                const isEditing = editingId === product.id;
                const isConfirmingDelete = confirmDeleteId === product.id;
                return (
                  <li
                    key={product.id}
                    className={`flex items-center justify-between gap-2.5 py-2.5 transition-colors ${
                      isEditing ? 'bg-[#FBF6EE] -mx-2 px-2 rounded-xl' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#2A1E17] truncate sm:text-sm">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7C6756] tabular-nums truncate sm:text-xs">
                        {formatARS(product.price)} ·{' '}
                        <span
                          className={`font-semibold ${
                            product.stock === 0
                              ? 'text-[#B83227]'
                              : product.stock <= product.minStock
                              ? 'text-[#B85D11]'
                              : 'text-[#2A7B4C]'
                          }`}
                        >
                          {product.stock} u.
                        </span>{' '}
                        · {product.category}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(product)}
                        aria-label={`Editar ${product.name}`}
                        className="inline-flex h-9 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FFFDF9] px-2.5 text-[11px] font-semibold text-[#2A1E17] transition-colors hover:bg-[#FBF6EE] sm:px-3 sm:text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                        <span>Editar</span>
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProduct(product.id);
                              if (editingId === product.id) resetForm();
                              setConfirmDeleteId(null);
                              onNotify('info', 'Producto eliminado', product.name);
                            }}
                            className="h-9 rounded-xl bg-[#B83227] px-2.5 text-[11px] font-semibold text-white hover:bg-[#9d281f]"
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-9 rounded-xl border border-[#E5D3BE] px-2.5 text-[11px] font-medium text-[#6E5644] hover:bg-[#FBF6EE]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          aria-label={`Eliminar ${product.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5D3BE] bg-[#FFFDF9] text-[#957A63] transition-colors hover:border-[#eab3ae] hover:bg-[#FDECEB] hover:text-[#B83227]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
