import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CO7W_ubw.mjs";
import { a as money, c as quantity, n as dateTime, r as exportCSV, u as stockStatus } from "./domain-D96FfOcq.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { E as Pencil, G as Copy, R as History, T as Plus, U as Download, X as ChevronLeft, Y as ChevronRight, ot as ArrowDownToLine, st as Archive, w as Printer, y as Search } from "../_libs/lucide-react.mjs";
import { _ as textValue, a as Modal, d as SubmitButton, h as numberValue, o as PageHeading, r as Empty, s as ProductCell, t as Button, u as StockBadge } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as storeQuery, r as useStoreAction } from "./queries-Da2GMkiP.mjs";
import { t as LabelDialog } from "./printing-BW-d2MaC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/products-BemsM7pI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProductEditor({ product, duplicate = false, data, onClose }) {
	const action = useStoreAction();
	const [uploading, setUploading] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		setUploading(true);
		try {
			let path = product?.image_path ?? "";
			const image = form.get("image");
			if (image instanceof File && image.size) {
				if (image.size > 5242880) throw new Error("Rasm 5 MB dan kichik bo‘lishi kerak");
				path = crypto.randomUUID() + "." + (image.name.split(".").pop() || "jpg");
				const { error } = await supabase.storage.from("product-images").upload(path, image);
				if (error) throw error;
			}
			let attributes;
			try {
				attributes = JSON.parse(textValue(form, "attributes") || "{}");
			} catch {
				throw new Error("Qo‘shimcha xususiyatlar noto‘g‘ri");
			}
			await action.mutateAsync({
				action: "product",
				payload: {
					id: duplicate ? "" : product?.id ?? "",
					name: textValue(form, "name"),
					category_id: textValue(form, "category_id"),
					supplier_id: textValue(form, "supplier_id"),
					brand: textValue(form, "brand"),
					description: textValue(form, "description"),
					image_path: path,
					purchase_price: numberValue(form, "purchase_price"),
					selling_price: numberValue(form, "selling_price"),
					stock: numberValue(form, "stock"),
					min_stock: numberValue(form, "min_stock"),
					unit: textValue(form, "unit"),
					attributes
				}
			});
			onClose();
		} catch (err) {
			if (!action.isError) toast.error(err instanceof Error ? err.message : "Saqlash amalga oshmadi");
		} finally {
			setUploading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		open: true,
		title: duplicate ? "Mahsulot nusxasi" : product ? "Mahsulotni tahrirlash" : "Yangi mahsulot",
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "form-grid",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "full",
						children: ["Mahsulot nomi", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "name",
							required: true,
							defaultValue: product ? product.name + (duplicate ? " — nusxa" : "") : "",
							placeholder: "Masalan, G‘isht"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Kategoriya", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						name: "category_id",
						defaultValue: product?.category_id ?? "",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Boshqa"
						}), data.categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c.id,
							children: c.name
						}, c.id))]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["O‘lchov birligi", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						name: "unit",
						defaultValue: product?.unit ?? "Dona",
						children: data.settings.units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: u }, u))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Xarid narxi (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "purchase_price",
						type: "number",
						min: 0,
						step: "0.01",
						defaultValue: product?.purchase_price ?? 0,
						required: true
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Sotuv narxi (so‘m)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "selling_price",
						type: "number",
						min: 0,
						step: "0.01",
						defaultValue: product?.selling_price ?? 0,
						required: true
					})] }),
					(!product || duplicate) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Boshlang‘ich zaxira", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "stock",
						type: "number",
						min: 0,
						step: "0.001",
						defaultValue: 0
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Minimal zaxira", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "min_stock",
						type: "number",
						min: 0,
						step: "0.001",
						defaultValue: product?.min_stock ?? data.settings.min_stock,
						required: true
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Brend", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "brand",
						defaultValue: product?.brand
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Ta’minotchi", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						name: "supplier_id",
						defaultValue: product?.supplier_id ?? "",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Tanlanmagan"
						}), data.suppliers.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s.id,
							children: s.name
						}, s.id))]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "full",
						children: ["Mahsulot rasmi", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "image",
							type: "file",
							accept: "image/png,image/jpeg,image/webp"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "full",
						children: ["Tavsif", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							name: "description",
							rows: 2,
							defaultValue: product?.description
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "full",
						children: ["Qo‘shimcha xususiyatlar (JSON)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							name: "attributes",
							rows: 2,
							defaultValue: JSON.stringify(product?.attributes ?? {})
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "form-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: onClose,
					children: "Bekor qilish"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, { pending: action.isPending || uploading })]
			})]
		})
	});
}
function MovementDialog({ product, onClose }) {
	const action = useStoreAction();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		title: "Ombor operatsiyasi",
		open: true,
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: async (e) => {
				e.preventDefault();
				const f = new FormData(e.currentTarget);
				try {
					await action.mutateAsync({
						action: "movement",
						payload: {
							product_id: product.id,
							quantity: numberValue(f, "quantity") * (textValue(f, "type") === "out" ? -1 : 1),
							reason: textValue(f, "reason")
						}
					});
					onClose();
				} catch {}
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "payment-summary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: product.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						quantity(product.stock),
						" ",
						product.unit.toLowerCase()
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-grid",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Operatsiya", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "type",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "in",
								children: "Kirim"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "out",
								children: "Chiqim"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Miqdor", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "quantity",
							type: "number",
							min: "0.001",
							step: "0.001",
							required: true
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "full",
							children: ["Sabab", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								name: "reason",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Zaxira to‘ldirish" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Ombor qayta hisobi" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Shikastlangan mahsulot" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Yo‘qotish" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Zaxira tuzatish" })
								]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "form-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						type: "button",
						onClick: onClose,
						children: "Bekor qilish"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, { pending: action.isPending })]
				})
			]
		})
	});
}
function ProductsPage({ inventory = false }) {
	const { data } = useSuspenseQuery(storeQuery());
	const action = useStoreAction();
	const [search, setSearch] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("active");
	const [page, setPage] = (0, import_react.useState)(0);
	const [editor, setEditor] = (0, import_react.useState)(null);
	const [movement, setMovement] = (0, import_react.useState)(null);
	const [labels, setLabels] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)([]);
	const [history, setHistory] = (0, import_react.useState)(null);
	const filtered = data.products.filter((p) => (status === "archived" ? p.archived : !p.archived) && (!category || p.category_id === category) && (![
		"low",
		"out",
		"ok"
	].includes(status) || stockStatus(p.stock, p.min_stock) === status) && [
		p.name,
		p.sku,
		p.barcode,
		p.qr_id
	].some((v) => v.toLowerCase().includes(search.toLowerCase())));
	const shown = filtered.slice(page * 15, page * 15 + 15);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHeading, {
			title: inventory ? "Ombor" : "Mahsulotlar",
			subtitle: inventory ? "Zaxiralar, mahsulot kirimi va ombor harakatlari." : "Mahsulotlar, narxlar va kategoriyalar.",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => exportCSV("mahsulotlar", filtered.map((p) => ({
						Nomi: p.name,
						SKU: p.sku,
						Shtrix_kod: p.barcode,
						Zaxira: p.stock,
						Birlik: p.unit,
						Xarid_narxi: p.purchase_price,
						Sotuv_narxi: p.selling_price
					}))),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Eksport"]
				}),
				selected.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setLabels(data.products.filter((p) => selected.includes(p.id))),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {}),
						"Yorliqlar (",
						selected.length,
						")"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: () => setEditor({}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Mahsulot qo‘shish"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "filter-bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "search-field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Mahsulot qidirish",
						placeholder: "Nomi, SKU yoki shtrix kod…",
						value: search,
						onChange: (e) => {
							setSearch(e.target.value);
							setPage(0);
						}
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Kategoriya",
					value: category,
					onChange: (e) => {
						setCategory(e.target.value);
						setPage(0);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Barcha kategoriyalar"
					}), data.categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: c.id,
						children: c.name
					}, c.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Zaxira holati",
					value: status,
					onChange: (e) => {
						setStatus(e.target.value);
						setPage(0);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "active",
							children: "Faol mahsulotlar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ok",
							children: "Yetarli"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "low",
							children: "Kam qolgan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "out",
							children: "Tugagan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "archived",
							children: "Arxiv"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "filter-spacer" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "count-text",
					children: [filtered.length, " ta mahsulot"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel",
			children: [shown.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "table-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "data-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							"aria-label": "Barcha ko‘rinayotgan mahsulotlarni tanlash",
							checked: shown.every((p) => selected.includes(p.id)),
							onChange: (e) => setSelected(e.target.checked ? Array.from(/* @__PURE__ */ new Set([...selected, ...shown.map((p) => p.id)])) : selected.filter((id) => !shown.some((p) => p.id === id)))
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Mahsulot" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Xarid narxi"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Sotuv narxi"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Zaxira"
						}),
						inventory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Xarid qiymati"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Holat" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "numeric",
							children: "Amallar"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: shown.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							"aria-label": `${p.name}ni tanlash`,
							checked: selected.includes(p.id),
							onChange: (e) => setSelected(e.target.checked ? [...selected, p.id] : selected.filter((id) => id !== p.id))
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductCell, { product: p }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: money(p.purchase_price)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: money(p.selling_price)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "numeric",
							children: [
								quantity(p.stock),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "muted",
									children: p.unit.toLowerCase()
								})
							]
						}),
						inventory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "numeric",
							children: money(p.stock * p.purchase_price)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockBadge, { product: p }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "row-actions",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									title: "Kirim yoki chiqim",
									"aria-label": `${p.name} — ombor operatsiyasi`,
									variant: "ghost",
									size: "icon",
									onClick: () => setMovement(p),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownToLine, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									title: "Tahrirlash",
									"aria-label": `${p.name} — tahrirlash`,
									variant: "ghost",
									size: "icon",
									onClick: () => setEditor({ product: p }),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									title: "Yorliq chop etish",
									"aria-label": `${p.name} — yorliq`,
									variant: "ghost",
									size: "icon",
									onClick: () => setLabels([p]),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									title: "Tarix",
									variant: "ghost",
									size: "icon",
									onClick: () => setHistory(p),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									title: "Nusxa olish",
									variant: "ghost",
									size: "icon",
									onClick: () => setEditor({
										product: p,
										duplicate: true
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									title: p.archived ? "Arxivdan chiqarish" : "Arxivlash",
									variant: "ghost",
									size: "icon",
									onClick: () => {
										if (window.confirm(p.archived ? "Mahsulot tiklansinmi?" : "Mahsulot arxivlansinmi?")) action.mutate({
											action: "archive",
											payload: { id: p.id }
										});
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {})
								})
							]
						}) })
					] }, p.id)) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Mahsulotlar topilmadi",
				text: "Mahsulot qo‘shing yoki qidiruv shartlarini o‘zgartiring.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: () => setEditor({}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Mahsulot qo‘shish"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "table-footer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					filtered.length ? `${page * 15 + 1}–${Math.min(page * 15 + 15, filtered.length)}` : "0",
					" / ",
					filtered.length,
					" ta"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "row-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						"aria-label": "Oldingi sahifa",
						disabled: page === 0,
						onClick: () => setPage(page - 1),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						"aria-label": "Keyingi sahifa",
						disabled: (page + 1) * 15 >= filtered.length,
						onClick: () => setPage(page + 1),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})
					})]
				})]
			})]
		}),
		inventory && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel mt-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "table-title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Ombor harakatlari" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { size: 15 })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MovementTable, { data })]
		}),
		editor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductEditor, {
			...editor,
			data,
			onClose: () => setEditor(null)
		}),
		" ",
		movement && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MovementDialog, {
			product: movement,
			onClose: () => setMovement(null)
		}),
		" ",
		labels.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabelDialog, {
			products: labels,
			settings: data.settings,
			onClose: () => setLabels([])
		}),
		" ",
		history && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
			title: `${history.name} — tarix`,
			open: true,
			onClose: () => setHistory(null),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MovementTable, {
				data,
				productId: history.id
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "form-note",
				children: [
					"Shtrix kod: ",
					history.barcode,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					"QR: ",
					history.qr_id,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					"SKU: ",
					history.sku
				]
			})]
		})
	] });
}
function MovementTable({ data, productId }) {
	const items = data.movements.filter((m) => !productId || m.product_id === productId);
	return items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "table-wrap",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "data-table",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Mahsulot" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Operatsiya" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Miqdor" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Qoldiq" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sana" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: items.slice(0, 30).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: m.product }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: m.reason }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
					className: m.difference > 0 ? "positive" : "negative",
					children: [m.difference > 0 ? "+" : "", quantity(m.difference)]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: quantity(m.new_quantity) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: "muted",
					children: dateTime(m.created_at)
				})
			] }, m.id)) })]
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { title: "Harakatlar qayd etilmagan" });
}
//#endregion
export { ProductsPage as t };
