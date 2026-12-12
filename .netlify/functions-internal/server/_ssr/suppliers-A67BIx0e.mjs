import { i as __toESM } from "../_runtime.mjs";
import { a as money, c as quantity, n as dateTime, r as exportCSV } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { T as Plus, U as Download, h as ShoppingBag, o as Truck, q as CircleDollarSign, r as Wallet, u as Trash2, y as Search } from "../_libs/lucide-react.mjs";
import { _ as textValue, a as Modal, c as ProductOptions, d as SubmitButton, h as numberValue, o as PageHeading, r as Empty, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as storeQuery, r as useStoreAction } from "./queries-Da2GMkiP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/suppliers-A67BIx0e.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SuppliersPage() {
	const { data } = useSuspenseQuery(storeQuery());
	const action = useStoreAction();
	const [tab, setTab] = (0, import_react.useState)("suppliers");
	const [search, setSearch] = (0, import_react.useState)("");
	const [supplierModal, setSupplierModal] = (0, import_react.useState)(null);
	const [purchaseModal, setPurchaseModal] = (0, import_react.useState)(false);
	const [payPurchase, setPayPurchase] = (0, import_react.useState)(null);
	const [rows, setRows] = (0, import_react.useState)([{
		product_id: "",
		quantity: 1,
		price: 0
	}]);
	const filteredSuppliers = data.suppliers.filter((s) => !search.trim() || [
		s.name,
		s.phone,
		s.address
	].some((v) => v.toLowerCase().includes(search.toLowerCase())));
	const filteredPurchases = data.purchases.filter((p) => !search.trim() || p.supplier.toLowerCase().includes(search.toLowerCase()));
	const purchaseTotal = rows.reduce((sum, r) => sum + (r.product_id ? r.quantity * r.price : 0), 0);
	async function submitSupplier(e) {
		e.preventDefault();
		const f = new FormData(e.currentTarget);
		const id = supplierModal && supplierModal !== "new" ? supplierModal.id : "";
		try {
			await action.mutateAsync({
				action: "supplier",
				payload: {
					id,
					name: textValue(f, "name"),
					phone: textValue(f, "phone"),
					address: textValue(f, "address"),
					notes: textValue(f, "notes")
				}
			});
			setSupplierModal(null);
		} catch {}
	}
	async function submitPurchase(e) {
		e.preventDefault();
		const f = new FormData(e.currentTarget);
		const items = rows.filter((r) => r.product_id && r.quantity > 0);
		if (!items.length) {
			toast.error("Kamida bitta mahsulot tanlang");
			return;
		}
		const paid = numberValue(f, "paid");
		if (paid < 0 || paid > purchaseTotal) {
			toast.error("To‘lov summasi xarid summasidan oshmasligi kerak");
			return;
		}
		try {
			await action.mutateAsync({
				action: "purchase",
				payload: {
					supplier_id: textValue(f, "supplier_id"),
					items: items.map((i) => ({
						product_id: i.product_id,
						quantity: i.quantity,
						price: i.price
					})),
					paid,
					method: textValue(f, "method")
				}
			});
			setPurchaseModal(false);
			setRows([{
				product_id: "",
				quantity: 1,
				price: 0
			}]);
		} catch {}
	}
	async function submitSupplierPayment(e) {
		e.preventDefault();
		if (!payPurchase) return;
		const f = new FormData(e.currentTarget);
		try {
			await action.mutateAsync({
				action: "supplier_payment",
				payload: {
					purchase_id: payPurchase.id,
					amount: numberValue(f, "amount"),
					method: textValue(f, "method")
				}
			});
			setPayPurchase(null);
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHeading, {
			title: "Ta’minotchilar va xaridlar",
			subtitle: "Ta’minotchilar bazasi, kirim xaridlari va qarzdorlik nazorati.",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => exportCSV("xaridlar", filteredPurchases.map((p) => ({
						Taminotchi: p.supplier,
						Jami: p.total,
						Tolangan: p.paid,
						Qoldiq: p.total - p.paid,
						Sana: p.created_at
					}))),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Eksport"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setSupplierModal("new"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Ta’minotchi"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: () => {
						setRows([{
							product_id: "",
							quantity: 1,
							price: 0
						}]);
						setPurchaseModal(true);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Yangi xarid"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kpi-grid",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Ta’minotchilar", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [quantity(data.suppliers.length), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "ta" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Xaridlar soni", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon blue",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [quantity(data.purchases.length), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "ta" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Ta’minotchilarga qarz", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon amber",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleDollarSign, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(data.metrics.supplier_debt), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Bugungi to‘lovlar", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon violet",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(data.metrics.purchase_payments), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "filter-bar",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "segment",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					className: tab === "suppliers" ? "selected" : "",
					onClick: () => setTab("suppliers"),
					children: [
						"Ta’minotchilar (",
						data.suppliers.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					className: tab === "purchases" ? "selected" : "",
					onClick: () => setTab("purchases"),
					children: [
						"Xaridlar (",
						data.purchases.length,
						")"
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "search-field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					"aria-label": "Ta’minotchi qidirish",
					placeholder: "Ta’minotchi nomi yoki telefon…",
					value: search,
					onChange: (e) => setSearch(e.target.value)
				})]
			})]
		}),
		tab === "suppliers" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel",
			children: filteredSuppliers.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Ta’minotchi" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Telefon" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Manzil" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Qarzdorlik"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Amallar"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filteredSuppliers.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: s.name }), s.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "muted text-xs",
							children: s.notes
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: s.phone || "—" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "muted",
							children: s.address || "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: `numeric ${s.balance > 0 ? "warning-text" : "muted"}`,
							children: [money(s.balance), " so‘m"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setSupplierModal(s),
								children: "Tahrirlash"
							})
						})
					] }, s.id)) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Ta’minotchilar yo‘q",
				text: "Yangi ta’minotchi qo‘shing."
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel",
			children: filteredPurchases.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Ta’minotchi" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sana" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Jami"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "To‘langan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Qoldiq"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Amallar"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filteredPurchases.map((p) => {
						const rem = Math.max(0, p.total - p.paid);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.supplier }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "muted",
								children: dateTime(p.created_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "numeric",
								children: money(p.total)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "numeric positive",
								children: money(p.paid)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: `numeric ${rem > 0 ? "warning-text" : "muted"}`,
								children: money(rem)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "numeric",
								children: rem > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setPayPurchase(p),
									children: "To‘lash"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "badge",
									children: "To‘langan"
								})
							})
						] }, p.id);
					}) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Xaridlar yo‘q",
				text: "Ta’minotchilardan xarid kiritilganda zaxira avtomatik yangilanadi."
			})
		}),
		supplierModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: supplierModal === "new" ? "Yangi ta’minotchi" : "Ta’minotchini tahrirlash",
			open: true,
			onClose: () => setSupplierModal(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submitSupplier,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Nomi", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "name",
								defaultValue: supplierModal === "new" ? "" : supplierModal.name,
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Telefon", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "phone",
							type: "tel",
							defaultValue: supplierModal === "new" ? "" : supplierModal.phone
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Manzil", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "address",
							defaultValue: supplierModal === "new" ? "" : supplierModal.address
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Izoh", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								name: "notes",
								rows: 2,
								defaultValue: supplierModal === "new" ? "" : supplierModal.notes
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setSupplierModal(null),
						children: "Bekor qilish"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, { pending: action.isPending })]
				})]
			})
		}),
		purchaseModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: "Yangi xarid kirimi",
			open: true,
			onClose: () => setPurchaseModal(false),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submitPurchase,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Ta’minotchi", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								name: "supplier_id",
								required: true,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Ta’minotchini tanlang"
								}), data.suppliers.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s.id,
									children: s.name
								}, s.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "full space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Mahsulotlar"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									size: "sm",
									onClick: () => setRows([...rows, {
										product_id: "",
										quantity: 1,
										price: 0
									}]),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Qator qo‘shish"]
								})]
							}), rows.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-[1fr_1fr_36px] sm:grid-cols-[1fr_80px_110px_32px] gap-2 items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										className: "col-span-3 sm:col-span-1",
										"aria-label": "Mahsulot",
										value: row.product_id,
										onChange: (e) => {
											const p = data.products.find((x) => x.id === e.target.value);
											setRows(rows.map((r, i) => i === idx ? {
												...r,
												product_id: e.target.value,
												price: p ? p.purchase_price : r.price
											} : r));
										},
										required: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductOptions, { products: data.products })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										"aria-label": "Miqdor",
										type: "number",
										min: "0.001",
										step: "0.001",
										value: row.quantity,
										onChange: (e) => setRows(rows.map((r, i) => i === idx ? {
											...r,
											quantity: Number(e.target.value)
										} : r)),
										required: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										"aria-label": "Xarid narxi",
										type: "number",
										min: "0",
										step: "0.01",
										value: row.price,
										onChange: (e) => setRows(rows.map((r, i) => i === idx ? {
											...r,
											price: Number(e.target.value)
										} : r)),
										required: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "ghost",
										size: "icon",
										disabled: rows.length === 1,
										onClick: () => setRows(rows.filter((_, i) => i !== idx)),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
									})
								]
							}, idx))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "full payment-summary mb-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Jami xarid summasi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(purchaseTotal), " so‘m"] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Hozir to‘langan (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "paid",
							type: "number",
							min: "0",
							max: purchaseTotal,
							step: "0.01",
							defaultValue: 0
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["To‘lov turi", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "method",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "cash",
								children: "Naqd pul"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "card",
								children: "Plastik karta"
							})]
						})] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setPurchaseModal(false),
						children: "Bekor qilish"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
						pending: action.isPending,
						label: "Xaridni saqlash"
					})]
				})]
			})
		}),
		payPurchase && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: "Ta’minotchiga to‘lov",
			open: true,
			onClose: () => setPayPurchase(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submitSupplierPayment,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "payment-summary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: payPurchase.supplier }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(payPurchase.total - payPurchase.paid), " so‘m"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-grid",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["To‘lov summasi (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "amount",
							type: "number",
							min: "1",
							max: payPurchase.total - payPurchase.paid,
							step: "0.01",
							defaultValue: payPurchase.total - payPurchase.paid,
							required: true
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["To‘lov turi", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "method",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "cash",
								children: "Naqd pul"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "card",
								children: "Plastik karta"
							})]
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setPayPurchase(null),
							children: "Bekor qilish"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
							pending: action.isPending,
							label: "To‘lash"
						})]
					})
				]
			})
		})
	] });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "page",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuppliersPage, {})
});
//#endregion
export { SplitComponent as component };
