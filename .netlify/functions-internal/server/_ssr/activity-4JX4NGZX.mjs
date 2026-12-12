import { i as __toESM } from "../_runtime.mjs";
import { c as quantity, n as dateTime } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { J as CircleCheck, V as Eye, Z as CheckCheck, at as ArrowRight, g as Shield, k as PackageX, nt as Bell, s as TriangleAlert, y as Search } from "../_libs/lucide-react.mjs";
import { a as Modal, o as PageHeading, r as Empty, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as storeQuery, r as useStoreAction } from "./queries-Da2GMkiP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/activity-4JX4NGZX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var actionLabel = {
	product: "Mahsulot saqlandi",
	archive: "Arxiv holati o‘zgardi",
	movement: "Ombor harakati",
	sale: "Sotuv yakunlandi",
	refund: "Sotuv qaytarildi",
	customer: "Mijoz saqlandi",
	repayment: "Qarz to‘lovi",
	expense: "Xarajat kiritildi",
	other_income: "Boshqa daromad",
	supplier: "Ta’minotchi saqlandi",
	purchase: "Xarid qabul qilindi",
	supplier_payment: "Ta’minotchiga to‘lov",
	category: "Kategoriya qo‘shildi",
	settings: "Sozlamalar yangilandi",
	read_notifications: "Bildirishnomalar o‘qildi",
	report: "Kunlik hisobot tasdiqlandi"
};
function NotificationsPage() {
	const { data } = useSuspenseQuery(storeQuery());
	const action = useStoreAction();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const unreadCount = data.notifications.filter((n) => !n.read_at).length;
	const items = data.notifications.filter((n) => {
		if (filter === "unread") return !n.read_at;
		if (filter === "out") return n.severity === "out";
		if (filter === "low") return n.severity === "low";
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHeading, {
			title: "Bildirishnomalar",
			subtitle: "Kam qolgan va tugagan mahsulotlar bo‘yicha avtomatik ogohlantirishlar.",
			children: [unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				disabled: action.isPending,
				onClick: () => action.mutate({
					action: "read_notifications",
					payload: {}
				}),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, {}),
					" Barchasini o‘qilgan qilish (",
					unreadCount,
					")"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/warehouse",
					children: ["Omborga o‘tish ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { size: 14 })]
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "filter-bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "segment",
					children: [
						{
							id: "all",
							label: "Barchasi"
						},
						{
							id: "unread",
							label: `O‘qilmagan (${unreadCount})`
						},
						{
							id: "out",
							label: "Tugagan"
						},
						{
							id: "low",
							label: "Kam qolgan"
						}
					].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: filter === tab.id ? "selected" : "",
						onClick: () => setFilter(tab.id),
						children: tab.label
					}, tab.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "filter-spacer" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "count-text",
					children: [items.length, " ta xabarnoma"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel notification-list",
			children: items.length ? items.map((n) => {
				const isOut = n.severity === "out";
				const isResolved = n.severity === "resolved";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `list-item${!n.read_at ? " notification-unread" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `notification-icon ${isOut ? "out" : isResolved ? "resolved" : ""}`,
							children: isOut ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageX, { size: 18 }) : isResolved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { size: 18 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { size: 18 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grow",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n.product }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								n.message,
								" · Joriy qoldiq: ",
								quantity(n.stock),
								" (min. ",
								quantity(n.min_stock),
								") · ",
								dateTime(n.created_at)
							] })]
						}),
						!n.read_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							disabled: action.isPending,
							onClick: () => action.mutate({
								action: "read_notifications",
								payload: { id: n.id }
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { size: 13 }), " O‘qildi"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "muted text-xs",
							children: "O‘qilgan"
						})
					]
				}, n.id);
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Bildirishnomalar yo‘q",
				text: "Zaxira chegarasiga yetgan mahsulotlar haqida ogohlantirishlar shu yerda ko‘rinadi."
			})
		})
	] });
}
function AuditPage() {
	const { data } = useSuspenseQuery(storeQuery());
	const [search, setSearch] = (0, import_react.useState)("");
	const [type, setType] = (0, import_react.useState)("all");
	const [selected, setSelected] = (0, import_react.useState)(null);
	const items = data.audit.filter((row) => {
		if (type !== "all" && row.action !== type) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return [
			actionLabel[row.action] ?? row.action,
			row.action,
			row.entity_id ?? ""
		].some((v) => v.toLowerCase().includes(q));
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeading, {
			title: "Audit jurnali",
			subtitle: "Tizimda bajarilgan barcha muhim amallarning o‘zgarmas tarixi."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "filter-bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "search-field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Audit qidiruvi",
						placeholder: "Amal yoki yozuv ID bo‘yicha qidirish…",
						value: search,
						onChange: (e) => setSearch(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Amal turi",
					value: type,
					onChange: (e) => setType(e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "Barcha amallar"
					}), Object.entries(actionLabel).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: k,
						children: v
					}, k))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "filter-spacer" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "count-text",
					children: [items.length, " ta yozuv"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "panel",
			children: items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amal" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Yozuv ID" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sana va vaqt" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Tafsilot"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: items.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "activity-label",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, {}), actionLabel[row.action] ?? row.action]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "mono muted",
							children: row.entity_id ? row.entity_id.slice(0, 8) : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "muted",
							children: dateTime(row.created_at)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "row-actions",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									"aria-label": "Tafsilotlarni ko‘rish",
									onClick: () => setSelected(row),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
								})
							})
						})
					] }, row.id)) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Audit yozuvlari topilmadi",
				text: "Savdo, ombor va moliya operatsiyalari avtomatik qayd etiladi."
			})
		}),
		selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			title: actionLabel[selected.action] ?? selected.action,
			open: true,
			onClose: () => setSelected(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-note",
						children: [
							"Vaqt: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: dateTime(selected.created_at) }),
							" · ID: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mono",
								children: selected.entity_id || "—"
							})
						]
					}),
					selected.before_data != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-1.5 text-xs text-muted-foreground",
						children: "Avvalgi holat"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "audit-json",
						children: JSON.stringify(selected.before_data, null, 2)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-1.5 text-xs text-muted-foreground",
						children: "Yangi holat / natija"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "audit-json",
						children: JSON.stringify(selected.after_data, null, 2)
					})] })
				]
			})
		})
	] });
}
//#endregion
export { NotificationsPage as n, AuditPage as t };
