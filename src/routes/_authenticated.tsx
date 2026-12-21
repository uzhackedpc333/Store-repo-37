import { createFileRoute, redirect, Outlet, Link, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard, ShoppingCart, Receipt, HandCoins, Package, Warehouse, ScanLine,
  Truck, Wallet, FileBarChart2, Bell, Shield, Settings, LogOut, Menu, Search, Store, ClipboardList, Users, Sun, Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/store/brand";
import { Modal } from "@/components/store/common";
import { supabase } from "@/integrations/supabase/client";
import { orderNotificationsQuery, ownerProfileQuery, pendingSalesQuery, storeQuery } from "@/lib/store/queries";
import { money, quantity, dateTime } from "@/lib/store/domain";
import { LANGUAGES, setLanguage, useLanguage, useT } from "@/lib/store/i18n";
import { applyAppearance, readAppearance, readDashboardStyle } from "@/lib/store/appearance";

const primaryNav = [
  { to: "/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
  { to: "/pos", label: "Savdo", icon: ShoppingCart },
  { to: "/sales", label: "Sotuvlar", icon: Receipt },
  { to: "/debts", label: "Qarz Daftari", icon: HandCoins },
  { to: "/products", label: "Mahsulotlar", icon: Package },
  { to: "/warehouse", label: "Ombor", icon: Warehouse },
  { to: "/workers", label: "Ishchilar", icon: Users },
] as const;

const secondaryNav = [
  { to: "/suppliers", label: "Ta’minotchilar", icon: Truck },
  { to: "/finance", label: "Moliya", icon: Wallet },
  { to: "/reports", label: "Hisobotlar", icon: FileBarChart2 },
  { to: "/notifications", label: "Bildirishnomalar", icon: Bell },
  { to: "/audit", label: "Audit jurnali", icon: Shield },
  { to: "/worker-orders", label: "Yangi buyurtmalar", icon: ClipboardList },
  { to: "/settings", label: "Sozlamalar", icon: Settings },
] as const;

const mobileNav = [
  { to: "/dashboard", label: "Boshqaruv", icon: LayoutDashboard },
  { to: "/pos", label: "Savdo", icon: ShoppingCart },
  { to: "/products", label: "Mahsulot", icon: Package },
  { to: "/warehouse", label: "Ombor", icon: Warehouse },
] as const;

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // Local session read keeps navigation instant; the database re-checks ownership on every call.
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) throw redirect({ to: "/" });
    // Ishchi faqat /worker sahifasini ko'radi.
    if (user.app_metadata["store_role"] === "worker" && location.pathname !== "/worker") {
      throw redirect({ to: "/worker" });
    }
    if (user.app_metadata["must_change_password"] !== false) throw redirect({ to: "/change-password" });
    return { email: user.email ?? "" };
  },
  component: Layout,
});

