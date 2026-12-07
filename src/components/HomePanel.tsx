import {
  AlertTriangle,
  BarChart3,
  ChevronRight,
  ClipboardCheck,
  Mountain,
  PackagePlus,
  ShoppingCart,
} from 'lucide-react';
import type { Product, TabView } from '../types/inventory';

interface OptionsSidebarProps {
  products: Product[];
  activeOption: TabView;
  onSelectOption: (tab: TabView) => void;
}

interface MenuOption {
  id: Exclude<TabView, 'inicio'>;
  title: string;
  icon: typeof ShoppingCart;
  bgClass: string;
  activeRingClass: string;
}

const MENU_OPTIONS: MenuOption[] = [
  {
    id: 'vender',
    title: 'Ventas',
    icon: ShoppingCart,
    bgClass: 'bg-[#D47214] hover:bg-[#bc620e]',
    activeRingClass: 'lg:ring-4 lg:ring-[#D47214]/30 lg:shadow-md',
  },
  {
    id: 'productos',
    title: 'Gestionar Productos',
    icon: PackagePlus,
    bgClass: 'bg-[#1F4E78] hover:bg-[#173d5e]',
    activeRingClass: 'lg:ring-4 lg:ring-[#1F4E78]/30 lg:shadow-md',
  },
  {
    id: 'stock',
    title: 'Consultar Stock',
    icon: ClipboardCheck,
    bgClass: 'bg-[#2A7B4C] hover:bg-[#21633d]',
    activeRingClass: 'lg:ring-4 lg:ring-[#2A7B4C]/30 lg:shadow-md',
  },
  {
    id: 'reporte',
    title: 'Reporte Diario',
    icon: BarChart3,
    bgClass: 'bg-[#B83227] hover:bg-[#9d281f]',
    activeRingClass: 'lg:ring-4 lg:ring-[#B83227]/30 lg:shadow-md',
  },
];

export function OptionsSidebar({
  products,
  activeOption,
  onSelectOption,
}: OptionsSidebarProps) {
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="flex flex-col items-center lg:items-stretch">
      {/* Northern Argentine Brand Header */}
      <div className="mb-3 flex flex-col items-center text-center lg:mb-4">
        <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-[#7C5F49] uppercase sm:text-[11px]">
          <Mountain className="h-3.5 w-3.5 text-[#B83227]" aria-hidden="true" />
          <span>Quebrada de Humahuaca</span>
        </div>
        <h1 className="font-display text-xl font-extrabold italic tracking-tight text-[#2A1E17] sm:text-2xl lg:text-3xl text-balance">
          StockRegional Humahuaca
        </h1>
        {/* 5-color Cerro de los Siete Colores / Aguayo Norteño stripe */}
        <div className="mt-2 flex h-1.5 w-36 overflow-hidden rounded-full" aria-hidden="true">
          <span className="flex-1 bg-[#B83227]" />
          <span className="flex-1 bg-[#D47214]" />
          <span className="flex-1 bg-[#E2A829]" />
          <span className="flex-1 bg-[#2A7B4C]" />
          <span className="flex-1 bg-[#1F4E78]" />
        </div>
      </div>

      {/* Main 4-Option Panel */}
      <section
        aria-label="Panel de opciones principales"
        className="w-full rounded-2xl bg-[#FFFDF9] p-3.5 shadow-sm border border-[#EADBC8] sm:rounded-3xl sm:p-4 lg:p-5"
      >
        <h2 className="mb-2.5 text-center font-display text-sm font-extrabold tracking-wide text-[#2A1E17] uppercase sm:text-base lg:mb-3.5">
          ¡Bienvenido!
        </h2>

        <div className="flex flex-col gap-2.5">
          {MENU_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = activeOption === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectOption(option.id)}
                aria-current={isSelected ? 'page' : undefined}
                className={`group flex min-h-[56px] lg:min-h-[64px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 lg:rounded-2xl lg:px-4 text-left text-white shadow-xs transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E78] ${
                  option.bgClass
                } ${isSelected ? option.activeRingClass : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 lg:h-10 lg:w-10 shrink-0 items-center justify-center rounded-lg bg-white/15 lg:rounded-xl">
                    <Icon className="h-4 w-4 lg:h-5 lg:w-5 text-white" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold leading-tight truncate lg:text-base">
                      {option.title}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className={`h-4 w-4 lg:h-5 lg:w-5 shrink-0 transition-transform duration-150 ${
                    isSelected
                      ? 'translate-x-0.5 text-white'
                      : 'text-white/75 group-hover:translate-x-0.5'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Low-Stock Alert */}
      {lowStockCount > 0 && (
        <button
          type="button"
          onClick={() => onSelectOption('stock')}
          className="mt-2.5 flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl border border-[#ECC18B] bg-[#FEF4E4] px-3.5 py-2 text-left text-xs font-semibold text-[#8E460C] shadow-xs transition-colors hover:bg-[#FDE8C8] active:scale-[0.99]"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D47214]" aria-hidden="true" />
            <span className="truncate tabular-nums">
              {lowStockCount === 1
                ? '1 producto con stock bajo'
                : `${lowStockCount} productos con stock bajo`}
              {outOfStockCount > 0 ? ` (${outOfStockCount} sin stock)` : ''}
            </span>
          </div>
          <span className="shrink-0 font-bold text-[#A54B07] underline underline-offset-2">
            Ver
          </span>
        </button>
      )}
    </div>
  );
}
