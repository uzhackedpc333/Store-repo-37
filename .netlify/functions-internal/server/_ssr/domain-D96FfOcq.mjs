//#region node_modules/.nitro/vite/services/ssr/assets/domain-D96FfOcq.js
var money = (value) => new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 0 }).format(Number(value) || 0);
var quantity = (value) => new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 3 }).format(Number(value) || 0);
var localDate = (date = /* @__PURE__ */ new Date()) => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Tashkent",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(date);
var dateTime = (value) => new Intl.DateTimeFormat("uz-UZ", {
	timeZone: "Asia/Tashkent",
	day: "2-digit",
	month: "short",
	hour: "2-digit",
	minute: "2-digit"
}).format(new Date(value));
var stockStatus = (stock, minimum) => stock === 0 ? "out" : stock <= minimum ? "low" : "ok";
var statusText = {
	out: "Tugagan",
	low: "Kam qolgan",
	ok: "Yetarli"
};
function cartQuantity(current, delta, stock) {
	const next = Math.round((current + delta) * 1e3) / 1e3;
	if (next < 0 || next > stock) throw new Error("Omborda yetarli mahsulot yo‘q");
	return next;
}
function exportCSV(name, rows) {
	if (!rows.length) return;
	const keys = Object.keys(rows[0] ?? {});
	const quote = (v) => "\"" + String(v ?? "").replace(/^[=+@-]/, "'$&").replaceAll("\"", "\"\"") + "\"";
	const csv = "﻿" + [keys.map(quote).join(","), ...rows.map((r) => keys.map((k) => quote(typeof r[k] === "object" ? JSON.stringify(r[k]) : r[k])).join(","))].join("\r\n");
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = name + ".csv";
	a.click();
	URL.revokeObjectURL(url);
}
function playScanBeep() {
	try {
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) return;
		const ctx = new Ctx();
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.value = 1100;
		gain.gain.value = .08;
		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start();
		osc.stop(ctx.currentTime + .08);
		osc.onended = () => {
			ctx.close().catch(() => {});
		};
	} catch {}
}
function pageHead(title, description) {
	return { meta: [
		{ title: `${title} · STORE CONTROL` },
		{
			name: "description",
			content: description
		},
		{
			property: "og:title",
			content: `${title} · STORE CONTROL`
		},
		{
			property: "og:description",
			content: description
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] };
}
//#endregion
export { money as a, quantity as c, localDate as i, statusText as l, dateTime as n, pageHead as o, exportCSV as r, playScanBeep as s, cartQuantity as t, stockStatus as u };
