import { S as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { n as usePassportT } from "./p._code-BMeXZwmZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/p._code-DciqrFBV.js
var import_jsx_runtime = require_jsx_runtime();
function PassportError({ reset }) {
	const t = usePassportT();
	const router = useRouter();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "passport-page",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "passport-card passport-message",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: t("Ma’lumotlarni yuklab bo‘lmadi") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => {
					router.invalidate().then(reset);
				},
				children: t("Qayta urinish")
			})]
		})
	});
}
//#endregion
export { PassportError as errorComponent };
