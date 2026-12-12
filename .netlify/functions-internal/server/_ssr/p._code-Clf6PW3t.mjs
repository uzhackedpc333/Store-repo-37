import { i as __toESM } from "../_runtime.mjs";
import { a as money, c as quantity } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as useLanguage, r as setLanguage, t as LANGUAGES } from "./createSsrRpc-DsQpGYMn.mjs";
import { J as CircleCheck, K as CircleX, O as Package, S as RefreshCw } from "../_libs/lucide-react.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { t as availableStock } from "./passport-B-NBkMFt.mjs";
import { n as usePassportT, t as passportQuery } from "./p._code-BMeXZwmZ.mjs";
import { t as Route } from "./p._code-CUjR1RK2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/p._code-Clf6PW3t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PassportPage() {
	const { code } = Route.useParams();
	const { data: p, refetch, isFetching } = useSuspenseQuery(passportQuery(code));
	const [imageFailed, setImageFailed] = (0, import_react.useState)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	const lang = useLanguage();
	const t = usePassportT();
	const inStock = availableStock(p.stock);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "passport-page",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "passport-wrap",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "passport-header",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.store_name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("Mahsulot pasporti") })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					disabled: !ready,
					"aria-label": t("Til"),
					value: lang,
					onChange: (e) => {
						const next = LANGUAGES.find((l) => l.value === e.target.value);
						if (next) setLanguage(next.value);
					},
					children: LANGUAGES.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: l.value,
						children: l.label
					}, l.value))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "passport-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "passport-photo",
					children: p.imageUrl && !imageFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: p.imageUrl,
						alt: p.name,
						width: 560,
						height: 420,
						fetchPriority: "high",
						onError: () => setImageFailed(true)
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
						size: 72,
						"aria-label": p.name
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "passport-body",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "passport-sku",
							children: p.sku
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: p.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `passport-status ${inStock ? "available" : "unavailable"}`,
							children: [
								inStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { size: 18 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { size: 18 }),
								" ",
								t(inStock ? "Do‘konda mavjud" : "Hozircha qolmagan")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "passport-facts",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("Sotuv narxi") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								money(p.selling_price),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["so‘m / ", t(p.unit)] })
							] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("Qoldiq") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								"data-testid": "passport-stock",
								children: [
									quantity(Math.max(0, p.stock)),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: t(p.unit) })
								]
							})] })]
						}),
						p.description && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: t("Tavsif") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "passport-description",
							children: p.description
						})] }),
						(p.category || p.brand) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "passport-details",
							children: [p.category && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: t("Kategoriya") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: p.category })] }), p.brand && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: t("Brend") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: p.brand })] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "passport-refresh",
							disabled: isFetching,
							onClick: () => void refetch(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { size: 16 }), t("Ma’lumotlarni yangilash")]
						})
					]
				})]
			})]
		})
	});
}
//#endregion
export { PassportPage as component };
