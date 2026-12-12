import { i as __toESM } from "./_runtime.mjs";
import { t as supabase } from "./_ssr/client-CO7W_ubw.mjs";
import { a as money, c as quantity } from "./_ssr/domain-D96FfOcq.mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link, g as Outlet, p as useLocation, x as useNavigate } from "./_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "./_libs/radix-ui__react-context+react.mjs";
import { t as Route } from "./_authenticated-BaJj0KjS.mjs";
import { o as useT } from "./_ssr/createSsrRpc-DsQpGYMn.mjs";
import { B as FileChartColumn, C as Receipt, I as LayoutDashboard, M as Menu, N as LogOut, O as Package, b as ScanLine, g as Shield, m as ShoppingCart, n as Warehouse, nt as Bell, o as Truck, p as Store, r as Wallet, v as Settings, y as Search, z as HandCoins } from "./_libs/lucide-react.mjs";
import { a as Modal, t as Button } from "./_ssr/store.functions-DOl0KHWH.mjs";
import { i as useQuery } from "./_libs/tanstack__react-query.mjs";
import { n as storeQuery, t as ownerProfileQuery } from "./_ssr/queries-Da2GMkiP.mjs";
import { t as Brand } from "./_ssr/brand-BQu-y-j7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_authenticated-QnpMZUhd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var primaryNav = [
	{
		to: "/dashboard",
		label: "Boshqaruv paneli",
		icon: LayoutDashboard
	},
	{
		to: "/pos",
		label: "Savdo",
		icon: ShoppingCart
	},
	{
		to: "/sales",
		label: "Sotuvlar",
		icon: Receipt
	},
	{
		to: "/debts",
		label: "Qarz Daftari",
		icon: HandCoins
	},
	{
		to: "/products",
		label: "Mahsulotlar",
		icon: Package
	},
	{
		to: "/warehouse",
		label: "Ombor",
		icon: Warehouse
	},
	{
		to: "/scanner",
		label: "Skaner",
		icon: ScanLine
	}
];
var secondaryNav = [
	{
		to: "/suppliers",
		label: "Ta’minotchilar",
		icon: Truck
	},
	{
		to: "/finance",
		label: "Moliya",
		icon: Wallet
	},
	{
		to: "/reports",
		label: "Hisobotlar",
		icon: FileChartColumn
	},
	{
		to: "/notifications",
		label: "Bildirishnomalar",
		icon: Bell
	},
	{
		to: "/audit",
		label: "Audit jurnali",
		icon: Shield
	},
	{
		to: "/settings",
		label: "Sozlamalar",
		icon: Settings
	}
];
var mobileNav = [
	{
		to: "/dashboard",
		label: "Boshqaruv",
		icon: LayoutDashboard
	},
	{
		to: "/pos",
		label: "Savdo",
		icon: ShoppingCart
	},
	{
		to: "/products",
		label: "Mahsulot",
		icon: Package
	},
	{
		to: "/warehouse",
		label: "Ombor",
		icon: Warehouse
	},
	{
		to: "/scanner",
		label: "Skaner",
		icon: ScanLine
	}
];
function Layout() {
	const { email, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	const { data: store } = useQuery(storeQuery());
	const { data: profile } = useQuery(ownerProfileQuery());
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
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
	const matchedProducts = q && store ? store.products.filter((p) => !p.archived && [
		p.name,
		p.sku,
		p.barcode
	].some((v) => v.toLowerCase().includes(q))).slice(0, 5) : [];
	const matchedCustomers = q && store ? store.customers.filter((c) => [c.name, c.phone].some((v) => v.toLowerCase().includes(q))).slice(0, 4) : [];
	const matchedSales = q && store ? store.sales.filter((s) => s.receipt.toLowerCase().includes(q)).slice(0, 4) : [];
	async function handleSignOut() {
		await queryClient.cancelQueries();
		queryClient.clear();
		await supabase.auth.signOut();
		await navigate({
			to: "/",
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `app-shell${compactTables ? " compact-tables" : ""}`,
		children: [
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sidebar-backdrop",
				onClick: () => setOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: `sidebar${open ? " open" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "store-switch",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shop-icon",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { size: 15 })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "truncate",
								children: storeName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "UZS · Toshkent" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "nav-label",
						children: t("ASOSIY")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", { children: [
						primaryNav.map(({ to, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to,
							className: "nav-item",
							activeProps: { className: "nav-item active" },
							onClick: () => setOpen(false),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}), t(label)]
						}, to)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "nav-divider" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "nav-label",
							children: t("BOSHQARUV")
						}),
						secondaryNav.map(({ to, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to,
							className: "nav-item",
							activeProps: { className: "nav-item active" },
							onClick: () => setOpen(false),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}),
								t(label),
								to === "/notifications" && unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "nav-badge",
									children: unread
								})
							]
						}, to))
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "owner",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "avatar",
								children: displayName.slice(0, 1).toUpperCase()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "truncate",
									children: displayName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
									className: "truncate block",
									children: email
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "icon",
								"aria-label": "Chiqish",
								onClick: handleSignOut,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "workspace",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "topbar",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "mobile-menu",
							variant: "ghost",
							size: "icon",
							"aria-label": "Menyu",
							onClick: () => setOpen(!open),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "breadcrumb",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: storeName }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "/" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(currentLabel) })
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "topbar-actions",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								className: "global-search",
								onClick: () => setSearchOpen(true),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { size: 14 }),
									" Tezkor qidiruv ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "search-key",
										children: "Ctrl+K"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "icon",
								className: "icon-notification",
								"aria-label": "Bildirishnomalar",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/notifications",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { size: 16 }), unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "notification-dot" })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "connection",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "status-dot" }), "Ulangan"]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "mobile-bottom",
				"aria-label": "Tezkor menyu",
				children: mobileNav.map(({ to, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to,
					activeProps: { className: "active" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}), t(label)]
				}, to))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
				title: "Tezkor qidiruv",
				open: searchOpen,
				onClose: () => {
					setSearchOpen(false);
					setQuery("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "search-field max-w-none w-full mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						autoFocus: true,
						"aria-label": "Tezkor qidiruv",
						placeholder: "Mahsulot, chek raqami yoki mijoz nomi…",
						value: query,
						onChange: (e) => setQuery(e.target.value)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "search-results",
					children: [
						!q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "form-note",
							children: "Mahsulot nomi, shtrix kod, mijoz yoki chek raqamini kiriting."
						}),
						q && !matchedProducts.length && !matchedCustomers.length && !matchedSales.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "form-note",
							children: "Hech narsa topilmadi."
						}),
						matchedProducts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "search-result",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								p.sku,
								" · ",
								quantity(p.stock),
								" ",
								p.unit.toLowerCase()
							] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									setSearchOpen(false);
									setQuery("");
									navigate({ to: "/products" });
								},
								children: [money(p.selling_price), " so‘m"]
							})]
						}, p.id)),
						matchedSales.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "search-result",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "mono",
								children: s.receipt
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: s.customer || "Oddiy mijoz" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									setSearchOpen(false);
									setQuery("");
									navigate({ to: "/sales" });
								},
								children: [money(s.total), " so‘m"]
							})]
						}, s.id)),
						matchedCustomers.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "search-result",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: c.phone || "Telefon ko‘rsatilmagan" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									setSearchOpen(false);
									setQuery("");
									navigate({ to: "/debts" });
								},
								children: [money(c.debt), " so‘m"]
							})]
						}, c.id))
					]
				})]
			})
		]
	});
}
//#endregion
export { Layout as component };
