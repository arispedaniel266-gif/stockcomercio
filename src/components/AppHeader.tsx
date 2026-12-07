import {
  ArrowLeft,
  BarChart3,
  ClipboardCheck,
  Home,
  PackagePlus,
  ShoppingCart,
} from 'lucide-react';
import type { TabView } from '../types/inventory';

interface AppHeaderProps {
  activeTab: TabView;
  onNavigate: (tab: TabView) => void;
}

const MOBILE_NAV_ITEMS: Array<{
  id: TabView;
  label: string;
  icon: typeof Home;
  activeTextClass: string;
}> = [
  { id: 'inicio', label: 'Inicio', icon: Home, activeTextClass: 'text-[#2A1E17]' },
  { id: 'vender', label: 'Ventas', icon: ShoppingCart, activeTextClass: 'text-[#D47214]' },
  { id: 'productos', label: 'Productos', icon: PackagePlus, activeTextClass: 'text-[#1F4E78]' },
  { id: 'stock', label: 'Stock', icon: ClipboardCheck, activeTextClass: 'text-[#2A7B4C]' },
  { id: 'reporte', label: 'Reporte', icon: BarChart3, activeTextClass: 'text-[#B83227]' },
];

export function AppHeader({ activeTab, onNavigate }: AppHeaderProps) {
  if (activeTab === 'inicio') {
    return null;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#EADBC8] bg-[#FFFDF9]/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-1.5 sm:px-4">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#F4E9D8] px-3 py-1.5 text-xs font-bold text-[#2A1E17] transition-colors hover:bg-[#EAD9BF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E78] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Inicio</span>
        </button>

        <span className="text-[11px] font-extrabold tracking-wider text-[#6E5644] uppercase whitespace-nowrap shrink-0">
          {activeTab === 'vender' && 'Ventas'}
          {activeTab === 'productos' && 'Gestionar Productos'}
          {activeTab === 'stock' && 'Consultar Stock'}
          {activeTab === 'reporte' && 'Reporte Diario'}
        </span>
      </div>
    </header>
  );
}

export function MobileBottomNav({ activeTab, onNavigate }: AppHeaderProps) {
  return (
    <nav
      aria-label="Navegación rápida móvil"
      className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#EADBC8] bg-[#FFFDF9]/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center h-[54px]">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-full flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                isActive ? item.activeTextClass : 'text-[#7C6756] hover:text-[#2A1E17]'
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                aria-hidden="true"
              />
              <span
                className={`text-[10px] tracking-tight whitespace-nowrap ${
                  isActive ? 'font-extrabold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
