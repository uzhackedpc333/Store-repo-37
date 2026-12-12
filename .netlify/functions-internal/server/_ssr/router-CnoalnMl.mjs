import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CO7W_ubw.mjs";
import { o as pageHead } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, qt as redirect, v as createFileRoute, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as Route$15 } from "../_authenticated-BaJj0KjS.mjs";
import { i as Loading } from "./store.functions-DOl0KHWH.mjs";
import { a as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { n as storeQuery, t as ownerProfileQuery } from "./queries-Da2GMkiP.mjs";
import { t as Route$16 } from "./p._code-CUjR1RK2.mjs";
import { i as appearanceBootScript, r as Route$17 } from "./settings-DYirx6St.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-CnoalnMl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-Cca46BGI.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Sahifa topilmadi"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Siz qidirayotgan sahifa mavjud emas yoki ko‘chirilgan."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Bosh sahifaga qaytish"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "Sahifani yuklashda xatolik"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Kutilmagan xatolik yuz berdi. Qayta urinib ko‘ring yoki bosh sahifaga qayting."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Qayta urinish"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Bosh sahifa"
					})]
				})
			]
		})
	});
}
var Route$14 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "STORE CONTROL" },
			{
				name: "description",
				content: "STORE CONTROL — do‘kon boshqaruvi, ombor, savdo va moliya tizimi."
			},
			{
				property: "og:title",
				content: "STORE CONTROL"
			},
			{
				property: "og:description",
				content: "Do‘kon egasi uchun ichki savdo, ombor va moliya boshqaruv tizimi."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [{
			rel: "stylesheet",
			href: styles_default
		}, {
			rel: "icon",
			href: "/favicon.png",
			type: "image/png"
		}]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "uz",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: appearanceBootScript } }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$14.useRouteContext();
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
			if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
			router.invalidate();
			if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
		});
		return () => subscription.unsubscribe();
	}, [queryClient, router]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
			position: "top-right",
			richColors: true
		})]
	});
}
var $$splitComponentImporter$13 = () => import("./routes-Br-9JAhZ.mjs");
var Route$13 = createFileRoute("/")({
	head: () => pageHead("Kirish", "Do‘kon egasi uchun himoyalangan kirish."),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./change-password-KcBAU83U.mjs");
var Route$12 = createFileRoute("/change-password")({
	ssr: false,
	beforeLoad: async () => {
		const { data } = await supabase.auth.getUser();
		if (!data.user) throw redirect({ to: "/" });
		if (data.user.app_metadata["must_change_password"] === false) throw redirect({ to: "/dashboard" });
	},
	head: () => pageHead("Parolni yangilash", "Birinchi kirishda xavfsiz yangi parol belgilash."),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./audit-CdImNGQw.mjs");
var Route$11 = createFileRoute("/_authenticated/audit")({
	head: () => pageHead("Audit jurnali", "Tizimda bajarilgan barcha operatsiyalarning tarixi."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./dashboard-BAWoMR-o.mjs");
var Route$10 = createFileRoute("/_authenticated/dashboard")({
	head: () => pageHead("Boshqaruv paneli", "Do‘konning kunlik savdo, foyda va ombor ko‘rsatkichlari."),
	loader: async ({ context }) => {
		await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
	},
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./debts-D9_0EPMm.mjs");
var Route$9 = createFileRoute("/_authenticated/debts")({
	head: () => pageHead("Qarz Daftari", "Mijoz qarzi, olingan mahsulotlar, to‘lovlar tarixi va qarzni yopish."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./finance-IQftAOaY.mjs");
var Route$8 = createFileRoute("/_authenticated/finance")({
	head: () => pageHead("Moliya va kassa", "Naqd va karta qoldiqlari, xarajatlar va pul oqimlari."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./notifications-D0ymAoJF.mjs");
var Route$7 = createFileRoute("/_authenticated/notifications")({
	head: () => pageHead("Bildirishnomalar", "Kam qolgan va tugagan mahsulotlar bo‘yicha ogohlantirishlar."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./pos-DWDnkacO.mjs");
var Route$6 = createFileRoute("/_authenticated/pos")({
	head: () => pageHead("Savdo (POS)", "Skaner, savat, naqd/karta/qarz to‘lovlari va chek chop etish."),
	loader: async ({ context }) => {
		await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
	},
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./products-BnTzbdoH.mjs");
var Route$5 = createFileRoute("/_authenticated/products")({
	head: () => pageHead("Mahsulotlar", "Mahsulotlar katalogi, narxlar, shtrix kod va yorliqlar."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./reports-CfZKDENp.mjs");
var Route$4 = createFileRoute("/_authenticated/reports")({
	head: () => pageHead("Hisobotlar va tahlil", "Kunlik muhrlangan hisobotlar, foyda va eksportlar."),
	loader: async ({ context }) => {
		await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
	},
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./sales-CC8m2EBn.mjs");
var Route$3 = createFileRoute("/_authenticated/sales")({
	head: () => pageHead("Sotuvlar tarixi", "Barcha savdolar, cheklar va qaytarish operatsiyalari."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./scanner-t9NU9aHf.mjs");
var Route$2 = createFileRoute("/_authenticated/scanner")({
	head: () => pageHead("Skaner", "Kamera va shtrix/QR kod orqali mahsulotni tezkor aniqlash."),
	loader: async ({ context }) => {
		await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
	},
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./suppliers-A67BIx0e.mjs");
var Route$1 = createFileRoute("/_authenticated/suppliers")({
	head: () => pageHead("Ta’minotchilar va xaridlar", "Ta’minotchilar, tovar kirimi va to‘lovlar hisobi."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./warehouse-BNHvIHQW.mjs");
var Route = createFileRoute("/_authenticated/warehouse")({
	head: () => pageHead("Ombor", "Zaxira qoldiqlari, kirim-chiqim harakatlari va ogohlantirishlar."),
	loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$13.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$14
});
var AuthenticatedRoute = Route$15.update({
	id: "/_authenticated",
	getParentRoute: () => Route$14
});
var ChangePasswordRoute = Route$12.update({
	id: "/change-password",
	path: "/change-password",
	getParentRoute: () => Route$14
});
var AuthenticatedAuditRoute = Route$11.update({
	id: "/audit",
	path: "/audit",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedDashboardRoute = Route$10.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedDebtsRoute = Route$9.update({
	id: "/debts",
	path: "/debts",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedFinanceRoute = Route$8.update({
	id: "/finance",
	path: "/finance",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedNotificationsRoute = Route$7.update({
	id: "/notifications",
	path: "/notifications",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedPosRoute = Route$6.update({
	id: "/pos",
	path: "/pos",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedProductsRoute = Route$5.update({
	id: "/products",
	path: "/products",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedReportsRoute = Route$4.update({
	id: "/reports",
	path: "/reports",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedSalesRoute = Route$3.update({
	id: "/sales",
	path: "/sales",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedScannerRoute = Route$2.update({
	id: "/scanner",
	path: "/scanner",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedSettingsRoute = Route$17.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedSuppliersRoute = Route$1.update({
	id: "/suppliers",
	path: "/suppliers",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedWarehouseRoute = Route.update({
	id: "/warehouse",
	path: "/warehouse",
	getParentRoute: () => AuthenticatedRoute
});
var PCodeRoute = Route$16.update({
	id: "/p/$code",
	path: "/p/$code",
	getParentRoute: () => Route$14
});
var AuthenticatedRouteChildren = {
	AuthenticatedAuditRoute,
	AuthenticatedDashboardRoute,
	AuthenticatedDebtsRoute,
	AuthenticatedFinanceRoute,
	AuthenticatedNotificationsRoute,
	AuthenticatedPosRoute,
	AuthenticatedProductsRoute,
	AuthenticatedReportsRoute,
	AuthenticatedSalesRoute,
	AuthenticatedScannerRoute,
	AuthenticatedSettingsRoute,
	AuthenticatedSuppliersRoute,
	AuthenticatedWarehouseRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRoute: AuthenticatedRoute._addFileChildren(AuthenticatedRouteChildren),
	ChangePasswordRoute,
	PCodeRoute
};
var routeTree = Route$14._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient({ defaultOptions: { queries: {
		staleTime: 3e4,
		refetchOnWindowFocus: false
	} } });
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPendingMs: 400,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
