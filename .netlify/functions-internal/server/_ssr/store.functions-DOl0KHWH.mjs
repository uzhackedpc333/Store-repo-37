import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CO7W_ubw.mjs";
import { c as quantity, l as statusText, u as stockStatus } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { l as createServerFn } from "./createServerFn-yTfeHp1H.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-Dcy-eaQM.mjs";
import { n as createSsrRpc, o as useT } from "./createSsrRpc-DsQpGYMn.mjs";
import { a as number, c as string, i as json, n as _enum, o as object, r as boolean, s as record } from "../_libs/zod.mjs";
import { F as LoaderCircle, O as Package, et as CalendarDays, t as X } from "../_libs/lucide-react.mjs";
import { a as DialogOverlay$1, i as DialogDescription$1, l as Slot, n as DialogClose, o as DialogPortal$1, r as DialogContent$1, s as DialogTitle$1, t as Dialog$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store.functions-DOl0KHWH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
			destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
			outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
			secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-9 px-4 py-2",
			sm: "h-8 rounded-md px-3 text-xs",
			lg: "h-10 rounded-md px-8",
			icon: "h-9 w-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
var Dialog = Dialog$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-[calc(100vw-24px)] max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 rounded-xl border bg-background p-4 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:w-full sm:rounded-lg sm:p-6", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
function Empty({ title = "Hozircha ma’lumot yo‘q", text, children }) {
	const t = useT();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "empty-state",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t(title) }),
			text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t(text) }),
			children
		]
	});
}
function ProductThumb({ path }) {
	const [url, setUrl] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let active = true;
		setUrl("");
		if (path) supabase.storage.from("product-images").createSignedUrl(path, 1800).then(({ data }) => {
			if (active && data) setUrl(data.signedUrl);
		});
		return () => {
			active = false;
		};
	}, [path]);
	return url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "product-thumbnail",
		src: url,
		alt: "Mahsulot"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "product-thumbnail",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {})
	});
}
function ProductCell({ product }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "product-cell",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductThumb, { path: product.image_path }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: product.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
			product.sku,
			" · ",
			product.category || "Boshqa"
		] })] })]
	});
}
function StockBadge({ product }) {
	const status = stockStatus(product.stock, product.min_stock);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `badge ${status}`,
		children: statusText[status]
	});
}
function PageHeading({ title, subtitle, children }) {
	const t = useT();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "page-heading",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: t(title) }), subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t(subtitle) })] }), children && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "heading-actions",
			children
		})]
	});
}
function DateControl({ value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "date-control",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { size: 14 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			"aria-label": "Hisobot sanasi",
			type: "date",
			value,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function Modal({ title, open, onClose, children }) {
	const t = useT();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (v) => {
			if (!v) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90dvh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: t(title) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "sr-only",
					children: title
				}),
				children
			]
		})
	});
}
function SubmitButton({ pending, label = "Saqlash" }) {
	const t = useT();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "submit",
		disabled: pending,
		children: [pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "spinner" }), t(label)]
	});
}
function Loading() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "page",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "kpi-grid",
			children: [
				0,
				1,
				2,
				3
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "skeleton" }, i))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "skeleton skeleton-chart" })]
	});
}
var textValue = (form, key) => String(form.get(key) ?? "").trim();
var numberValue = (form, key) => Number(form.get(key) ?? 0);
function ProductOptions({ products }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
		value: "",
		children: "Mahsulotni tanlang"
	}), products.filter((p) => !p.archived).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
		value: p.id,
		children: [
			p.name,
			" (",
			quantity(p.stock),
			" ",
			p.unit.toLowerCase(),
			")"
		]
	}, p.id))] });
}
var getStore = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	date: string().regex(/^\d{4}-\d{2}-\d{2}$/),
	days: number().int().min(1).max(366)
})).handler(createSsrRpc("e76e76dde851df4da4c96d67892b88f66962d129e80049eb5c016f88d51a864c"));
var storeAction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	action: _enum([
		"product",
		"archive",
		"movement",
		"sale",
		"refund",
		"customer",
		"repayment",
		"debt_write_off",
		"expense",
		"other_income",
		"supplier",
		"purchase",
		"supplier_payment",
		"category",
		"settings",
		"read_notifications",
		"report"
	]),
	payload: record(string(), json())
})).handler(createSsrRpc("0f4db1cb3c43c282fe8f233c9b39bef5c32f8f3659e5c6ea4b43f99a995d203b"));
var changeOwnerPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	current: string().min(1),
	password: string().min(4, "Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak")
})).handler(createSsrRpc("afc6409e0e28003c871241688c6b3bb00eed73cd165f2eb5aca120757b064f55"));
var getOwnerProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("1c112564ec81250aa18380be0dcf23bd890907865253b8519686330081e526d6"));
var updateOwnerProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	display_name: string().trim().min(2).max(80),
	preferences: object({
		default_period: number().int().min(7).max(90),
		compact_tables: boolean(),
		sound_on_scan: boolean()
	})
})).handler(createSsrRpc("2c5a0db3d8e5a1259546039e67024a23b8f40f0836b39c4c553576e0d5ffd96e"));
//#endregion
export { textValue as _, Modal as a, ProductOptions as c, SubmitButton as d, changeOwnerPassword as f, storeAction as g, numberValue as h, Loading as i, ProductThumb as l, getStore as m, DateControl as n, PageHeading as o, getOwnerProfile as p, Empty as r, ProductCell as s, Button as t, StockBadge as u, updateOwnerProfile as v };
