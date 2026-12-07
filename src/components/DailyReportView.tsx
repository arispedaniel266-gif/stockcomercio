import { useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Receipt,
  RotateCcw,
  ShoppingCart,
  Wallet,
  X,
} from 'lucide-react';
import type { PaymentMethod, Sale, TabView } from '../types/inventory';
import { formatARS, formatDisplayDate, getLocalDateKey } from '../utils/formatters';

interface DailyReportViewProps {
  sales: Sale[];
  onVoidReceipt: (receiptKey: string) => void;
  onNavigate: (tab: TabView) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

type ReportSubTab = 'general' | 'comprobantes';

interface GroupedReceipt {
  receiptKey: string;
  receiptNumber: string;
  dateKey: string;
  timeLabel: string;
  paymentMethod: PaymentMethod;
  items: Sale[];
  totalUnits: number;
  totalAmount: number;
}

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const WEEKDAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function parseDateKey(dateKey: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateKey.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

function buildDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function DailyReportView({
  sales,
  onVoidReceipt,
  onNavigate,
  onNotify,
}: DailyReportViewProps) {
  const todayKey = getLocalDateKey();
  const initialParsed = parseDateKey(todayKey);

  const [subTab, setSubTab] = useState<ReportSubTab>('general');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [calendarYear, setCalendarYear] = useState<number>(initialParsed.year);
  const [calendarMonth, setCalendarMonth] = useState<number>(initialParsed.month);
  const [confirmVoidKey, setConfirmVoidKey] = useState<string | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<GroupedReceipt | null>(null);

  const datesWithSales = useMemo(() => {
    const set = new Set<string>();
    for (const s of sales) {
      set.add(s.dateKey);
    }
    return set;
  }, [sales]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

    const cells: Array<{ day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, dateKey: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        dateKey: buildDateKey(calendarYear, calendarMonth, d),
      });
    }
    return cells;
  }, [calendarYear, calendarMonth]);

  const filteredSales = useMemo(
    () => sales.filter((s) => s.dateKey === selectedDateKey),
    [sales, selectedDateKey]
  );

  const groupedReceipts = useMemo<GroupedReceipt[]>(() => {
    const map = new Map<string, Sale[]>();
    for (const sale of filteredSales) {
      const key = sale.receiptId ?? sale.id;
      const existing = map.get(key);
      if (existing) {
        existing.push(sale);
      } else {
        map.set(key, [sale]);
      }
    }

    const entries = Array.from(map.entries());
    return entries.map(([key, items], idx) => {
      const num = String(entries.length - idx).padStart(4, '0');
      return {
        receiptKey: key,
        receiptNumber: `#${num}`,
        dateKey: items[0].dateKey,
        timeLabel: items[0].timeLabel,
        paymentMethod: items[0].paymentMethod ?? 'Efectivo',
        items,
        totalUnits: items.reduce((sum, i) => sum + i.quantity, 0),
        totalAmount: items.reduce((sum, i) => sum + i.total, 0),
      };
    });
  }, [filteredSales]);

  const totalRevenue = useMemo(
    () => filteredSales.reduce((sum, s) => sum + s.total, 0),
    [filteredSales]
  );

  const totalUnitsSold = useMemo(
    () => filteredSales.reduce((sum, s) => sum + s.quantity, 0),
    [filteredSales]
  );

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const handleSelectToday = () => {
    const parsed = parseDateKey(todayKey);
    setCalendarYear(parsed.year);
    setCalendarMonth(parsed.month);
    setSelectedDateKey(todayKey);
  };

  const handleExportCSV = () => {
    if (filteredSales.length === 0) return;
    const headers = [
      'Comprobante',
      'Fecha',
      'Hora',
      'Forma de Pago',
      'Producto',
      'Categoría',
      'Cantidad',
      'Precio Unitario',
      'Total',
    ];
    const rows = filteredSales.map((s) => [
      `"${s.receiptId ?? s.id}"`,
      formatDisplayDate(s.dateKey),
      s.timeLabel,
      s.paymentMethod ?? 'Efectivo',
      `"${s.productName.replace(/"/g, '""')}"`,
      `"${s.category}"`,
      String(s.quantity),
      String(s.unitPrice),
      String(s.total),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-ventas-${selectedDateKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify('info', 'Reporte exportado', `Archivo reporte-ventas-${selectedDateKey}.csv`);
  };

  return (
    <div className="w-full">
      {/* Two Sub-Tabs */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-[#FFFDF9] p-1 shadow-xs border border-[#EADBC8] max-w-xl mx-auto sm:mb-4 sm:rounded-2xl sm:p-1.5 lg:mx-0">
        <button
          type="button"
          onClick={() => setSubTab('general')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subTab === 'general'
              ? 'bg-[#B83227] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span>Vista General</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('comprobantes')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:rounded-xl sm:text-sm whitespace-nowrap ${
            subTab === 'comprobantes'
              ? 'bg-[#1F4E78] text-white shadow-xs'
              : 'text-[#6E5644] hover:bg-[#F4E9D8] hover:text-[#2A1E17]'
          }`}
        >
          <Receipt className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
          <span className="tabular-nums">
            Comprobantes ({groupedReceipts.length})
          </span>
        </button>
      </div>

      {/* TAB 1: Vista General (Calendar + Daily Revenue Card, without sales summary card) */}
      {subTab === 'general' && (
        <div className="space-y-3 sm:space-y-4">
          {/* Interactive Month Calendar */}
          <section
            aria-label="Calendario de ventas"
            className="rounded-2xl bg-[#FFFDF9] p-3.5 shadow-sm border border-[#EADBC8] sm:rounded-3xl sm:p-4"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Mes anterior"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5D3BE] text-[#2A1E17] hover:bg-[#FBF6EE]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                <h3 className="font-display text-xs font-extrabold text-[#2A1E17] sm:text-sm">
                  {MONTH_NAMES[calendarMonth]} {calendarYear}
                </h3>
                {selectedDateKey !== todayKey && (
                  <button
                    type="button"
                    onClick={handleSelectToday}
                    className="rounded-lg bg-[#F4E9D8] px-2.5 py-1 text-[11px] font-bold text-[#2A1E17] hover:bg-[#EAD9BF]"
                  >
                    Hoy
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Mes siguiente"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5D3BE] text-[#2A1E17] hover:bg-[#FBF6EE]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold text-[#957A63] uppercase">
              {WEEKDAY_LABELS.map((label, idx) => (
                <span key={`${label}-${idx}`} className="py-1">
                  {label}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell, idx) => {
                if (!cell.day || !cell.dateKey) {
                  return <div key={`empty-${idx}`} className="h-9 sm:h-10" />;
                }

                const isSelected = cell.dateKey === selectedDateKey;
                const isToday = cell.dateKey === todayKey;
                const hasSales = datesWithSales.has(cell.dateKey);

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setSelectedDateKey(cell.dateKey!)}
                    aria-label={`Ver ventas del ${formatDisplayDate(cell.dateKey)}`}
                    aria-pressed={isSelected}
                    className={`relative flex h-9 sm:h-10 flex-col items-center justify-center rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-[#B83227] text-white font-bold shadow-xs'
                        : isToday
                        ? 'border border-[#D47214]/70 bg-[#FEF4E4] text-[#2A1E17] hover:bg-[#FDE8C8]'
                        : 'text-[#2A1E17] hover:bg-[#FBF6EE]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {hasSales && (
                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-[#2A7B4C]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Cerro Colorado Revenue Card */}
          <section
            aria-label="Recaudación del día seleccionado"
            className="rounded-2xl bg-[#B83227] p-4 text-white shadow-sm sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-white/85 uppercase sm:text-xs">
                  Recaudación · {formatDisplayDate(selectedDateKey)}
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-4xl">
                  {formatARS(totalRevenue)}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:h-12 sm:w-12 sm:rounded-2xl">
                <Wallet className="h-5 w-5 text-white sm:h-6 sm:w-6" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-2.5 text-[11px] text-white/95 sm:mt-4 sm:pt-3.5 sm:text-sm">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
                <span>
                  Comprobantes:{' '}
                  <strong className="font-bold">{groupedReceipts.length}</strong>
                </span>
                <span className="text-white/70" aria-hidden="true">
                  ·
                </span>
                <span>
                  Unidades: <strong className="font-bold">{totalUnitsSold}</strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {groupedReceipts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSubTab('comprobantes')}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-white/25"
                  >
                    <Receipt className="h-3 w-3" aria-hidden="true" />
                    <span>Comprobantes</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={filteredSales.length === 0}
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-white/25 disabled:opacity-40"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Comprobantes del Día Seleccionado */}
      {subTab === 'comprobantes' && (
        <section aria-label="Comprobantes de las ventas del día" className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFDF9] px-3.5 py-2.5 shadow-xs border border-[#EADBC8]">
            <div className="text-xs text-[#2A1E17] tabular-nums">
              Comprobantes del{' '}
              <strong className="font-extrabold">
                {formatDisplayDate(selectedDateKey)}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => setSubTab('general')}
              className="text-xs font-bold text-[#B83227] hover:underline whitespace-nowrap"
            >
              Cambiar fecha
            </button>
          </div>

          {groupedReceipts.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFDF9] p-8 text-center shadow-sm border border-[#EADBC8]">
              <p className="font-display text-sm font-bold text-[#2A1E17]">
                Sin comprobantes para el {formatDisplayDate(selectedDateKey)}
              </p>
              <p className="mt-1 text-xs text-[#7C6756]">
                Seleccioná otra fecha desde Vista General o registrá una venta.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('vender')}
                className="mt-3.5 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#D47214] px-4 text-xs font-bold text-white hover:bg-[#bc620e]"
              >
                <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ir a Ventas</span>
              </button>
            </div>
          ) : (
            groupedReceipts.map((receipt) => {
              const isConfirmingVoid = confirmVoidKey === receipt.receiptKey;

              return (
                <article
                  key={receipt.receiptKey}
                  className="rounded-2xl bg-[#FFFDF9] p-3.5 shadow-xs border border-[#EADBC8] sm:p-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#F4E9D8] pb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4E9D8] text-[#1F4E78]">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-xs font-extrabold text-[#2A1E17] tabular-nums sm:text-sm">
                          Comprobante {receipt.receiptNumber}
                        </h3>
                        <p className="text-[11px] text-[#7C6756] tabular-nums truncate">
                          {receipt.timeLabel} · {receipt.totalUnits}{' '}
                          {receipt.totalUnits === 1 ? 'unidad' : 'unidades'} ·{' '}
                          <span className="font-semibold text-[#1F4E78]">
                            {receipt.paymentMethod}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 font-display text-sm font-extrabold text-[#2A7B4C] tabular-nums sm:text-base">
                      + {formatARS(receipt.totalAmount)}
                    </span>
                  </div>

                  <ul className="my-2.5 space-y-1 text-xs">
                    {receipt.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-[#544235]"
                      >
                        <span className="min-w-0 truncate">
                          <strong className="font-semibold text-[#2A1E17] tabular-nums">
                            {item.quantity} ×
                          </strong>{' '}
                          {item.productName}
                        </span>
                        <span className="shrink-0 font-semibold text-[#2A1E17] tabular-nums">
                          {formatARS(item.total)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-[#F4E9D8] pt-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveReceipt(receipt)}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E5D3BE] bg-[#FFFDF9] px-3 text-[11px] font-bold text-[#2A1E17] hover:bg-[#FBF6EE] sm:text-xs"
                    >
                      <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ver detalle</span>
                    </button>

                    {isConfirmingVoid ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onVoidReceipt(receipt.receiptKey);
                            setConfirmVoidKey(null);
                            onNotify(
                              'info',
                              `Comprobante ${receipt.receiptNumber} anulado`,
                              'Se devolvieron las unidades al stock.'
                            );
                          }}
                          className="h-9 rounded-xl bg-[#B83227] px-3 text-[11px] font-bold text-white hover:bg-[#9d281f]"
                        >
                          Anular
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmVoidKey(null)}
                          className="h-9 rounded-xl border border-[#E5D3BE] px-3 text-[11px] font-medium text-[#6E5644] hover:bg-[#FBF6EE]"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmVoidKey(receipt.receiptKey)}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E5D3BE] bg-[#FFFDF9] px-3 text-[11px] font-semibold text-[#6E5644] hover:border-[#E5B8B3] hover:bg-[#FDECEB] hover:text-[#B83227] sm:text-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Anular</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* Receipt Detail Modal */}
      {activeReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1E17]/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FFFDF9] p-5 shadow-xl border border-[#EADBC8] sm:rounded-3xl sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#E5D3BE] pb-3.5">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#D47214] uppercase">
                  StockRegional Humahuaca
                </p>
                <h3
                  id="receipt-modal-title"
                  className="mt-0.5 font-display text-lg font-extrabold text-[#2A1E17] tabular-nums sm:text-xl"
                >
                  Comprobante {activeReceipt.receiptNumber}
                </h3>
                <p className="mt-0.5 text-xs text-[#7C6756] tabular-nums">
                  {formatDisplayDate(activeReceipt.dateKey)} · {activeReceipt.timeLabel} ·{' '}
                  <strong className="font-semibold text-[#1F4E78]">
                    {activeReceipt.paymentMethod}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                aria-label="Cerrar comprobante"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#957A63] hover:bg-[#FBF6EE] hover:text-[#2A1E17]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="my-3.5 space-y-2 border-b border-dashed border-[#E5D3BE] pb-3.5">
              {activeReceipt.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#2A1E17]">{item.productName}</p>
                    <p className="text-[11px] text-[#7C6756] tabular-nums">
                      {item.quantity} u. × {formatARS(item.unitPrice)}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-[#2A1E17] tabular-nums">
                    {formatARS(item.total)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-extrabold text-[#2A1E17] uppercase sm:text-sm">
                Total Abonado
              </span>
              <span className="font-display text-xl font-extrabold text-[#2A7B4C] tabular-nums sm:text-2xl">
                {formatARS(activeReceipt.totalAmount)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveReceipt(null)}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#1F4E78] px-4 text-xs font-bold text-white hover:bg-[#173d5e] sm:text-sm"
            >
              Cerrar Comprobante
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
