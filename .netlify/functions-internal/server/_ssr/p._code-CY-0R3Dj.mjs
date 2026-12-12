import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { O as Package } from "../_libs/lucide-react.mjs";
import { n as usePassportT } from "./p._code-BMeXZwmZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/p._code-CY-0R3Dj.js
var import_jsx_runtime = require_jsx_runtime();
function MissingProduct() {
	const t = usePassportT();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "passport-page",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "passport-card passport-message",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { size: 48 }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: t("Mahsulot topilmadi") }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("Mahsulot olib tashlangan yoki QR havola noto‘g‘ri.") })
			]
		})
	});
}
//#endregion
export { MissingProduct as notFoundComponent };
