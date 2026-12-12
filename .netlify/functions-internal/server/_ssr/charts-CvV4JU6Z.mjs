import { a as money } from "./domain-D96FfOcq.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as Area, c as Cell, i as XAxis, l as ResponsiveContainer, n as PieChart, o as CartesianGrid, r as YAxis, s as Pie, t as AreaChart, u as Tooltip } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/charts-CvV4JU6Z.js
var import_jsx_runtime = require_jsx_runtime();
function SalesChart({ data, profit = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
		width: "100%",
		height: "100%",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
			data,
			margin: {
				top: 10,
				right: 15,
				left: 4,
				bottom: 0
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: profit ? "profitFill" : "salesFill",
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "var(--primary)",
						stopOpacity: .18
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "var(--primary)",
						stopOpacity: 0
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
					vertical: false,
					stroke: "var(--chart-grid)",
					strokeDasharray: "3 5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
					dataKey: "date",
					tickFormatter: (v) => String(v).slice(5).replace("-", "."),
					axisLine: false,
					tickLine: false,
					tick: {
						fill: "var(--muted-foreground)",
						fontSize: 9
					},
					minTickGap: 30,
					dy: 9
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
					axisLine: false,
					tickLine: false,
					tick: {
						fill: "var(--muted-foreground)",
						fontSize: 9
					},
					width: 52,
					tickFormatter: (v) => v >= 1e6 ? `${v / 1e6} mln` : v >= 1e3 ? `${v / 1e3} ming` : String(v)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { content: ({ active, payload, label }) => active && payload?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chart-tooltip",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: label }), payload.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						p.name,
						": ",
						money(Number(p.value)),
						" so‘m"
					] }, String(p.dataKey)))]
				}) : null }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					type: "monotone",
					dataKey: profit ? "net_profit" : "revenue",
					name: profit ? "Sof foyda" : "Savdo",
					stroke: "var(--primary)",
					strokeWidth: 2,
					fill: `url(#${profit ? "profitFill" : "salesFill"})`,
					animationDuration: 500
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					type: "monotone",
					dataKey: "expenses",
					name: "Xarajatlar",
					stroke: "var(--info)",
					strokeWidth: 1.5,
					fill: "none",
					strokeDasharray: "4 4"
				})
			]
		})
	});
}
function PaymentChart({ metrics }) {
	const values = [
		{
			name: "Naqd",
			value: Math.max(0, metrics.cash),
			color: "var(--primary)"
		},
		{
			name: "Karta",
			value: Math.max(0, metrics.card),
			color: "var(--info)"
		},
		{
			name: "Qarz",
			value: Math.max(0, metrics.new_debt),
			color: "var(--warning)"
		}
	];
	const total = values.reduce((s, v) => s + v.value, 0);
	const data = total ? values : [{
		name: "Hozircha savdo yo‘q",
		value: 1,
		color: "var(--secondary)"
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "donut-wrap",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PieChart, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
				data,
				dataKey: "value",
				innerRadius: 61,
				outerRadius: 72,
				paddingAngle: total ? 4 : 0,
				stroke: "none",
				children: data.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: d.color }, d.name))
			}) })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "donut-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Jami savdo" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money(metrics.revenue) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "so‘m" })
			]
		})]
	});
}
//#endregion
export { SalesChart as n, PaymentChart as t };
