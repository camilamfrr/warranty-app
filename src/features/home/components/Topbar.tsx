import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, Menu, Plus, UserCircle, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { ROUTES } from "../../../shared/utils/Routes";
import { useProductStore } from "../../products/store";
import { useWarrantyStore } from "../../warranty/store";
import {
  getWarrantyStatus,
  getWarrantySummary,
} from "../../warranty/utils/warrantyStatus.js";

const NAV_LINKS = [
  { to: ROUTES.HOME, label: "Inicio", end: true },
  { to: ROUTES.PRODUCTS, label: "Productos", end: false },
  { to: ROUTES.REMINDERS, label: "Recordatorios", end: false },
] as const;

export default function Topbar() {
  const [openPanel, setOpenPanel] = useState<
    "notifications" | "profile" | "mobile-nav" | null
  >(null);

  const headerRef = useRef<HTMLElement>(null);

  const products = useProductStore((state) => state.products);
  const warranties = useWarrantyStore((state) => state.warranties);

  const { alertItems, urgentCount } = useMemo(() => {
    const rows = products.map((product) => ({
      ...product,
      warranty: warranties.find((warranty) => warranty.id === product.id),
    }));
    const summary = getWarrantySummary(rows);
    const items = rows
      .map((row) => ({
        row,
        status: getWarrantyStatus(row),
      }))
      .filter(
        ({ status }) =>
          status.variant === "expired" || status.variant === "expiring-soon"
      )
      .slice(0, 4);

    return {
      alertItems: items,
      urgentCount: summary.expired + summary.expiringSoon,
    };
  }, [products, warranties]);

  useEffect(() => {
    if (!openPanel) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPanel(null);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenPanel(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [openPanel]);

  const togglePanel = (panel: "notifications" | "profile" | "mobile-nav") => {
    setOpenPanel((current) => (current === panel ? null : panel));
  };

  const closePanels = () => setOpenPanel(null);

  return (
    <header
      ref={headerRef}
      className="warranty-navy-pattern relative z-30 text-white"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-20 sm:px-6 lg:px-8">
        <Link
          to={ROUTES.HOME}
          onClick={closePanels}
          className="font-display shrink-0 text-base font-bold tracking-tight text-white transition hover:text-[#7CCBF5] sm:text-xl"
        >
          Warranty Tracker
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#7CCBF5]"
                    : "text-[#CBE9FB]/80 hover:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-3">
          {/* Notificaciones */}
          <button
            type="button"
            onClick={() => togglePanel("notifications")}
            aria-label={
              urgentCount > 0
                ? `Notificaciones (${urgentCount} garantías por revisar)`
                : "Notificaciones"
            }
            aria-expanded={openPanel === "notifications"}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          >
            <Bell className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
            {urgentCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7CCBF5] px-1 text-[10px] font-bold text-[#071F4A]">
                {urgentCount > 99 ? "99+" : urgentCount}
              </span>
            )}
          </button>

          {/* CTA Agregar producto */}
          <Link
            to={ROUTES.RECORD_PRODUCT}
            onClick={closePanels}
            className="inline-flex items-center gap-1 rounded-full bg-[#7CCBF5] px-2.5 py-1.5 text-xs font-semibold text-[#071F4A] shadow-sm transition hover:bg-[#9BD9F9] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-sm"
          >
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Agregar producto</span>
            <span className="sm:hidden">Agregar</span>
          </Link>

          {/* Perfil */}
          <button
            type="button"
            onClick={() => togglePanel("profile")}
            aria-label="Perfil de usuario"
            aria-expanded={openPanel === "profile"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          >
            <UserCircle className="h-5 w-5" />
          </button>

          {/* Menú móvil */}
          <button
            type="button"
            onClick={() => togglePanel("mobile-nav")}
            aria-label={
              openPanel === "mobile-nav" ? "Cerrar menú" : "Abrir menú"
            }
            aria-expanded={openPanel === "mobile-nav"}
            aria-controls="mobile-nav"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 md:hidden"
          >
            {openPanel === "mobile-nav" ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>

          {/* Popover Notificaciones */}
          {openPanel === "notifications" && (
            <div
              role="region"
              aria-label="Resumen de notificaciones"
              className="absolute right-0 top-12 z-40 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[#071F4A]/10 bg-white p-4 text-[#071F4A] shadow-xl"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <p className="font-display text-sm font-bold">Recordatorios</p>
                <span className="text-xs font-medium text-[#47607F]">
                  {urgentCount} por revisar
                </span>
              </div>

              {alertItems.length === 0 ? (
                <p className="py-4 text-xs text-[#47607F]">
                  No tenés garantías vencidas ni por vencer en los próximos 30 días.
                </p>
              ) : (
                <ul className="my-2 divide-y divide-slate-100">
                  {alertItems.map(({ row, status }) => (
                    <li key={row.id ?? row.name} className="py-2 text-xs">
                      <p className="truncate font-semibold text-[#071F4A]">
                        {row.name}
                      </p>
                      <p
                        className={
                          status.variant === "expired"
                            ? "font-medium text-[#A61B12]"
                            : "font-medium text-[#8A5300]"
                        }
                      >
                        {status.title} ({status.stampDetail})
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <Link
                to={ROUTES.REMINDERS}
                onClick={closePanels}
                className="mt-1 block rounded-xl bg-[#CBE9FB]/55 py-2 text-center text-xs font-semibold text-[#1450D8] transition hover:bg-[#CBE9FB]"
              >
                Ver todos los recordatorios
              </Link>
            </div>
          )}

          {/* Popover Perfil */}
          {openPanel === "profile" && (
            <div
              role="region"
              aria-label="Información de usuario"
              className="absolute right-0 top-12 z-40 w-60 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[#071F4A]/10 bg-white p-4 text-[#071F4A] shadow-xl"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#CBE9FB] text-[#071F4A]">
                  <UserCircle className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold">
                    Usuario
                  </p>
                  <p className="truncate text-xs text-[#47607F]">
                    Warranty Manager
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-[#47607F]">
                Datos guardados localmente en este navegador.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navegación móvil */}
      {openPanel === "mobile-nav" && (
        <nav
          id="mobile-nav"
          aria-label="Menú móvil"
          className="border-t border-white/15 bg-[#071F4A] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={closePanels}
                  className={({ isActive }) =>
                    `block rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-white/15 text-white"
                        : "text-[#CBE9FB]/85 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
