import { i as __toESM } from "../_runtime.mjs";
import { a as money, c as quantity, i as localDate, n as dateTime, r as exportCSV } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { C as Receipt, O as Package, T as Plus, U as Download, at as ArrowRight, c as TrendingUp, ct as Activity, h as ShoppingBag, it as ArrowUpRight, k as PackageX, n as Warehouse, q as CircleDollarSign, r as Wallet, rt as Banknote, s as TriangleAlert, tt as Boxes } from "../_libs/lucide-react.mjs";
import { l as ProductThumb, n as DateControl, o as PageHeading, r as Empty, t as Button, u as StockBadge } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as storeQuery, t as ownerProfileQuery } from "./queries-Da2GMkiP.mjs";
import { n as SalesChart, t as PaymentChart } from "./charts-CvV4JU6Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-BAWoMR-o.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Dashboard() {
	const { data: profile } = useSuspenseQuery(ownerProfileQuery());
	const [date, setDate] = (0, import_react.useState)(localDate());
	const [daysOverride, setDaysOverride] = (0, import_react.useState)(null);
	const days = daysOverride ?? profile.preferences.default_period;
	const { data } = useSuspenseQuery(storeQuery(date, days));
	const m = data.metrics;
	const low = data.products.filter((p) => !p.archived && p.stock <= p.min_stock);
	const total = data.trend.reduce((s, d) => s + d.revenue, 0);
	const kpis = [
		{
			title: "Bugungi savdo",
			value: m.revenue,
			unit: "so‘m",
			icon: Banknote,
			color: "",
			foot: `${m.sale_count} ta sotuv`
		},
		{
			title: "Real pul tushumi",
			value: m.received,
			unit: "so‘m",
			icon: Wallet,
			color: "blue",
			foot: "Naqd va karta to‘lovlari"
		},
		{
			title: "Sotilgan mahsulotlar",
			value: m.sold_quantity,
			unit: "birlik",
			icon: ShoppingBag,
			color: "violet",
			foot: "Yakunlangan savdolar bo‘yicha"
		},
		{
			title: "Bugungi sof foyda",
			value: m.net_profit,
			unit: "so‘m",
			icon: TrendingUp,
			color: "amber",
			foot: "Xarajatlar chegirilgan"
		}
	];
	const secondary = [
		{
			title: "Mahsulot turlari",
			value: quantity(m.product_count),
			icon: Package
		},
		{
			title: "Ombordagi mahsulotlar",
			value: quantity(m.stock_quantity),
			icon: Boxes
		},
		{
			title: "Ombor xarid qiymati",
			value: money(m.stock_value) + " so‘m",
			icon: Warehouse
		},
		{
			title: "Jami qarzdorlik",
			value: money(m.outstanding_debt) + " so‘m",
			icon: CircleDollarSign
		},
		{
			title: "Bugungi xarajatlar",
			value: money(m.expenses) + " so‘m",
			icon: Wallet
		},
		{
			title: "Kam qolgan mahsulotlar",
			value: quantity(m.low_stock),
			icon: TriangleAlert
		},
		{
			title: "Tugagan mahsulotlar",
			value: quantity(m.out_of_stock),
			icon: PackageX
		},
		{
			title: "Bugungi sotuvlar",
			value: quantity(m.sale_count),
			icon: Receipt
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHeading, {
			title: "Boshqaruv paneli",
			subtitle: "Do‘koningizning bugungi holati — bir qarashda.",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateControl, {
					value: date,
					onChange: setDate
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => exportCSV("kunlik-hisobot", data.trend.map((d) => ({
						Sana: d.date,
						Savdo: d.revenue,
						Tushum: d.received,
						Xarajat: d.expenses,
						Foyda: d.net_profit
					}))),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Eksport"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/pos",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Yangi sotuv"]
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "kpi-grid",
			children: kpis.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel kpi",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-title",
						children: [k.title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `metric-icon ${k.color}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(k.icon, { size: 15 })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-value",
						children: [quantity(k.value), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: k.unit })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kpi-foot",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { size: 11 }), k.foot]
					})
				]
			}, k.title))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mini-metrics",
			children: secondary.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mini-metric",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mini-metric-label",
					children: k.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mini-metric-value",
					children: k.value
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(k.icon, {})]
			}, k.title))
		}),
		low.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "warning-banner",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { size: 20 }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [m.low_stock + m.out_of_stock, " ta mahsulotga e’tibor kerak"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				m.low_stock,
				" ta kam qolgan, ",
				m.out_of_stock,
				" ta mahsulot tugagan."
			] })] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/warehouse",
				children: ["Omborni ko‘rish ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { size: 12 })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "chart-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel-head",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Savdo dinamikasi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Daromad va xarajatlar taqqoslanishi" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "segment",
							children: [
								{
									n: 7,
									t: "Hafta"
								},
								{
									n: 30,
									t: "Oy"
								},
								{
									n: 90,
									t: "3 oy"
								}
							].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								className: days === v.n ? "selected" : "",
								onClick: () => setDaysOverride(v.n),
								children: v.t
							}, v.n))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "chart-summary",
						children: [money(total), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "chart-area",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SalesChart, { data: data.trend })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "chart-footer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "legend-dot" }), "Savdo tushumi"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "legend-dot blue" }), "Xarajatlar"] })]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel-head",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "To‘lovlar taqsimoti" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tanlangan kun bo‘yicha" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, {
							size: 15,
							className: "muted"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentChart, { metrics: m }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "payment-list",
						children: [
							{
								t: "Naqd pul",
								v: m.cash,
								c: ""
							},
							{
								t: "Plastik karta",
								v: m.card,
								c: "blue"
							},
							{
								t: "Qarzga savdo",
								v: m.new_debt,
								c: "amber"
							}
						].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `legend-dot ${v.c}` }), v.t] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(v.v), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })] })] }, v.t))
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dashboard-bottom",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "table-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "So‘nggi sotuvlar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/sales",
							children: ["Barchasini ko‘rish ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { size: 12 })]
						})]
					}),
					data.sales.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "table-wrap",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "data-table",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Chek raqami" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Vaqt" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "To‘lov turi" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "numeric",
									children: "Summa"
								})
							] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.sales.slice(0, 6).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "mono",
									children: s.receipt
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "muted",
									children: dateTime(s.created_at)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `badge ${s.status === "refunded" ? "refunded" : s.debt ? "debt" : s.card && s.cash ? "mixed" : s.card ? "card" : ""}`,
									children: s.status === "refunded" ? "Qaytarilgan" : s.debt ? "Qarz" : s.card && s.cash ? "Aralash" : s.card ? "Karta" : "Naqd"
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
								})
							] }, s.id)) })]
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
						title: "Hali sotuvlar yo‘q",
						text: "Yakunlangan sotuvlar shu yerda ko‘rinadi."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "table-footer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"So‘nggi ",
							Math.min(6, data.sales.length),
							" ta sotuv"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Asia/Tashkent" })]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "table-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Ko‘p sotilgan mahsulotlar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, {
						size: 15,
						className: "muted"
					})]
				}), data.best_sellers.length ? data.best_sellers.slice(0, 5).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "list-item",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rank",
							children: ["0", i + 1]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductThumb, { path: data.products.find((x) => x.id === p.id)?.image_path }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grow",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								quantity(p.quantity),
								" ",
								p.unit.toLowerCase(),
								" sotilgan"
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "list-value",
							children: [money(p.revenue), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "so‘m" })]
						})
					]
				}, p.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
					title: "Sotuv natijalari kutilmoqda",
					text: "Eng ko‘p sotilgan mahsulotlar savdolar asosida aniqlanadi."
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bottom-grid",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "table-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Zaxira ogohlantirishlari" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/warehouse",
						children: ["Barchasi ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { size: 12 })]
					})]
				}), low.length ? low.slice(0, 4).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "list-item",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductThumb, { path: p.image_path }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grow",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								quantity(p.stock),
								" / min. ",
								quantity(p.min_stock),
								" ",
								p.unit.toLowerCase()
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockBadge, { product: p })
					]
				}, p.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { title: "Zaxira bo‘yicha ogohlantirish yo‘q" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "table-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "So‘nggi ombor harakatlari" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/warehouse",
						children: ["Barchasi ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { size: 12 })]
					})]
				}), data.movements.length ? data.movements.slice(0, 4).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "list-item",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `metric-icon ${v.difference > 0 ? "" : "amber"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boxes, { size: 15 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grow",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: v.product }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								v.reason,
								" · ",
								dateTime(v.created_at)
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: v.difference > 0 ? "positive" : "muted",
							children: [
								v.difference > 0 ? "+" : "",
								quantity(v.difference),
								" ",
								v.unit.toLowerCase()
							]
						})
					]
				}, v.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { title: "Ombor harakatlari yo‘q" })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "page-footer",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "status-dot" }), "Ma’lumotlar haqiqiy operatsiyalar asosida"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "STORE CONTROL · UZS · Toshkent vaqti" })]
		})
	] });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "page",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dashboard, {})
});
//#endregion
export { SplitComponent as component };
