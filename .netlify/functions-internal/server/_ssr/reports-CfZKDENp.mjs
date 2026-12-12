import { i as __toESM } from "../_runtime.mjs";
import { a as money, c as quantity, i as localDate, r as exportCSV } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { J as CircleCheck, U as Download, _ as ShieldCheck, w as Printer } from "../_libs/lucide-react.mjs";
import { c as require_react_dom } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as DateControl, o as PageHeading, r as Empty, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as storeQuery, r as useStoreAction, t as ownerProfileQuery } from "./queries-Da2GMkiP.mjs";
import { t as Brand } from "./brand-BQu-y-j7.mjs";
import { n as SalesChart } from "./charts-CvV4JU6Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reports-CfZKDENp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
function ReportSheet({ metrics, storeName, confirmed }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "report-sheet",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "report-header",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Kunlik yakuniy hisobot" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "muted",
					children: [
						storeName,
						" · Sana: ",
						metrics.date,
						" · Asia/Tashkent"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [confirmed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "badge",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { size: 12 }), "Tasdiqlangan nusxa"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "report-section",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Savdo va tushum" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "report-values",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Jami savdo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.revenue), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Real pul tushumi (naqd + karta)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.received), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Naqd tushum" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.cash), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Karta tushumi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.card), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Yangi nasiya (qarz)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.new_debt), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Qarz to‘lovlari tushumi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.repayments), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chegirmalar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.discount), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Qaytarilgan savdolar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.refunds), " so‘m"] })] })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "report-section",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Foyda va xarajatlar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "report-values",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sotilgan tovar tannarxi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.cost), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Yalpi foyda" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "positive",
							children: [money(metrics.gross_profit), " so‘m"]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Xarajatlar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "negative",
							children: [money(metrics.expenses), " so‘m"]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sof foyda" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: metrics.net_profit >= 0 ? "positive" : "negative",
							children: [money(metrics.net_profit), " so‘m"]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ta’minotchilarga to‘lovlar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.purchase_payments), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sotuvlar soni" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [quantity(metrics.sale_count), " ta"] })] })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "report-section",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Kassa, qarz va ombor holati" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "report-values",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Naqd kassa qoldig‘i" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.cash_balance), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Karta qoldig‘i" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.card_balance), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mijozlar qarzdorligi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.outstanding_debt), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ta’minotchilarga qarz" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.supplier_debt), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ombor xarid qiymati" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(metrics.stock_value), " so‘m"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ombordagi zaxira" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [quantity(metrics.stock_quantity), " birlik"] })] })
					]
				})]
			})
		]
	});
}
function ReportsPage() {
	const { data: profile } = useSuspenseQuery(ownerProfileQuery());
	const [date, setDate] = (0, import_react.useState)(localDate());
	const [daysOverride, setDaysOverride] = (0, import_react.useState)(null);
	const days = daysOverride ?? profile.preferences.default_period;
	const [profitMode, setProfitMode] = (0, import_react.useState)(false);
	const [printing, setPrinting] = (0, import_react.useState)(false);
	const { data } = useSuspenseQuery(storeQuery(date, days));
	const action = useStoreAction();
	const saved = data.reports.find((r) => r.business_date === date);
	const activeMetrics = saved ? saved.snapshot : data.metrics;
	(0, import_react.useEffect)(() => {
		if (!printing) return;
		const t = setTimeout(() => {
			window.print();
			setPrinting(false);
		}, 250);
		return () => clearTimeout(t);
	}, [printing]);
	function confirmDay() {
		if (!window.confirm(`${date} sanasi uchun kunlik hisobotni saqlash va tasdiqlashni xohlaysizmi? Saqlangan tarixiy hisobot o‘zgartirilmaydi.`)) return;
		action.mutate({
			action: "report",
			payload: { date }
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHeading, {
			title: "Hisobotlar va tahlil",
			subtitle: "Kunlik yakuniy hisobotlar, foyda dinamikasi va saqlangan tarixiy nusxalar.",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateControl, {
					value: date,
					onChange: setDate
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => exportCSV(`hisobot-${date}`, data.trend.map((d) => ({
						Sana: d.date,
						Savdo: d.revenue,
						Tushum: d.received,
						Tannarx: d.cost,
						Xarajat: d.expenses,
						Yalpi_foyda: d.gross_profit,
						Sof_foyda: d.net_profit
					}))),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Eksport"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setPrinting(true),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {}), "Chop etish"]
				}),
				!saved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					disabled: action.isPending,
					onClick: confirmDay,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {}), "Kunni tasdiqlash"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel mb-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel-head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: profitMode ? "Sof foyda dinamikasi" : "Savdo dinamikasi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tanlangan davr bo‘yicha taqqoslash" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "segment",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							className: !profitMode ? "selected" : "",
							onClick: () => setProfitMode(false),
							children: "Savdo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							className: profitMode ? "selected" : "",
							onClick: () => setProfitMode(true),
							children: "Sof foyda"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "segment",
						children: [
							{
								n: 7,
								t: "7 kun"
							},
							{
								n: 30,
								t: "30 kun"
							},
							{
								n: 90,
								t: "90 kun"
							}
						].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							className: days === v.n ? "selected" : "",
							onClick: () => setDaysOverride(v.n),
							children: v.t
						}, v.n))
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "chart-area charts-tall",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SalesChart, {
					data: data.trend,
					profit: profitMode
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel panel-body mb-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSheet, {
				metrics: activeMetrics,
				storeName: data.settings.name,
				confirmed: Boolean(saved)
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "table-title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Saqlangan kunlik hisobotlar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "count-text",
					children: [data.reports.length, " ta nusxa"]
				})]
			}), data.reports.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sana" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Savdo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Tushum"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Xarajat"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Sof foyda"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Holat" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Ko‘rish"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.reports.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "mono",
							children: r.business_date
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: money(r.snapshot.revenue)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: money(r.snapshot.received)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: money(r.snapshot.expenses)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric positive",
							children: money(r.snapshot.net_profit)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "badge",
							children: r.confirmed ? "Tasdiqlangan" : "Saqlangan"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setDate(r.business_date),
								children: "Ochish"
							})
						})
					] }, r.id)) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Hali saqlangan kunlik hisobot yo‘q",
				text: "Yuqoridagi «Kunni tasdiqlash» tugmasi orqali o‘zgarmas kunlik nusxa saqlang."
			})]
		}),
		printing && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "print-region",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSheet, {
				metrics: activeMetrics,
				storeName: data.settings.name,
				confirmed: Boolean(saved)
			})
		}), document.body)
	] });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "page",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportsPage, {})
});
//#endregion
export { SplitComponent as component };
