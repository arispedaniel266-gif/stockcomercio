/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { AppHeader, MobileBottomNav } from './components/AppHeader';
import { DailyReportView } from './components/DailyReportView';
import { OptionsSidebar } from './components/HomePanel';
import { ManageProductsView } from './components/ManageProductsView';
import { RegisterSaleView } from './components/RegisterSaleView';
import { StockConsultView } from './components/StockConsultView';
import { useInventoryStore } from './hooks/useInventoryStore';
import type { TabView, ToastMessage } from './types/inventory';

type ContentTab = Exclude<TabView, 'inicio'>;

export default function App() {
  const [activeTab, setActiveTab] = useState<TabView>('inicio');
  const [desktopOption, setDesktopOption] = useState<ContentTab>('vender');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const {
    products,
    sales,
    addProduct,
    updateProduct,
    adjustStock,
    deleteProduct,
    registerCartSale,
    voidReceipt,
  } = useInventoryStore();

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const handleNavigate = useCallback((tab: TabView) => {
    setActiveTab(tab);
    if (tab !== 'inicio') {
      setDesktopOption(tab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentContentTab: ContentTab =
    activeTab === 'inicio' ? desktopOption : activeTab;

  return (
    <div className="andean-canvas min-h-dvh flex flex-col overflow-x-hidden text-[#2A1E17]">
      <AppHeader activeTab={activeTab} onNavigate={handleNavigate} />

      <main
        className={`flex-1 flex flex-col pb-[68px] lg:pb-0 ${
          activeTab === 'inicio' ? 'justify-center lg:justify-start' : ''
        }`}
      >
        <div className="mx-auto w-full max-w-7xl px-3 py-2.5 sm:px-6 sm:py-4 lg:py-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
            {/* Left Panel: Single-screen home on mobile; persistent options sidebar on desktop */}
            <aside
              className={`mx-auto w-full max-w-md lg:max-w-none lg:col-span-4 lg:sticky lg:top-6 ${
                activeTab === 'inicio' ? 'block' : 'hidden lg:block'
              }`}
            >
              <OptionsSidebar
                products={products}
                activeOption={currentContentTab}
                onSelectOption={handleNavigate}
              />
            </aside>

            {/* Right Panel: Selected option content on desktop; full screen subview on mobile */}
            <section
              aria-live="polite"
              className={`lg:col-span-8 min-w-0 ${
                activeTab === 'inicio' ? 'hidden lg:block' : 'block'
              }`}
            >
              {currentContentTab === 'vender' && (
                <RegisterSaleView
                  products={products}
                  onRegisterCartSale={registerCartSale}
                  onNavigate={handleNavigate}
                  onNotify={notify}
                />
              )}

              {currentContentTab === 'productos' && (
                <ManageProductsView
                  products={products}
                  onAddProduct={addProduct}
                  onUpdateProduct={updateProduct}
                  onDeleteProduct={deleteProduct}
                  onNotify={notify}
                />
              )}

              {currentContentTab === 'stock' && (
                <StockConsultView
                  products={products}
                  onAdjustStock={adjustStock}
                  onUpdateProduct={updateProduct}
                  onNotify={notify}
                />
              )}

              {currentContentTab === 'reporte' && (
                <DailyReportView
                  sales={sales}
                  onVoidReceipt={voidReceipt}
                  onNavigate={handleNavigate}
                  onNotify={notify}
                />
              )}
            </section>
          </div>
        </div>
      </main>

      <MobileBottomNav activeTab={activeTab} onNavigate={handleNavigate} />

      {/* Non-blocking Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed right-4 bottom-16 lg:bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#EADBC8] bg-[#FFFDF9] p-3.5 shadow-lg"
            >
              {toast.type === 'success' && (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2A7B4C]" aria-hidden="true" />
              )}
              {toast.type === 'error' && (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B83227]" aria-hidden="true" />
              )}
              {toast.type === 'info' && (
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#1F4E78]" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#2A1E17]">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-[#7C6756]">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Cerrar notificación"
                className="rounded-lg p-1 text-[#957A63] hover:bg-[#FBF6EE] hover:text-[#2A1E17]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
