import { o as pageHead } from "./domain-D96FfOcq.mjs";
import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Loading } from "./store.functions-DOl0KHWH.mjs";
import { n as storeQuery, t as ownerProfileQuery } from "./queries-Da2GMkiP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-DYirx6St.js
var FONT_SCALES = [
	.85,
	.92,
	1,
	1.1,
	1.2,
	1.3
];
var MIN_FONT_SCALE = .5;
function clampFontScale(n) {
	if (!Number.isFinite(n)) return 1;
	return Math.min(2, Math.max(MIN_FONT_SCALE, Math.round(n * 100) / 100));
}
var THEME_KEY = "sc-theme";
var FONT_KEY = "sc-font-scale";
function readAppearance() {
	if (typeof window === "undefined") return {
		theme: "dark",
		fontScale: 1
	};
	const theme = localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
	const n = Number(localStorage.getItem(FONT_KEY));
	return {
		theme,
		fontScale: n > 0 ? clampFontScale(n) : 1
	};
}
function applyAppearance(theme, fontScale) {
	localStorage.setItem(THEME_KEY, theme);
	localStorage.setItem(FONT_KEY, String(fontScale));
	const root = document.documentElement;
	root.classList.toggle("light", theme === "light");
	root.classList.toggle("dark", theme !== "light");
	previewFontScale(fontScale);
}
/** Applies a size without saving it, for the confirm-before-keep flow. */
function previewFontScale(fontScale) {
	document.documentElement.style.setProperty("--app-zoom", String(clampFontScale(fontScale)));
}
var appearanceBootScript = `try{var t=localStorage.getItem('${THEME_KEY}');var f=Number(localStorage.getItem('${FONT_KEY}'))||1;f=Math.min(2,Math.max(0.5,f));var l=localStorage.getItem('sc-lang');if(l)document.documentElement.lang=l;var r=document.documentElement;if(t==='light'){r.classList.add('light')}else{r.classList.add('dark')}r.style.setProperty('--app-zoom',String(f))}catch(e){}`;
var $$splitComponentImporter = () => import("./settings-D_eJDDdU.mjs");
var Route = createFileRoute("/_authenticated/settings")({
	head: () => pageHead("Sozlamalar va profil", "Do‘kon ma’lumotlari, kategoriyalar, profil va parol."),
	loader: async ({ context }) => {
		await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
	},
	pendingComponent: Loading,
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { applyAppearance as a, readAppearance as c, appearanceBootScript as i, MIN_FONT_SCALE as n, clampFontScale as o, Route as r, previewFontScale as s, FONT_SCALES as t };