function Layout() {
  const { email, queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data: store } = useQuery(storeQuery());
  const { data: profile } = useQuery(ownerProfileQuery());
  const { data: pending } = useQuery({ ...pendingSalesQuery(), enabled: pathname !== "/worker" });
  const { data: orderNotifs } = useQuery({ ...orderNotificationsQuery(), enabled: pathname !== "/worker" });
  const unreadOrders = orderNotifs?.filter((n) => !n.read_at).length ?? 0;
  const dashStyle = readDashboardStyle();
  const compact = dashStyle === 'compact';
  const visibleSecondary = compact ? secondaryNav.filter((n) => n.to !== '/suppliers' && n.to !== '/notifications' && n.to !== '/reports') : secondaryNav;
  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => (typeof window === "undefined" ? "dark" : readAppearance().theme));
  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    applyAppearance(next, readAppearance().fontScale);
    const root = document.documentElement;
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 420);
  }
  const lang = useLanguage();
  const langShort: Record<string, string> = { uz: 'UZ', 'uz-cyrl': 'ЎЗ', ru: 'RU', en: 'EN' };
  const totalUnread = (store?.metrics.unread ?? 0) + unreadOrders;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unread = store?.metrics.unread ?? 0;
  const displayName = profile?.display_name || "Do‘kon egasi";
  const storeName = store?.settings.name || "STORE CONTROL";
  const compactTables = Boolean(profile?.preferences.compact_tables);
  const allNav = [...primaryNav, ...secondaryNav];
  const t = useT();
  const currentLabel = allNav.find((n) => n.to === pathname)?.label ?? "Boshqaruv paneli";

  const q = query.trim().toLowerCase();
  const matchedProducts = q && store ? store.products.filter((p) => !p.archived && [p.name, p.sku, p.barcode].some((v) => v.toLowerCase().includes(q))).slice(0, 5) : [];
  const matchedCustomers = q && store ? store.customers.filter((c) => [c.name, c.phone].some((v) => v.toLowerCase().includes(q))).slice(0, 4) : [];
  const matchedSales = q && store ? store.sales.filter((s) => s.receipt.toLowerCase().includes(q)).slice(0, 4) : [];

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/", replace: true });
  }

  return (
    <div className={`app-shell${compactTables ? " compact-tables" : ""}`}>
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar${open ? " open" : ""}`}>
        <Brand />
        <div className="store-switch">
          <span className="shop-icon"><Store size={15} /></span>
          <div className="min-w-0">
            <strong className="truncate">{storeName}</strong>
            <small>UZS · Toshkent</small>
          </div>
        </div>
        <div className="nav-label">{t("ASOSIY")}</div>
        <nav>
          {primaryNav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="nav-item" activeProps={{ className: "nav-item active" }} onClick={() => setOpen(false)}>
              <Icon />{t(label)}
            </Link>
          ))}
          <div className="nav-divider" />
          <div className="nav-label">{t("BOSHQARUV")}</div>
          {visibleSecondary.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="nav-item" activeProps={{ className: "nav-item active" }} onClick={() => setOpen(false)}>
              <Icon />{t(label)}
              {to === "/notifications" && unread + unreadOrders > 0 && <span className="nav-badge">{unread + unreadOrders}</span>}
              {to === "/worker-orders" && pending && pending.length > 0 && <span className="nav-badge">{pending.length}</span>}
            </Link>
          ))}
        </nav>
        <div className="owner">
          <span className="avatar">{displayName.slice(0, 1).toUpperCase()}</span>
          <div className="min-w-0">
            <strong className="truncate">{displayName}</strong>
            <small className="truncate block">{email}</small>
          </div>
          <Button variant="ghost" size="icon" aria-label="Chiqish" onClick={handleSignOut}>
            <LogOut />
          </Button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button className="mobile-menu" variant="ghost" size="icon" aria-label="Menyu" onClick={() => setOpen(!open)}><Menu /></Button>
            <div className="breadcrumb">
              <span>{storeName}</span>
              <span>/</span>
              <span>{t(currentLabel)}</span>
            </div>
          </div>
          <div className="topbar-actions">
            <Button variant="outline" size="sm" className="global-search" onClick={() => setSearchOpen(true)}>
              <Search size={14} /> Tezkor qidiruv <span className="search-key">Ctrl+K</span>
            </Button>
            <div className="lang-wrap">
              <Button variant="outline" size="sm" className="lang-switch" onClick={() => setLangOpen((v) => !v)} aria-label="Tilni almashtirish" aria-expanded={langOpen} title={LANGUAGES.find((l) => l.value === lang)?.label}>
                {langShort[lang] ?? 'UZ'}
              </Button>
              {langOpen && (
                <>
                  <div className="bell-backdrop" onClick={() => setLangOpen(false)} />
                  <div className="lang-menu" role="menu" aria-label="Til tanlash">
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.value}
                        type="button"
                        role="menuitemradio"
                        aria-checked={l.value === lang}
                        className={`lang-item${l.value === lang ? ' selected' : ''}`}
                        onClick={() => { setLanguage(l.value); setLangOpen(false); }}
                      >
                        <span className="lang-short">{langShort[l.value]}</span>
                        <span>{l.label}</span>
                        {l.value === lang && <span className="lang-check">✓</span>}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="bell-wrap">
              <Button variant="ghost" size="icon" className="icon-notification" aria-label="Bildirishnomalar" aria-expanded={notifOpen} onClick={() => setNotifOpen((v) => !v)}>
                <Bell size={16} />
                {totalUnread > 0 && <span className="notification-dot" />}
                {totalUnread > 0 && <span className="bell-badge">{totalUnread}</span>}
              </Button>
              {notifOpen && (
                <>
                  <div className="bell-backdrop" onClick={() => setNotifOpen(false)} />
                  <div className="bell-panel" role="dialog" aria-label="Bildirishnomalar">
                    <div className="bell-panel-head">
                      <strong>Bildirishnomalar</strong>
                      <span className="muted text-xs">{totalUnread} ta o‘qilmagan</span>
                    </div>
                    <div className="bell-panel-body">
                      {orderNotifs && orderNotifs.filter((n) => !n.read_at).length > 0 && (
                        orderNotifs.filter((n) => !n.read_at).slice(0, 5).map((n) => (
                          <button key={n.id} type="button" className="bell-item" onClick={() => { setNotifOpen(false); navigate({ to: "/worker-orders" }); }}>
                            <strong>{n.receipt}</strong>
                            <small className="muted">{n.message}{n.worker_name ? ` · ${n.worker_name}` : ''}</small>
                          </button>
                        ))
                      )}
                      {store?.notifications.filter((n) => !n.read_at).slice(0, 5).map((n) => (
                        <button key={n.id} type="button" className="bell-item" onClick={() => { setNotifOpen(false); navigate({ to: "/notifications" }); }}>
                          <strong>{n.product}</strong>
                          <small className="muted">{n.message} · {dateTime(n.created_at)}</small>
                        </button>
                      ))}
                      {totalUnread === 0 && <p className="form-note">Yangi bildirishnomalar yo‘q.</p>}
                    </div>
                    <div className="bell-panel-foot">
                      <Button size="sm" variant="outline" onClick={() => { setNotifOpen(false); navigate({ to: "/notifications" }); }}>Barchasini ko‘rish</Button>
                    </div>
                  </div>
                </>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Qorong‘i mavzuga o‘tish" : "Yorug‘ mavzuga o‘tish"}
              title={theme === "light" ? "Qorong‘i mavzuga o‘tish" : "Yorug‘ mavzuga o‘tish"}
              aria-pressed={theme === "light"}
            >
              <span className="theme-icons" aria-hidden="true">
                <Sun className={`theme-icon sun${theme === "light" ? " on" : ""}`} />
                <Moon className={`theme-icon moon${theme === "dark" ? " on" : ""}`} />
              </span>
            </Button>
            <div className="connection" title="Ulangan"><span className="status-dot" /></div>
          </div>
        </header>
        <Outlet />
      </div>
      <nav className="mobile-bottom" aria-label="Tezkor menyu">
        {mobileNav.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} activeProps={{ className: "active" }}>
            <Icon />{t(label)}
          </Link>
        ))}
      </nav>
      <Modal title="Tezkor qidiruv" open={searchOpen} onClose={() => { setSearchOpen(false); setQuery(""); }}>
        <div className="search-field max-w-none w-full mb-3">
          <Search />
          <input autoFocus aria-label="Tezkor qidiruv" placeholder="Mahsulot, chek raqami yoki mijoz nomi…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="search-results">
          {!q && <p className="form-note">Mahsulot nomi, shtrix kod, mijoz yoki chek raqamini kiriting.</p>}
          {q && !matchedProducts.length && !matchedCustomers.length && !matchedSales.length && (
            <p className="form-note">Hech narsa topilmadi.</p>
          )}
          {matchedProducts.map((p) => (
            <div key={p.id} className="search-result">
              <div><strong>{p.name}</strong><small>{p.sku} · {quantity(p.stock)} {p.unit.toLowerCase()}</small></div>
              <Button size="sm" variant="ghost" onClick={() => { setSearchOpen(false); setQuery(""); navigate({ to: "/products" }); }}>{money(p.selling_price)} so‘m</Button>
            </div>
          ))}
          {matchedSales.map((s) => (
            <div key={s.id} className="search-result">
              <div><strong className="mono">{s.receipt}</strong><small>{s.customer || "Oddiy mijoz"}</small></div>
              <Button size="sm" variant="ghost" onClick={() => { setSearchOpen(false); setQuery(""); navigate({ to: "/sales" }); }}>{money(s.total)} so‘m</Button>
            </div>
          ))}
          {matchedCustomers.map((c) => (
            <div key={c.id} className="search-result">
              <div><strong>{c.name}</strong><small>{c.phone || "Telefon ko‘rsatilmagan"}</small></div>
              <Button size="sm" variant="ghost" onClick={() => { setSearchOpen(false); setQuery(""); navigate({ to: "/debts" }); }}>{money(c.debt)} so‘m</Button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
