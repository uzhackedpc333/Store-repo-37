import { i as __toESM } from "../_runtime.mjs";
import { a as money, c as quantity, s as playScanBeep } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { $ as CameraOff, J as CircleCheck, Q as Camera, b as ScanLine, y as Search } from "../_libs/lucide-react.mjs";
import { a as Modal, o as PageHeading, s as ProductCell, t as Button, u as StockBadge } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as storeQuery, t as ownerProfileQuery } from "./queries-Da2GMkiP.mjs";
import { r as scanCode } from "./passport-B-NBkMFt.mjs";
import { i as DecodeHintType_default, r as BarcodeFormat_default } from "../_libs/@zxing/browser+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/scanner-DhxXMvgW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function scanHints() {
	return /* @__PURE__ */ new Map([[DecodeHintType_default.POSSIBLE_FORMATS, [
		BarcodeFormat_default.QR_CODE,
		BarcodeFormat_default.CODE_128,
		BarcodeFormat_default.EAN_13,
		BarcodeFormat_default.EAN_8,
		BarcodeFormat_default.UPC_A,
		BarcodeFormat_default.UPC_E,
		BarcodeFormat_default.CODE_39,
		BarcodeFormat_default.CODE_93,
		BarcodeFormat_default.ITF,
		BarcodeFormat_default.CODABAR,
		BarcodeFormat_default.DATA_MATRIX,
		BarcodeFormat_default.AZTEC,
		BarcodeFormat_default.PDF_417
	]], [DecodeHintType_default.TRY_HARDER, true]]);
}
function scannedProduct(products, value) {
	const code = scanCode(value);
	if (!code) return void 0;
	return products.find((p) => !p.archived && [
		p.barcode,
		p.qr_id,
		p.sku
	].includes(code));
}
var IDLE_BOX = {
	left: 18,
	top: 15,
	width: 64,
	height: 70
};
var NATIVE_FORMATS = [
	"qr_code",
	"ean_13",
	"ean_8",
	"upc_a",
	"upc_e",
	"code_128",
	"code_39",
	"code_93",
	"itf",
	"codabar",
	"data_matrix",
	"aztec",
	"pdf417"
];
/** Points are in video pixel space; returns the box as % of the visible (object-fit: cover) viewport. */
function computeReticle(video, points) {
	const vw = video.videoWidth, vh = video.videoHeight, cw = video.clientWidth, ch = video.clientHeight;
	if (!vw || !vh || !cw || !ch || !points.length) return null;
	const scale = Math.max(cw / vw, ch / vh);
	const ox = (vw * scale - cw) / 2, oy = (vh * scale - ch) / 2;
	const xs = points.map((p) => p.x * scale - ox), ys = points.map((p) => p.y * scale - oy);
	let minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
	const rawW = maxX - minX, rawH = maxY - minY;
	if (rawH < 28) {
		const h = Math.max(56, rawW * .4);
		const cy = (minY + maxY) / 2;
		minY = cy - h / 2;
		maxY = cy + h / 2;
	}
	const pad = Math.max(8, Math.min(rawW, Math.max(rawH, 28)) * .12);
	minX -= pad;
	minY -= pad;
	maxX += pad;
	maxY += pad;
	const w = Math.min(cw - 8, Math.max(72, maxX - minX)), h = Math.min(ch - 8, Math.max(56, maxY - minY));
	const left = Math.min(cw - w - 4, Math.max(4, minX)), top = Math.min(ch - h - 4, Math.max(4, minY));
	return {
		left: left / cw * 100,
		top: top / ch * 100,
		width: w / cw * 100,
		height: h / ch * 100
	};
}
async function createDecoder() {
	const Native = window.BarcodeDetector;
	if (Native) try {
		const supported = await Native.getSupportedFormats?.() ?? NATIVE_FORMATS;
		const formats = NATIVE_FORMATS.filter((f) => supported.includes(f));
		if (formats.includes("qr_code") && formats.includes("ean_13")) {
			const detector = new Native({ formats });
			return async (video) => {
				const [hit] = await detector.detect(video);
				return hit ? {
					text: hit.rawValue,
					points: hit.cornerPoints ?? []
				} : null;
			};
		}
	} catch {}
	const [{ HTMLCanvasElementLuminanceSource }, lib] = await Promise.all([import("../_libs/@zxing/browser+[...].mjs").then((n) => n.t), import("../_libs/@zxing/browser+[...].mjs").then((n) => n.n)]);
	const reader = new lib.MultiFormatReader();
	reader.setHints(scanHints());
	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	let band = false;
	return async (video) => {
		if (!ctx) return null;
		const vw = video.videoWidth, vh = video.videoHeight;
		band = !band;
		const sx = 0, sw = vw;
		const sy = band ? Math.round(vh * .3) : 0, sh = band ? Math.round(vh * .4) : vh;
		const k = band ? Math.min(2, 1600 / sw) : Math.min(1, 1280 / sw);
		canvas.width = Math.round(sw * k);
		canvas.height = Math.round(sh * k);
		ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
		try {
			const r = reader.decodeWithState(new lib.BinaryBitmap(new lib.HybridBinarizer(new HTMLCanvasElementLuminanceSource(canvas))));
			return {
				text: r.getText(),
				points: (r.getResultPoints() ?? []).map((p) => ({
					x: sx + p.getX() / k,
					y: sy + p.getY() / k
				}))
			};
		} catch {
			return null;
		}
	};
}
function CameraScanner({ onScan }) {
	const video = (0, import_react.useRef)(null);
	const callback = (0, import_react.useRef)(onScan);
	callback.current = onScan;
	const [error, setError] = (0, import_react.useState)("");
	const [lockedCode, setLockedCode] = (0, import_react.useState)("");
	const [phase, setPhase] = (0, import_react.useState)("idle");
	const [box, setBox] = (0, import_react.useState)(IDLE_BOX);
	(0, import_react.useEffect)(() => {
		let active = true;
		let busyUntil = 0;
		let stream = null;
		let loop = null;
		const timers = [];
		const last = {
			code: "",
			time: 0
		};
		const later = (fn, ms) => {
			timers.push(setTimeout(() => {
				if (active) fn();
			}, ms));
		};
		function found(text, points) {
			const now = Date.now();
			if (text === last.code && now - last.time < 1500) return;
			last.code = text;
			last.time = now;
			busyUntil = now + 1300;
			const el = video.current;
			const next = el ? computeReticle(el, points) : null;
			requestAnimationFrame(() => {
				if (!active) return;
				if (next) setBox(next);
				setLockedCode(text);
				setPhase("gliding");
			});
			later(() => setPhase("locked"), 300);
			later(() => callback.current(text), 520);
			later(() => {
				setBox(IDLE_BOX);
				setLockedCode("");
				setPhase("idle");
			}, 1250);
		}
		async function start() {
			try {
				if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
				const attempts = [
					{
						audio: false,
						video: {
							facingMode: { ideal: "environment" },
							width: { ideal: 1920 },
							height: { ideal: 1080 }
						}
					},
					{
						audio: false,
						video: { facingMode: "environment" }
					},
					{
						audio: false,
						video: true
					}
				];
				let lastError;
				for (const c of attempts) try {
					stream = await navigator.mediaDevices.getUserMedia(c);
					break;
				} catch (e) {
					lastError = e;
				}
				if (!stream) throw lastError;
				if (!active) {
					stream.getTracks().forEach((t) => t.stop());
					return;
				}
				const track = stream.getVideoTracks()[0];
				try {
					await track?.applyConstraints({ advanced: [{ focusMode: "continuous" }] });
				} catch {}
				const el = video.current;
				if (!el) return;
				el.srcObject = stream;
				await el.play().catch(() => void 0);
				const decode = await createDecoder();
				const tick = async () => {
					if (!active) return;
					if (Date.now() >= busyUntil && el.readyState >= 2 && el.videoWidth) {
						const hit = await decode(el).catch(() => null);
						if (hit && active) found(hit.text, hit.points);
					}
					if (active) loop = setTimeout(() => void tick(), 90);
				};
				tick();
			} catch (e) {
				if (!active) return;
				const name = e instanceof Error ? e.name : "";
				const inFrame = window.self !== window.top;
				setError(name === "NotAllowedError" ? inFrame ? "Kamera ruxsati bloklandi. Ilovani yangi oynada yoki telefonda oching va kameraga ruxsat bering." : "Kameraga ruxsat berilmadi. Brauzer sozlamalarida kamera ruxsatini yoqing." : name === "NotFoundError" ? "Kamera topilmadi." : "Kamera ochilmadi. Ilovani yangi oynada oching yoki kodni qo‘lda kiriting.");
			}
		}
		start();
		return () => {
			active = false;
			if (loop) clearTimeout(loop);
			timers.forEach(clearTimeout);
			stream?.getTracks().forEach((t) => t.stop());
		};
	}, []);
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "empty-state",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraOff, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			children: error
		})]
	});
	const locked = phase === "locked";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "scanner-viewport",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
			className: "camera-view",
			ref: video,
			muted: true,
			playsInline: true,
			autoPlay: true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "scanner-overlay",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `scanner-reticle ${phase}`,
				style: {
					left: `${box.left}%`,
					top: `${box.top}%`,
					width: `${box.width}%`,
					height: `${box.height}%`
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "scanner-corner tl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "scanner-corner tr" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "scanner-corner bl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "scanner-corner br" }),
					phase === "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "scanner-beam" })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `scanner-hint${locked ? " locked" : ""}`,
				children: locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { size: 13 }),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						translate: "no",
						children: lockedCode
					})
				] }) : phase === "gliding" ? "Kod aniqlandi…" : "QR yoki shtrix kodni ramkaga tuting"
			})]
		})]
	});
}
function ScannerPage() {
	const { data } = useSuspenseQuery(storeQuery());
	const { data: profile } = useSuspenseQuery(ownerProfileQuery());
	const [code, setCode] = (0, import_react.useState)("");
	const [camera, setCamera] = (0, import_react.useState)(false);
	const [product, setProduct] = (0, import_react.useState)(null);
	function identify(value) {
		const p = scannedProduct(data.products, value);
		if (p) {
			if (profile.preferences.sound_on_scan) playScanBeep();
			setProduct(p);
			setCode("");
			toast.success(p.name + " topildi");
		} else toast.error("Bu kod bo‘yicha mahsulot topilmadi");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeading, {
		title: "Skaner",
		subtitle: "Shtrix kod yoki QR orqali mahsulotni aniqlash."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "scanner-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "scan-field",
				onSubmit: (e) => {
					e.preventDefault();
					identify(code);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, { size: 23 }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						autoFocus: true,
						"aria-label": "Skaner kodi",
						placeholder: "Shtrix kod yoki QR identifikatorini kiriting…",
						value: code,
						onChange: (e) => setCode(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						size: "sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), "Topish"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				onClick: () => setCamera(!camera),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {}), camera ? "Kamerani yopish" : "Kamerada skanerlash"]
			}),
			camera && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraScanner, { onScan: identify })
			}),
			product && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel scanner-result",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductCell, { product }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(product.selling_price), " so‘m"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "muted mt-2",
						children: [
							quantity(product.stock),
							" ",
							product.unit.toLowerCase()
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockBadge, { product })
				]
			})
		]
	})] });
}
function CameraDialog({ onScan, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		title: "Kamera orqali skanerlash",
		open: true,
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraScanner, { onScan })
	});
}
//#endregion
export { ScannerPage as n, scannedProduct as r, CameraDialog as t };
