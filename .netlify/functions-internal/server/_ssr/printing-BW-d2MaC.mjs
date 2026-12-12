import { i as __toESM } from "../_runtime.mjs";
import { a as money, n as dateTime } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { w as Printer } from "../_libs/lucide-react.mjs";
import { c as require_react_dom } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { a as Modal, l as ProductThumb, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { n as productLink } from "./passport-B-NBkMFt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/printing-BW-d2MaC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
async function printStaged(root) {
	const deadline = Date.now() + 3e3;
	const ready = () => Array.from(root.querySelectorAll("img")).every((i) => i.getAttribute("src") && i.complete) && Array.from(root.querySelectorAll("svg.label-barcode")).every((v) => v.childElementCount > 0);
	while (!ready() && Date.now() < deadline) await new Promise((r) => setTimeout(r, 60));
	const clone = root.cloneNode(true);
	clone.classList.remove("print-staging");
	const frame = document.createElement("iframe");
	frame.setAttribute("aria-hidden", "true");
	frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
	document.body.appendChild(frame);
	const doc = frame.contentDocument;
	const styles = Array.from(document.querySelectorAll("link[rel=\"stylesheet\"],style")).map((n) => n.outerHTML).join("");
	doc.open();
	doc.write(`<!doctype html><html><head>${styles}</head><body>${clone.outerHTML}</body></html>`);
	doc.close();
	await new Promise((resolve) => {
		const links = Array.from(doc.querySelectorAll("link[rel=\"stylesheet\"]"));
		let left = links.length;
		if (!left) return resolve();
		const done = () => {
			if (--left <= 0) resolve();
		};
		links.forEach((l) => {
			l.onload = done;
			l.onerror = done;
		});
		setTimeout(resolve, 1500);
	});
	const imgs = Array.from(doc.images);
	await Promise.all(imgs.map((i) => i.complete ? null : new Promise((r) => {
		i.onload = r;
		i.onerror = r;
	})));
	frame.contentWindow.focus();
	frame.contentWindow.print();
	setTimeout(() => frame.remove(), 1e3);
}
function Codes({ product, qr, barcode }) {
	const [url, setUrl] = (0, import_react.useState)("");
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		let active = true;
		if (qr) import("../_libs/qrcode.mjs").then((n) => /* @__PURE__ */ __toESM(n.t())).then((m) => m.toDataURL(productLink(product.qr_id, {
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"SSR": true,
			"TSS_DEV_SERVER": "false",
			"TSS_DEV_SSR_STYLES_BASEPATH": "/",
			"TSS_DEV_SSR_STYLES_ENABLED": "true",
			"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
			"TSS_INLINE_CSS_ENABLED": "false",
			"TSS_ROUTER_BASEPATH": "",
			"TSS_SERVER_FN_BASE": "/_serverFn/",
			"VITE_PUBLIC_SITE_URL": "https://graceful-gnome-fd2150.netlify.app",
			"VITE_SUPABASE_PROJECT_ID": "xkbovyfgllyfgetnracz",
			"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_WROi-BAUWAcqGNNxKxJFIQ_i3l1w4md",
			"VITE_SUPABASE_URL": "https://xkbovyfgllyfgetnracz.supabase.co"
		}["VITE_PUBLIC_SITE_URL"] || (/^localhost$|^127\.0\.0\.1$/.test(window.location.hostname) || window.location.hostname.includes("id-preview--") ? "https://store37.lovable.app" : window.location.origin)), {
			margin: 1,
			width: 280,
			errorCorrectionLevel: "M"
		})).then((v) => {
			if (active) setUrl(v);
		});
		if (barcode) import("../_libs/jsbarcode.mjs").then((n) => /* @__PURE__ */ __toESM(n.t())).then((m) => {
			if (ref.current) m.default(ref.current, product.barcode, {
				format: "CODE128",
				displayValue: false,
				margin: 0,
				height: 44,
				width: 2
			});
		});
		return () => {
			active = false;
		};
	}, [
		product.qr_id,
		product.barcode,
		qr,
		barcode
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `label-codes ${qr && barcode ? "both" : "single"}`,
		children: [qr && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "label-qr-box",
			children: url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "label-qr",
				src: url,
				alt: "Mahsulot QR kodi"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "label-qr" })
		}), barcode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "label-barcode-box",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
				className: "label-barcode",
				ref,
				role: "img",
				"aria-label": "Mahsulot shtrix kodi"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "label-barcode-text",
				children: product.barcode
			})]
		})]
	});
}
function Label({ product, storeName, size, qr, barcode, image }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `label-preview size-${size}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "label-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "label-brand",
					children: storeName
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "label-sku",
					children: product.sku
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "label-main",
				children: [image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductThumb, { path: product.image_path }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "label-info",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "label-name",
						children: product.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "label-price-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "label-price",
							children: money(product.selling_price)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "label-unit",
							children: ["so‘m / ", product.unit.toLowerCase()]
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Codes, {
				product,
				qr,
				barcode
			})
		]
	});
}
function LabelDialog({ products, settings, onClose }) {
	const [size, setSize] = (0, import_react.useState)(settings.label_size);
	const [copies, setCopies] = (0, import_react.useState)(1);
	const [qr, setQr] = (0, import_react.useState)(true);
	const [barcode, setBarcode] = (0, import_react.useState)(true);
	const [image, setImage] = (0, import_react.useState)(false);
	const [printing, setPrinting] = (0, import_react.useState)(false);
	const first = products[0];
	const stage = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!printing) return;
		let alive = true;
		const t = setTimeout(() => {
			if (stage.current) printStaged(stage.current).finally(() => {
				if (alive) setPrinting(false);
			});
		}, 50);
		return () => {
			alive = false;
			clearTimeout(t);
		};
	}, [printing]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
		title: "Mahsulot yorlig‘i",
		open: true,
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "form-grid",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Yorliq o‘lchami", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: size,
						onChange: (e) => setSize(e.target.value),
						children: [
							"40x30",
							"50x30",
							"58x40",
							"60x40"
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: s,
							children: [s.replace("x", " × "), " mm"]
						}, s))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Nusxalar soni", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 1,
						max: 100,
						value: copies,
						onChange: (e) => setCopies(Math.min(100, Math.max(1, Number(e.target.value))))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "label-toggles full",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "checkbox-label",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: qr,
									onChange: (e) => setQr(e.target.checked)
								}), "QR kod"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "checkbox-label",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: barcode,
									onChange: (e) => setBarcode(e.target.checked)
								}), "Shtrix kod"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "checkbox-label",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: image,
									onChange: (e) => setImage(e.target.checked)
								}), "Mahsulot rasmi"]
							})
						]
					})
				]
			}),
			first && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "label-stage",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "label-stage-meta",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [size.replace("x", " × "), " mm · Termo yorliq"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "1 : 1 ko‘rinish" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					product: first,
					storeName: settings.name,
					size,
					qr,
					barcode,
					image
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "form-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onClose,
					children: "Yopish"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => setPrinting(true),
					disabled: printing || !qr && !barcode,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {}),
						products.length * copies,
						" ta yorliqni chop etish"
					]
				})]
			}),
			printing && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "print-region print-staging",
				ref: stage,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "label-sheet",
					children: products.flatMap((p) => Array.from({ length: copies }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						product: p,
						storeName: settings.name,
						size,
						qr,
						barcode,
						image
					}, `${p.id}-${i}`)))
				})
			}), document.body)
		]
	});
}
function ReceiptContent({ sale, settings }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "receipt-preview",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: settings.name }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: settings.address }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: settings.phone }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: sale.receipt }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: dateTime(sale.created_at) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: sale.items.map((i, n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
				i.name,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
				i.quantity,
				" × ",
				money(i.price)
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
				className: "numeric",
				children: money(i.quantity * i.price)
			})] }, n)) }) }),
			sale.discount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "receipt-payment",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chegirma" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: money(sale.discount) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "receipt-total",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "JAMI" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [money(sale.total), " so‘m"] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "receipt-payment",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Naqd" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: money(sale.cash) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "receipt-payment",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Karta" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: money(sale.card) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "receipt-payment",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Qarz" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: money(sale.debt) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Xaridingiz uchun rahmat!" })
		]
	});
}
function ReceiptDialog({ sale, settings, onClose }) {
	const [printing, setPrinting] = (0, import_react.useState)(false);
	const stage = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!printing) return;
		const t = setTimeout(() => {
			if (stage.current) printStaged(stage.current).finally(() => setPrinting(false));
		}, 50);
		return () => clearTimeout(t);
	}, [printing]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
		title: "Sotuv cheki",
		open: true,
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptContent, {
				sale,
				settings
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "form-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onClose,
					children: "Yopish"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => setPrinting(true),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {}), "Chekni chop etish"]
				})]
			}),
			printing && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "print-region print-staging",
				ref: stage,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptContent, {
					sale,
					settings
				})
			}), document.body)
		]
	});
}
//#endregion
export { ReceiptDialog as n, LabelDialog as t };
