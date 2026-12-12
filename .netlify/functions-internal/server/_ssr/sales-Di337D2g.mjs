import { i as __toESM } from "../_runtime.mjs";
import { a as money, c as quantity, n as dateTime, r as exportCSV } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { R as History, T as Plus, U as Download, i as Users, q as CircleDollarSign, rt as Banknote, u as Trash2, w as Printer, x as RotateCcw, y as Search } from "../_libs/lucide-react.mjs";
import { _ as textValue, a as Modal, d as SubmitButton, h as numberValue, o as PageHeading, r as Empty, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as storeQuery, r as useStoreAction } from "./queries-Da2GMkiP.mjs";
import { n as ReceiptDialog } from "./printing-BW-d2MaC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sales-Di337D2g.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function debtBalance(debt) {
	return Math.max(0, Math.round((debt.amount - debt.paid - debt.written_off) * 100) / 100);
}
function saleBadge(s) {
	if (s.status === "refunded") return {
		cls: "refunded",
		text: "Qaytarilgan"
	};
	if (s.debt > 0) return {
		cls: "debt",
		text: "Qarz"
	};
	if (s.card > 0 && s.cash > 0) return {
		cls: "mixed",
		text: "Aralash"
	};
	if (s.card > 0) return {
		cls: "card",
		text: "Karta"
	};
	return {
		cls: "",
		text: "Naqd"
	};
}
function SalesPage() {
	const { data } = useSuspenseQuery(storeQuery());
	const action = useStoreAction();
	const [search, setSearch] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("all");
	const [receipt, setReceipt] = (0, import_react.useState)(null);
	const filtered = data.sales.filter((s) => {
		if (status === "completed" && s.status !== "completed") return false;
		if (status === "refunded" && s.status !== "refunded") return false;
		if (status === "debt" && s.debt <= 0) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return s.receipt.toLowerCase().includes(q) || (s.customer ?? "").toLowerCase().includes(q);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeading, {
			title: "Sotuvlar tarixi",
			subtitle: "Yakunlangan cheklar, to‘lov tafsilotlari va qaytarish operatsiyalari.",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				onClick: () => exportCSV("sotuvlar", filtered.map((s) => ({
					Chek: s.receipt,
					Mijoz: s.customer ?? "",
					Jami: s.total,
					Chegirma: s.discount,
					Naqd: s.cash,
					Karta: s.card,
					Qarz: s.debt,
					Holat: s.status,
					Sana: s.created_at
				}))),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Eksport"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "filter-bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "search-field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Chek yoki mijoz qidirish",
						placeholder: "Chek raqami yoki mijoz nomi…",
						value: search,
						onChange: (e) => setSearch(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Sotuv holati",
					value: status,
					onChange: (e) => setStatus(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "Barcha sotuvlar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "completed",
							children: "Yakunlangan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "debt",
							children: "Qarzli"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "refunded",
							children: "Qaytarilgan"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "filter-spacer" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "count-text",
					children: [filtered.length, " ta sotuv"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel",
			children: filtered.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Chek" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Mijoz" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sana" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "To‘lov turi" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Jami"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Foyda"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Amallar"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.map((s) => {
						const b = saleBadge(s);
						const profit = s.status === "refunded" ? 0 : s.total - s.cost;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "mono",
								children: s.receipt
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: s.customer || /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "muted",
								children: "Naqd mijoz"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "muted",
								children: dateTime(s.created_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `badge ${b.cls}`,
								children: b.text
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "numeric",
								children: [
									money(s.total),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "muted",
										children: "so‘m"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: `numeric ${profit >= 0 ? "positive" : "negative"}`,
								children: money(profit)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "row-actions",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									title: "Chekni ko‘rish",
									"aria-label": `${s.receipt} cheki`,
									onClick: () => setReceipt(s),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {})
								}), s.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									title: "Qaytarish",
									"aria-label": `${s.receipt} qaytarish`,
									disabled: action.isPending,
									onClick: () => {
										if (window.confirm(`${s.receipt} sotuvini qaytarishni tasdiqlaysizmi? Zaxira tiklanadi.`)) action.mutate({
											action: "refund",
											payload: { id: s.id }
										});
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {})
								})]
							}) })
						] }, s.id);
					}) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Sotuvlar topilmadi",
				text: "Yakunlangan savdolar shu yerda aks etadi."
			})
		}),
		receipt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptDialog, {
			sale: receipt,
			settings: data.settings,
			onClose: () => setReceipt(null)
		})
	] });
}
function DebtsPage() {
	const { data } = useSuspenseQuery(storeQuery());
	const action = useStoreAction();
	const [tab, setTab] = (0, import_react.useState)("debts");
	const [search, setSearch] = (0, import_react.useState)("");
	const [repayDebt, setRepayDebt] = (0, import_react.useState)(null);
	const [historyDebt, setHistoryDebt] = (0, import_react.useState)(null);
	const [writeOffDebt, setWriteOffDebt] = (0, import_react.useState)(null);
	const [debtFilter, setDebtFilter] = (0, import_react.useState)("active");
	const [customerModal, setCustomerModal] = (0, import_react.useState)(null);
	const activeDebts = data.debts.filter((d) => debtBalance(d) > 0);
	const filteredDebts = data.debts.filter((d) => {
		const balance = debtBalance(d);
		if (debtFilter === "active" && balance <= 0) return false;
		if (debtFilter === "closed" && balance > 0) return false;
		if (debtFilter === "overdue" && !(balance > 0 && d.due_date && d.due_date < data.metrics.date)) return false;
		const q = search.trim().toLowerCase();
		return !q || [
			d.customer,
			d.phone,
			d.receipt,
			...d.items.map((i) => i.name)
		].some((v) => v.toLowerCase().includes(q));
	});
	const filteredCustomers = data.customers.filter((c) => !search.trim() || [
		c.name,
		c.phone,
		c.address
	].some((v) => v.toLowerCase().includes(search.toLowerCase())));
	async function submitRepayment(e) {
		e.preventDefault();
		if (!repayDebt) return;
		const f = new FormData(e.currentTarget);
		try {
			await action.mutateAsync({
				action: "repayment",
				payload: {
					debt_id: repayDebt.id,
					amount: numberValue(f, "amount"),
					method: textValue(f, "method")
				}
			});
			setRepayDebt(null);
		} catch {}
	}
	async function submitCustomer(e) {
		e.preventDefault();
		const f = new FormData(e.currentTarget);
		const id = customerModal && customerModal !== "new" ? customerModal.id : "";
		try {
			await action.mutateAsync({
				action: "customer",
				payload: {
					id,
					name: textValue(f, "name"),
					phone: textValue(f, "phone"),
					address: textValue(f, "address"),
					notes: textValue(f, "notes")
				}
			});
			setCustomerModal(null);
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHeading, {
			title: "Qarz Daftari",
			subtitle: "Nasiya savdolar va mijozlar hisobi.",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				onClick: () => exportCSV("qarz-daftari", filteredDebts.map((d) => ({
					Mijoz: d.customer,
					Telefon: d.phone,
					Chek: d.receipt,
					Mahsulotlar: d.items.map((i) => `${i.name}: ${i.quantity} ${i.unit}`).join("; "),
					Qarz: d.amount,
					Tolangan: d.paid,
					Kechirilgan: d.written_off,
					Qoldiq: debtBalance(d),
					Muddat: d.due_date ?? ""
				}))),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Eksport"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				onClick: () => setCustomerModal("new"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Yangi mijoz"]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kpi-grid",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Jami qarzdorlik", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon amber",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleDollarSign, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(data.metrics.outstanding_debt), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Faol qarz yozuvlari", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon blue",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [quantity(activeDebts.length), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "ta" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Bugungi qarz to‘lovlari", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(data.metrics.repayments), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Mijozlar soni", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon violet",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [quantity(data.customers.length), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "nafar" })]
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "filter-bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "segment",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						className: tab === "debts" ? "selected" : "",
						onClick: () => setTab("debts"),
						children: [
							"Qarzlar (",
							data.debts.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						className: tab === "customers" ? "selected" : "",
						onClick: () => setTab("customers"),
						children: [
							"Mijozlar (",
							data.customers.length,
							")"
						]
					})]
				}),
				tab === "debts" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Qarz holati",
					value: debtFilter,
					onChange: (e) => setDebtFilter(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "active",
							children: "Faol qarzlar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "overdue",
							children: "Muddati o‘tgan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "closed",
							children: "Yopilgan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "Barcha yozuvlar"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "search-field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Mijoz yoki chek qidirish",
						placeholder: "Mijoz, telefon, mahsulot yoki chek…",
						value: search,
						onChange: (e) => setSearch(e.target.value)
					})]
				})
			]
		}),
		tab === "debts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel",
			children: filteredDebts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Mijoz / chek" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Olingan mahsulotlar" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Jami qarz"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "To‘langan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Qoldiq (so‘m)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Muddat / holat" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Amallar"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filteredDebts.map((d) => {
						const rem = debtBalance(d);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.customer }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "muted text-xs",
									children: d.phone
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mono muted mt-2",
									children: d.receipt
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "debt-items",
								children: d.items.map((i, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: i.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "muted",
									children: [
										" · ",
										quantity(i.quantity),
										" ",
										i.unit.toLowerCase()
									]
								})] }, index))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "numeric",
								children: money(d.amount)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "numeric positive",
								children: money(d.paid)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: `numeric ${rem > 0 ? "warning-text" : "muted"}`,
								children: money(rem)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "muted",
								children: d.due_date || "—"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `badge mt-2 ${rem > 0 ? "debt" : ""}`,
								children: d.sale_status === "refunded" ? "Qaytarilgan" : rem > 0 ? "Faol" : d.written_off > 0 ? "Kechirilgan" : "To‘langan"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "row-actions",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									title: "Qarz tafsilotlari",
									"aria-label": `${d.receipt} tafsilotlari`,
									onClick: () => setHistoryDebt(d),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {})
								}), rem > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "outline",
									title: "To‘lov qabul qilish",
									"aria-label": `${d.receipt} to‘lov`,
									onClick: () => setRepayDebt(d),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									title: "Qarzni o‘chirish",
									"aria-label": `${d.receipt} qarzni o‘chirish`,
									onClick: () => setWriteOffDebt(d),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
								})] })]
							}) })
						] }, d.id);
					}) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Qarz yozuvlari yo‘q",
				text: "Nasiyaga sotuv qilinganda shu yerda ko‘rinadi."
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel",
			children: filteredCustomers.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Mijoz" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Telefon" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Manzil" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Qarz qoldig‘i"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Amallar"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filteredCustomers.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c.name }), c.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "muted text-xs",
							children: c.notes
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: c.phone || "—" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "muted",
							children: c.address || "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: `numeric ${c.debt > 0 ? "warning-text" : "muted"}`,
							children: [money(c.debt), " so‘m"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setCustomerModal(c),
								children: "Tahrirlash"
							})
						})
					] }, c.id)) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Mijozlar yo‘q",
				text: "Yangi mijoz qo‘shing."
			})
		}),
		repayDebt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: "Qarz to‘lovini qabul qilish",
			open: true,
			onClose: () => setRepayDebt(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submitRepayment,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "payment-summary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							repayDebt.customer,
							" · ",
							repayDebt.receipt
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(debtBalance(repayDebt)), " so‘m"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-grid",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["To‘lov summasi (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "amount",
							type: "number",
							min: "0.01",
							max: debtBalance(repayDebt),
							step: "0.01",
							defaultValue: debtBalance(repayDebt),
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
							onClick: () => setRepayDebt(null),
							children: "Bekor qilish"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
							pending: action.isPending,
							label: "Qabul qilish"
						})]
					})
				]
			})
		}),
		historyDebt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
			title: `${historyDebt.customer} — qarz tafsilotlari`,
			open: true,
			onClose: () => setHistoryDebt(null),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "payment-summary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: historyDebt.receipt }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(debtBalance(historyDebt)), " so‘m qoldiq"] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "form-note mb-4",
					children: [
						dateTime(historyDebt.created_at),
						historyDebt.due_date && ` · Muddat: ${historyDebt.due_date}`,
						historyDebt.notes && ` · ${historyDebt.notes}`
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "table-wrap mb-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "data-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Olingan mahsulot" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "numeric",
								children: "Miqdor"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "numeric",
								children: "Narx"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "numeric",
								children: "Jami (so‘m)"
							})
						] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: historyDebt.items.map((i, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: i.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "numeric",
								children: [
									quantity(i.quantity),
									" ",
									i.unit
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "numeric",
								children: money(i.price)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "numeric",
								children: money(i.price * i.quantity)
							})
						] }, index)) })]
					})
				}),
				historyDebt.written_off > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "form-note mb-4",
					children: [
						"Kechirilgan: ",
						money(historyDebt.written_off),
						" so‘m · ",
						historyDebt.write_off_reason,
						historyDebt.written_off_at && ` · ${dateTime(historyDebt.written_off_at)}`
					]
				}),
				historyDebt.payments.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "table-wrap",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "data-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sana" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Usul" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "numeric",
								children: "Summa"
							})
						] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: historyDebt.payments.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "muted",
								children: dateTime(p.created_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: p.method === "card" ? "Karta" : "Naqd" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "numeric positive",
								children: [money(p.amount), " so‘m"]
							})
						] }, i)) })]
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { title: "Hali to‘lovlar yo‘q" })
			]
		}),
		writeOffDebt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: "Qarzni o‘chirish",
			open: true,
			onClose: () => setWriteOffDebt(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: async (e) => {
					e.preventDefault();
					const f = new FormData(e.currentTarget);
					try {
						await action.mutateAsync({
							action: "debt_write_off",
							payload: {
								debt_id: writeOffDebt.id,
								reason: textValue(f, "reason")
							}
						});
						setWriteOffDebt(null);
					} catch {}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "payment-summary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: writeOffDebt.customer }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(debtBalance(writeOffDebt)), " so‘m"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "form-note mb-4",
						children: "Qarz qoldig‘i kechiriladi. Pul tushumi yozilmaydi; sotuv, to‘lovlar va o‘chirish tarixi saqlanadi."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Sabab", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						name: "reason",
						minLength: 3,
						maxLength: 500,
						required: true,
						rows: 3
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setWriteOffDebt(null),
							children: "Bekor qilish"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
							pending: action.isPending,
							label: "Qarzni kechirish"
						})]
					})
				]
			})
		}),
		customerModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: customerModal === "new" ? "Yangi mijoz" : "Mijozni tahrirlash",
			open: true,
			onClose: () => setCustomerModal(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submitCustomer,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Ism-familiya", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "name",
								defaultValue: customerModal === "new" ? "" : customerModal.name,
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Telefon", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "phone",
							type: "tel",
							defaultValue: customerModal === "new" ? "" : customerModal.phone
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Manzil", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "address",
							defaultValue: customerModal === "new" ? "" : customerModal.address
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Izoh", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								name: "notes",
								rows: 2,
								defaultValue: customerModal === "new" ? "" : customerModal.notes
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setCustomerModal(null),
						children: "Bekor qilish"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, { pending: action.isPending })]
				})]
			})
		})
	] });
}
//#endregion
export { SalesPage as n, DebtsPage as t };
