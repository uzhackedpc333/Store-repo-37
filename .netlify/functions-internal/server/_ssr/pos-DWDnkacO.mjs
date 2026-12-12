import { i as __toESM } from "../_runtime.mjs";
import { a as money, c as quantity, s as playScanBeep, t as cartQuantity } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { Q as Camera, T as Plus, W as CreditCard, b as ScanLine, j as Minus, m as ShoppingCart, t as X, u as Trash2, y as Search } from "../_libs/lucide-react.mjs";
import { _ as textValue, a as Modal, d as SubmitButton, l as ProductThumb, o as PageHeading, r as Empty, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { o as useQueryClient, r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as storeQuery, r as useStoreAction, t as ownerProfileQuery } from "./queries-Da2GMkiP.mjs";
import { n as ReceiptDialog } from "./printing-BW-d2MaC.mjs";
import { r as scannedProduct, t as CameraDialog } from "./scanner-DhxXMvgW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pos-DWDnkacO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function POS() {
	const { data } = useSuspenseQuery(storeQuery());
	const { data: profile } = useSuspenseQuery(ownerProfileQuery());
	const client = useQueryClient();
	const action = useStoreAction();
	const input = (0, import_react.useRef)(null);
	const searchRef = (0, import_react.useRef)(null);
	const [code, setCode] = (0, import_react.useState)("");
	const [search, setSearch] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [cart, setCart] = (0, import_react.useState)([]);
	const [discount, setDiscount] = (0, import_react.useState)(0);
	const [payment, setPayment] = (0, import_react.useState)(false);
	const [camera, setCamera] = (0, import_react.useState)(false);
	const [receipt, setReceipt] = (0, import_react.useState)(null);
	const [key, setKey] = (0, import_react.useState)(() => crypto.randomUUID());
	const [customerDialog, setCustomerDialog] = (0, import_react.useState)(false);
	const [customer, setCustomer] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("cash");
	const [cash, setCash] = (0, import_react.useState)(0);
	const [card, setCard] = (0, import_react.useState)(0);
	const items = cart.flatMap((i) => {
		const p = data.products.find((p) => p.id === i.product_id);
		return p ? [{
			...i,
			product: p
		}] : [];
	});
	const subtotal = items.reduce((s, i) => s + i.quantity * i.product.selling_price, 0);
	const effectiveDiscount = Math.min(discount, subtotal);
	const total = Math.max(0, subtotal - effectiveDiscount);
	const debt = Math.max(0, total - cash - card);
	const products = data.products.filter((p) => !p.archived && (!category || p.category_id === category) && [
		p.name,
		p.sku,
		p.barcode
	].some((v) => v.toLowerCase().includes(search.toLowerCase())));
	function add(id) {
		const p = data.products.find((p) => p.id === id);
		if (!p) return;
		try {
			const current = cart.find((i) => i.product_id === id)?.quantity ?? 0;
			const qty = cartQuantity(current, 1, p.stock);
			setCart((old) => old.some((i) => i.product_id === id) ? old.map((i) => i.product_id === id ? {
				...i,
				quantity: qty
			} : i) : [...old, {
				product_id: id,
				quantity: qty
			}]);
			toast.success(p.name + " savatga qo‘shildi");
			input.current?.focus();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Zaxira yetarli emas");
		}
	}
	function scan(value) {
		const p = scannedProduct(data.products, value);
		if (p) {
			if (profile.preferences.sound_on_scan) playScanBeep();
			add(p.id);
		} else toast.error("Mahsulot topilmadi");
		setCode("");
		input.current?.focus();
	}
	function openPayment() {
		if (!items.length) return;
		setMode("cash");
		setCash(total);
		setCard(0);
		setPayment(true);
	}
	function changeMode(value) {
		setMode(value);
		setCash(value === "cash" ? total : 0);
		setCard(value === "card" ? total : 0);
	}
	function changeQty(id, next) {
		const p = data.products.find((p) => p.id === id);
		if (!p) return;
		try {
			cartQuantity(0, next, p.stock);
			setCart((cart) => next === 0 ? cart.filter((i) => i.product_id !== id) : cart.map((i) => i.product_id === id ? {
				...i,
				quantity: next
			} : i));
		} catch {
			toast.error("Miqdor zaxiradan oshmasligi kerak");
		}
	}
	(0, import_react.useEffect)(() => {
		const handler = (e) => {
			if (e.key === "F2") {
				e.preventDefault();
				searchRef.current?.focus();
			}
			if (e.key === "F4") {
				e.preventDefault();
				openPayment();
			}
			if (e.key === "Escape") {
				setPayment(false);
				setCamera(false);
			}
			if (e.key === "Delete" && !(e.target instanceof HTMLInputElement) && cart.length && window.confirm("Oxirgi mahsulot savatdan olib tashlansinmi?")) setCart((c) => c.slice(0, -1));
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, [cart, total]);
	async function checkout(e) {
		e.preventDefault();
		if (cash < 0 || card < 0 || cash + card > total) {
			toast.error("To‘lov summasi noto‘g‘ri");
			return;
		}
		if (debt > 0 && !customer) {
			toast.error("Qarz uchun mijozni tanlang");
			return;
		}
		const f = new FormData(e.currentTarget);
		try {
			const result = await action.mutateAsync({
				action: "sale",
				payload: {
					key,
					items: cart,
					discount: effectiveDiscount,
					cash,
					card,
					customer_id: customer,
					due_date: textValue(f, "due_date")
				}
			});
			const refreshed = await client.fetchQuery({
				...storeQuery(),
				staleTime: 0
			});
			if (result && typeof result === "object" && !Array.isArray(result)) {
				const id = result["id"];
				const saved = refreshed.sales.find((s) => s.id === id);
				if (saved) setReceipt(saved);
			}
			setCart([]);
			setDiscount(0);
			setKey(crypto.randomUUID());
			setPayment(false);
			input.current?.focus();
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeading, {
			title: "Tezkor sotuv",
			subtitle: "Mahsulotni skanerlang, to‘lovni qabul qiling va savdoni yakunlang.",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				onClick: () => setCamera(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {}), "Kamera"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pos-layout",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "scan-field",
					onSubmit: (e) => {
						e.preventDefault();
						scan(code);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, { size: 22 }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: input,
							autoFocus: true,
							"aria-label": "Shtrix kod skaneri",
							placeholder: "Shtrix kod / QR kodni skanerlang…",
							value: code,
							onChange: (e) => setCode(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "ghost",
							size: "sm",
							children: "Enter"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "filter-bar",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "search-field",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: searchRef,
							"aria-label": "POS mahsulot qidirish",
							placeholder: "Mahsulot qidirish…",
							value: search,
							onChange: (e) => setSearch(e.target.value)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: category,
						"aria-label": "POS kategoriya",
						onChange: (e) => setCategory(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Barcha kategoriyalar"
						}), data.categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c.id,
							children: c.name
						}, c.id))]
					})]
				}),
				products.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "product-grid",
					children: products.slice(0, 60).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						className: "product-tile",
						disabled: p.stock === 0,
						onClick: () => add(p.id),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductThumb, { path: p.image_path }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "tile-price",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [money(p.selling_price), " so‘m"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
									quantity(p.stock),
									" ",
									p.unit.toLowerCase()
								] })]
							})
						]
					}, p.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
					title: "Mahsulotlar yo‘q",
					text: "Mahsulotlar bo‘limida mahsulot qo‘shing."
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel pos-cart",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cart-header",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { size: 18 }),
							"Savdo savati ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "badge",
								children: items.length
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							title: "Savatni tozalash",
							"aria-label": "Savatni tozalash",
							variant: "ghost",
							size: "icon",
							disabled: !items.length,
							onClick: () => {
								if (window.confirm("Savat tozalansinmi?")) setCart([]);
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "cart-items",
						children: items.length ? items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cart-line",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cart-product",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: i.product.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "muted text-xs mt-1",
									children: [
										money(i.product.selling_price),
										" so‘m / ",
										i.product.unit.toLowerCase()
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									title: "Olib tashlash",
									onClick: () => setCart((c) => c.filter((v) => v.product_id !== i.product_id)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cart-quantity",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "icon",
										"aria-label": `${i.product.name} miqdorini kamaytirish`,
										onClick: () => changeQty(i.product_id, Math.max(0, i.quantity - 1)),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										"aria-label": `${i.product.name} miqdori`,
										type: "number",
										min: 0,
										max: i.product.stock,
										step: "0.001",
										value: i.quantity,
										onChange: (e) => changeQty(i.product_id, Number(e.target.value))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "icon",
										"aria-label": `${i.product.name} miqdorini oshirish`,
										onClick: () => changeQty(i.product_id, i.quantity + 1),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(i.quantity * i.product.selling_price), " so‘m"] })
								]
							})]
						}, i.product_id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
							title: "Savat bo‘sh",
							text: "Mahsulot skanerlang yoki ro‘yxatdan tanlang."
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cart-totals",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mahsulotlar summasi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [money(subtotal), " so‘m"] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chegirma (so‘m)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								"aria-label": "Chegirma",
								type: "number",
								min: 0,
								max: subtotal,
								value: effectiveDiscount,
								onChange: (e) => setDiscount(Math.min(subtotal, Math.max(0, Number(e.target.value))))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grand-total",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Jami to‘lov" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									money(total),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })
								] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "cart-bottom",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: openPayment,
							disabled: !items.length,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, {}), "Sotuvni yakunlash"]
						})
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "shortcuts",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Enter" }), "Skanerlash"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "F2" }), "Qidirish"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "F4" }), "Yakunlash"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }), "Yopish"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Delete" }), "Olib tashlash"] })
			]
		}),
		camera && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraDialog, {
			onScan: scan,
			onClose: () => setCamera(false)
		}),
		" ",
		payment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: "To‘lovni qabul qilish",
			open: true,
			onClose: () => {
				if (!action.isPending) setPayment(false);
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: checkout,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "payment-summary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Jami summa" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(total), " so‘m"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "segment mb-5",
						children: [
							{
								v: "cash",
								t: "Naqd"
							},
							{
								v: "card",
								t: "Karta"
							},
							{
								v: "debt",
								t: "Qarz"
							},
							{
								v: "mixed",
								t: "Aralash"
							}
						].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							className: mode === v.v ? "selected" : "",
							onClick: () => changeMode(v.v),
							children: v.t
						}, v.v))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-grid",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Naqd pul (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								max: total,
								step: "0.01",
								value: cash,
								onChange: (e) => setCash(Number(e.target.value))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Karta to‘lovi (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								max: total,
								step: "0.01",
								value: card,
								onChange: (e) => setCard(Number(e.target.value))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "full",
								children: ["Mijoz", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Qarz mijozini tanlash",
									value: customer,
									onChange: (e) => setCustomer(e.target.value),
									required: debt > 0,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Mijozni tanlang"
									}), data.customers.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: c.id,
										children: [
											c.name,
											" · ",
											c.phone
										]
									}, c.id))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "link",
								onClick: () => setCustomerDialog(true),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Yangi mijoz"]
							}),
							debt > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["To‘lov muddati", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "due_date",
								type: "date"
							})] })
						]
					}),
					debt > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "warning-banner mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							"Qarz qoldig‘i: ",
							money(debt),
							" so‘m"
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setPayment(false),
							disabled: action.isPending,
							children: "Bekor qilish"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
							pending: action.isPending,
							label: "Sotuvni tasdiqlash"
						})]
					})
				]
			})
		}),
		customerDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: "Yangi mijoz",
			open: true,
			onClose: () => setCustomerDialog(false),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: async (e) => {
					e.preventDefault();
					const f = new FormData(e.currentTarget);
					try {
						const result = await action.mutateAsync({
							action: "customer",
							payload: {
								name: textValue(f, "name"),
								phone: textValue(f, "phone")
							}
						});
						if (result && typeof result === "object" && !Array.isArray(result) && typeof result["id"] === "string") setCustomer(result["id"]);
						setCustomerDialog(false);
					} catch {}
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-grid",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "full",
						children: ["Ism-familiya", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "name",
							required: true
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "full",
						children: ["Telefon", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "phone",
							type: "tel"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "form-actions",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, { pending: action.isPending })
				})]
			})
		}),
		receipt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptDialog, {
			sale: receipt,
			settings: data.settings,
			onClose: () => setReceipt(null)
		})
	] });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "page",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(POS, {})
});
//#endregion
export { SplitComponent as component };
