//#region node_modules/.nitro/vite/services/ssr/assets/passport-B-NBkMFt.js
function productLink(code, origin) {
	return new URL(`/p/${encodeURIComponent(code)}`, origin).href;
}
function scanCode(value) {
	const code = value.trim();
	if (!/^https?:\/\//i.test(code)) return code;
	try {
		const url = new URL(code);
		const match = /^\/p\/([^/]+)\/?$/.exec(url.pathname);
		return match?.[1] ? decodeURIComponent(match[1]) : "";
	} catch {
		return "";
	}
}
function availableStock(stock) {
	return stock > 0;
}
//#endregion
export { productLink as n, scanCode as r, availableStock as t };
