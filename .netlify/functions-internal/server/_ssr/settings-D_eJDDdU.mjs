import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CO7W_ubw.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as useLanguage, o as useT, r as setLanguage, t as LANGUAGES } from "./createSsrRpc-DsQpGYMn.mjs";
import { A as Moon, D as Palette, L as Languages, P as LockKeyhole, T as Plus, a as User, d as Tag, f as Sun, p as Store, x as RotateCcw } from "../_libs/lucide-react.mjs";
import { _ as textValue, a as Modal, d as SubmitButton, f as changeOwnerPassword, h as numberValue, o as PageHeading, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useUpdateOwnerProfile, n as storeQuery, r as useStoreAction, t as ownerProfileQuery } from "./queries-Da2GMkiP.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { a as applyAppearance, c as readAppearance, n as MIN_FONT_SCALE, o as clampFontScale, r as Route, s as previewFontScale, t as FONT_SCALES } from "./settings-DYirx6St.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-D_eJDDdU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SettingsPage({ email }) {
	const { data } = useSuspenseQuery(storeQuery());
	const { data: profile } = useSuspenseQuery(ownerProfileQuery());
	const action = useStoreAction();
	const saveProfile = useUpdateOwnerProfile();
	const updatePassword = useServerFn(changeOwnerPassword);
	const [newCategory, setNewCategory] = (0, import_react.useState)("");
	const [pwPending, setPwPending] = (0, import_react.useState)(false);
	const s = data.settings;
	const [theme, setTheme] = (0, import_react.useState)("dark");
	const [fontScale, setFontScale] = (0, import_react.useState)(1);
	(0, import_react.useEffect)(() => {
		const a = readAppearance();
		setTheme(a.theme);
		setFontScale(a.fontScale);
	}, []);
	function updateAppearance(t, f) {
		setTheme(t);
		setFontScale(f);
		applyAppearance(t, f);
	}
	const lang = useLanguage();
	const tr = useT();
	const [pendingScale, setPendingScale] = (0, import_react.useState)(null);
	const [customText, setCustomText] = (0, import_react.useState)("");
	const [asking, setAsking] = (0, import_react.useState)(false);
	const shownScale = pendingScale ?? fontScale;
	function proposeScale(f) {
		const v = clampFontScale(f);
		setPendingScale(v);
		previewFontScale(v);
		setAsking(true);
	}
	function confirmScale(keep) {
		if (keep && pendingScale !== null) updateAppearance(theme, pendingScale);
		else previewFontScale(fontScale);
		setPendingScale(null);
		setCustomText("");
		setAsking(false);
	}
	async function submitStore(e) {
		e.preventDefault();
		const f = new FormData(e.currentTarget);
		const units = textValue(f, "units").split(",").map((v) => v.trim()).filter(Boolean);
		const expenseCategories = textValue(f, "expense_categories").split(",").map((v) => v.trim()).filter(Boolean);
		await action.mutateAsync({
			action: "settings",
			payload: {
				name: textValue(f, "name"),
				address: textValue(f, "address"),
				phone: textValue(f, "phone"),
				min_stock: Math.max(0, numberValue(f, "min_stock")),
				label_size: textValue(f, "label_size"),
				units: units.length ? units : s.units,
				expense_categories: expenseCategories.length ? expenseCategories : s.expense_categories
			}
		});
	}
	async function addCategory(e) {
		e.preventDefault();
		const name = newCategory.trim();
		if (!name) return;
		try {
			await action.mutateAsync({
				action: "category",
				payload: { name }
			});
			setNewCategory("");
		} catch {}
	}
	async function submitProfile(e) {
		e.preventDefault();
		const f = new FormData(e.currentTarget);
		await saveProfile.mutateAsync({
			display_name: textValue(f, "display_name"),
			preferences: {
				default_period: Number(f.get("default_period")) || 7,
				compact_tables: f.get("compact_tables") === "on",
				sound_on_scan: f.get("sound_on_scan") === "on"
			}
		});
	}
	async function submitPassword(e) {
		e.preventDefault();
		const formEl = e.currentTarget;
		const f = new FormData(formEl);
		const current = String(f.get("current") ?? "");
		const password = String(f.get("password") ?? "");
		const confirm = String(f.get("confirm") ?? "");
		if (password.length < 4) {
			toast.error("Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak");
			return;
		}
		if (password !== confirm) {
			toast.error("Yangi parollar bir xil emas");
			return;
		}
		setPwPending(true);
		try {
			await updatePassword({ data: {
				current,
				password
			} });
			const { error: reloginError } = await supabase.auth.signInWithPassword({
				email,
				password
			});
			if (reloginError) await supabase.auth.refreshSession();
			toast.success("Parol muvaffaqiyatli yangilandi");
			formEl.reset();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Parolni yangilab bo‘lmadi");
		} finally {
			setPwPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeading, {
		title: "Sozlamalar va profil",
		subtitle: "Do‘kon ma’lumotlari, kategoriyalar, egasi profili va xavfsizlik."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "settings-layout",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel panel-body",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "section-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { size: 15 }), " Do‘kon ma’lumotlari"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Chek va yorliqlarda ko‘rinadi" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submitStore,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-grid",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "full",
								children: ["Do‘kon nomi", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "name",
									defaultValue: s.name,
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Telefon raqam", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "phone",
								defaultValue: s.phone,
								placeholder: "+998 90 123 45 67"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Manzil", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "address",
								defaultValue: s.address,
								placeholder: "Toshkent sh., ..."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Standart minimal zaxira", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "min_stock",
								type: "number",
								min: "0",
								step: "1",
								defaultValue: s.min_stock,
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Standart yorliq o‘lchami", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								name: "label_size",
								defaultValue: s.label_size,
								children: [
									"40x30",
									"50x30",
									"58x40",
									"60x40"
								].map((sz) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: sz,
									children: [sz.replace("x", " × "), " mm"]
								}, sz))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "full",
								children: ["O‘lchov birliklari (vergul bilan)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "units",
									defaultValue: s.units.join(", "),
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "full",
								children: ["Xarajat toifalari (vergul bilan)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "expense_categories",
									defaultValue: s.expense_categories.join(", "),
									required: true
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "form-actions",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
							pending: action.isPending,
							label: "Sozlamalarni saqlash"
						})
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel panel-body",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "section-top",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { size: 15 }), " Mahsulot kategoriyalari"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [data.categories.length, " ta kategoriya"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "setting-categories",
						children: data.categories.length ? data.categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "badge",
							children: c.name
						}, c.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "muted text-xs",
							children: "Hali kategoriyalar qo‘shilmagan"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 flex gap-2",
						onSubmit: addCategory,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Yangi kategoriya nomi",
							placeholder: "Yangi kategoriya nomi…",
							value: newCategory,
							onChange: (e) => setNewCategory(e.target.value),
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							size: "sm",
							disabled: action.isPending,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Qo‘shish"]
						})]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 content-start",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "panel panel-body",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "section-top",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { size: 15 }), " Ko‘rinish"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Shu qurilmada saqlanadi" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "muted text-xs flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, { size: 13 }), tr("Til")]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "appearance-options",
									children: LANGUAGES.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										size: "sm",
										className: lang === l.value ? "selected" : "",
										onClick: () => setLanguage(l.value),
										children: l.label
									}, l.value))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "muted text-xs",
									children: tr("Mavzu")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "appearance-options",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "outline",
										size: "sm",
										className: theme === "dark" ? "selected" : "",
										onClick: () => updateAppearance("dark", fontScale),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {}), tr("Qorong‘i")]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "outline",
										size: "sm",
										className: theme === "light" ? "selected" : "",
										onClick: () => updateAppearance("light", fontScale),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {}), tr("Yorug‘ (oq)")]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "muted text-xs",
										children: [
											tr("Shrift o‘lchami"),
											": ",
											Math.round(shownScale * 100),
											"%"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "appearance-options",
										children: FONT_SCALES.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											size: "sm",
											className: shownScale === f ? "selected" : "",
											onClick: () => proposeScale(f),
											children: [
												Math.round(f * 100),
												"%",
												f === 1 ? ` (${tr("standart")})` : ""
											]
										}, f))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "muted text-xs mt-2",
										children: [
											tr("Maxsus"),
											" (",
											Math.round(MIN_FONT_SCALE * 100),
											"–",
											Math.round(200),
											"%)"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											"aria-label": "Shrift o‘lchami slider",
											className: "flex-1",
											min: MIN_FONT_SCALE * 100,
											max: 200,
											step: 1,
											value: Math.round(shownScale * 100),
											onChange: (e) => {
												const v = Number(e.target.value) / 100;
												setPendingScale(v);
												previewFontScale(v);
											},
											onPointerUp: () => setAsking(true),
											onKeyUp: () => setAsking(true)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
											className: "flex items-center gap-1",
											onSubmit: (e) => {
												e.preventDefault();
												if (customText) proposeScale(Number(customText) / 100);
											},
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													"aria-label": "Maxsus shrift foizi",
													type: "number",
													min: MIN_FONT_SCALE * 100,
													max: 200,
													step: 1,
													placeholder: String(Math.round(shownScale * 100)),
													value: customText,
													onChange: (e) => setCustomText(e.target.value),
													style: { width: 80 }
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "muted text-xs",
													children: "%"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "submit",
													size: "sm",
													variant: "outline",
													disabled: !customText,
													children: "OK"
												})
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "ghost",
								size: "sm",
								onClick: () => {
									setPendingScale(null);
									setCustomText("");
									updateAppearance("dark", 1);
									setLanguage("uz");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {}), tr("Standartga qaytarish")]
							}) })
						]
					})]
				}),
				asking && pendingScale !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
					title: "Shrift o‘lchami yoqdimi?",
					open: true,
					onClose: () => confirmScale(false),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "form-note",
						children: [Math.round(pendingScale * 100), "%"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => confirmScale(false),
							children: tr("Yo‘q")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: () => confirmScale(true),
							children: tr("Ha")
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "panel panel-body",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "section-top",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { size: 15 }), " Do‘kon egasi profili"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "SUPERADMIN" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitProfile,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "form-grid",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "full",
									children: ["Ism / ko‘rinadigan nom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "display_name",
										defaultValue: profile.display_name,
										minLength: 2,
										maxLength: 80,
										required: true
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "full",
									children: ["Kirish emaili", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: email,
										disabled: true
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "full",
									children: ["Standart tahlil davri", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										name: "default_period",
										defaultValue: String(profile.preferences.default_period),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "7",
												children: "Oxirgi 7 kun"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "30",
												children: "Oxirgi 30 kun"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "90",
												children: "Oxirgi 90 kun"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "checkbox-label full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										name: "sound_on_scan",
										defaultChecked: profile.preferences.sound_on_scan
									}), " Skaner ovozli tasdig‘i"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "checkbox-label full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										name: "compact_tables",
										defaultChecked: profile.preferences.compact_tables
									}), " Ixcham jadval ko‘rinishi"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "form-actions",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
								pending: saveProfile.isPending,
								label: "Profilni saqlash"
							})
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "panel panel-body",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "section-top",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { size: 15 }), " Parolni o‘zgartirish"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Kamida 4 ta belgi" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitPassword,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "form-grid",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "full",
									children: ["Joriy parol", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "current",
										type: "password",
										autoComplete: "current-password",
										required: true
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "full",
									children: ["Yangi parol", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "password",
										type: "password",
										autoComplete: "new-password",
										minLength: 4,
										required: true
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "full",
									children: ["Yangi parolni takrorlang", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "confirm",
										type: "password",
										autoComplete: "new-password",
										minLength: 4,
										required: true
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "form-actions",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
								pending: pwPending,
								label: "Parolni yangilash"
							})
						})]
					})]
				})
			]
		})]
	})] });
}
function SettingsRoute() {
	const { email } = Route.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "page",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsPage, { email })
	});
}
//#endregion
export { SettingsRoute as component };
