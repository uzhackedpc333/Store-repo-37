import { i as __toESM } from "../_runtime.mjs";
import { a as money, n as dateTime, r as exportCSV } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { T as Plus, U as Download, W as CreditCard, c as TrendingUp, l as TrendingDown, r as Wallet, y as Search } from "../_libs/lucide-react.mjs";
import { _ as textValue, a as Modal, d as SubmitButton, h as numberValue, o as PageHeading, r as Empty, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as storeQuery, r as useStoreAction } from "./queries-Da2GMkiP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/finance-IQftAOaY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var kindLabel = {
	sale: "Savdo tushumi",
	repayment: "Qarz to‘lovi",
	other_income: "Boshqa daromad",
	expense: "Xarajat",
	purchase: "Ta’minotchi to‘lovi",
	refund: "Qaytarish"
};
function FinancePage() {
	const { data } = useSuspenseQuery(storeQuery());
	const action = useStoreAction();
	const [search, setSearch] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("all");
	const [method, setMethod] = (0, import_react.useState)("all");
	const [modal, setModal] = (0, import_react.useState)(null);
	const m = data.metrics;
	const filtered = data.transactions.filter((t) => {
		if (kind !== "all" && t.kind !== kind) return false;
		if (method !== "all" && t.method !== method) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return [
			t.description,
			t.category,
			kindLabel[t.kind] ?? t.kind
		].some((v) => v.toLowerCase().includes(q));
	});
	async function submitEntry(e) {
		e.preventDefault();
		if (!modal) return;
		const f = new FormData(e.currentTarget);
		try {
			await action.mutateAsync({
				action: modal,
				payload: {
					amount: numberValue(f, "amount"),
					method: textValue(f, "method"),
					category: textValue(f, "category") || "Boshqa",
					description: textValue(f, "description")
				}
			});
			setModal(null);
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHeading, {
			title: "Moliya va kassa",
			subtitle: "Naqd va karta qoldiqlari, xarajatlar va barcha pul harakatlari.",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => exportCSV("moliya", filtered.map((t) => ({
						Turi: kindLabel[t.kind] ?? t.kind,
						Kategoriya: t.category,
						Usul: t.method === "card" ? "Karta" : "Naqd",
						Summa: t.amount,
						Izoh: t.description,
						Sana: t.created_at
					}))),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Eksport"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setModal("other_income"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Boshqa daromad"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: () => setModal("expense"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Xarajat qo‘shish"]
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
						children: ["Naqd kassa qoldig‘i", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(m.cash_balance), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Karta qoldig‘i", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon blue",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(m.card_balance), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Bugungi xarajatlar", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon amber",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(m.expenses), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: ["Bugungi sof foyda", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "metric-icon violet",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { size: 15 })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [money(m.net_profit), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "filter-bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "search-field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Tranzaksiya qidirish",
						placeholder: "Izoh yoki kategoriya…",
						value: search,
						onChange: (e) => setSearch(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Operatsiya turi",
					value: kind,
					onChange: (e) => setKind(e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "Barcha turlar"
					}), Object.entries(kindLabel).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: k,
						children: v
					}, k))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "To‘lov usuli",
					value: method,
					onChange: (e) => setMethod(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "Naqd va karta"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "cash",
							children: "Naqd"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "card",
							children: "Karta"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "filter-spacer" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "count-text",
					children: [filtered.length, " ta operatsiya"]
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Turi" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Kategoriya" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Izoh" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Usul" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sana" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Summa"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `badge ${t.amount < 0 ? "refunded" : t.method === "card" ? "card" : ""}`,
							children: kindLabel[t.kind] ?? t.kind
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.category || "—" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "muted",
							children: t.description || "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.method === "card" ? "Karta" : "Naqd" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "muted",
							children: dateTime(t.created_at)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: `numeric ${t.amount >= 0 ? "positive" : "negative"}`,
							children: [
								t.amount > 0 ? "+" : "",
								money(t.amount),
								" so‘m"
							]
						})
					] }, t.id)) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Moliyaviy harakatlar yo‘q",
				text: "Savdo, xarajat va to‘lov operatsiyalari shu yerda ko‘rinadi."
			})
		}),
		modal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: modal === "expense" ? "Xarajat qo‘shish" : "Boshqa daromad qo‘shish",
			open: true,
			onClose: () => setModal(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submitEntry,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Summa (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "amount",
							type: "number",
							min: "1",
							step: "0.01",
							required: true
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
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Kategoriya", modal === "expense" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								name: "category",
								children: [data.settings.expense_categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c,
									children: c
								}, c)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Boshqa",
									children: "Boshqa"
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "category",
								defaultValue: "Boshqa daromad",
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Izoh", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								name: "description",
								rows: 2,
								placeholder: "Operatsiya tafsiloti…"
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setModal(null),
						children: "Bekor qilish"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, { pending: action.isPending })]
				})]
			})
		})
	] });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "page",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FinancePage, {})
});
//#endregion
export { SplitComponent as component };
