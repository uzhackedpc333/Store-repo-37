import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CO7W_ubw.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { S as useRouter, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { H as EyeOff, P as LockKeyhole, V as Eye, _ as ShieldCheck } from "../_libs/lucide-react.mjs";
import { d as SubmitButton, f as changeOwnerPassword, t as Button } from "./store.functions-DOl0KHWH.mjs";
import { t as Brand } from "./brand-BQu-y-j7.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-CAtH4M1G.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AuthPage({ change = false }) {
	const navigate = useNavigate();
	const router = useRouter();
	const changePassword = useServerFn(changeOwnerPassword);
	const [show, setShow] = (0, import_react.useState)(false);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (change) return;
		let active = true;
		supabase.auth.getUser().then(async ({ data }) => {
			if (!active || !data.user) return;
			const { data: owner } = await supabase.rpc("has_role", {
				_user_id: data.user.id,
				_role: "superadmin"
			});
			if (!active || !owner) return;
			await navigate({
				to: data.user.app_metadata["must_change_password"] !== false ? "/change-password" : "/dashboard",
				replace: true
			});
		});
		return () => {
			active = false;
		};
	}, [change, navigate]);
	async function submit(event) {
		event.preventDefault();
		setError("");
		setPending(true);
		const form = new FormData(event.currentTarget);
		try {
			if (change) {
				const password = String(form.get("password") ?? "");
				if (password.length < 4) throw new Error("Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak");
				if (password !== String(form.get("confirm") ?? "")) throw new Error("Yangi parollar bir xil emas");
				const res = await changePassword({ data: {
					current: String(form.get("current") ?? ""),
					password
				} });
				const { error: reloginError } = await supabase.auth.signInWithPassword({
					email: res.email,
					password
				});
				if (reloginError) await supabase.auth.refreshSession();
				await router.invalidate();
				await navigate({
					to: "/dashboard",
					replace: true
				});
			} else {
				const email = String(form.get("email") ?? "").trim();
				const password = String(form.get("password") ?? "");
				const { data, error: authError } = await supabase.auth.signInWithPassword({
					email,
					password
				});
				if (authError) throw new Error("Email yoki parol noto‘g‘ri. Qayta urinib ko‘ring.");
				if (!data.user) throw new Error("Kirish amalga oshmadi");
				const { data: owner, error: roleError } = await supabase.rpc("has_role", {
					_user_id: data.user.id,
					_role: "superadmin"
				});
				if (roleError || !owner) {
					await supabase.auth.signOut();
					throw new Error("Bu hisob uchun kirish huquqi yo‘q");
				}
				await navigate({
					to: data.user.app_metadata["must_change_password"] !== false ? "/change-password" : "/dashboard",
					replace: true
				});
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
		} finally {
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "auth-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "auth-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "auth-security",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { size: 22 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: change ? "Parolni yangilang" : "Xush kelibsiz" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: change ? "Hisobingiz xavfsizligi uchun yangi parol belgilang." : "Do‘koningizni boshqarish uchun hisobingizga kiring." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submit,
						children: [
							change ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Joriy parol", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "current",
								type: "password",
								autoComplete: "current-password",
								required: true
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Email manzil", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "email",
								type: "email",
								placeholder: "Email manzilingiz",
								autoComplete: "username",
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [change ? "Yangi parol" : "Parol", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "password-input",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "password",
									type: show ? "text" : "password",
									autoComplete: change ? "new-password" : "current-password",
									minLength: change ? 4 : 1,
									placeholder: change ? "Kamida 4 ta belgi" : "Parolingizni kiriting",
									required: true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									"aria-label": show ? "Parolni yashirish" : "Parolni ko‘rsatish",
									onClick: () => setShow(!show),
									children: show ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
								})]
							})] }),
							change && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Yangi parolni takrorlang", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "confirm",
								type: "password",
								autoComplete: "new-password",
								minLength: 4,
								required: true
							})] }),
							error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "error-text",
								role: "alert",
								children: error
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
								pending,
								label: change ? "Parolni saqlash" : "Hisobga kirish"
							}),
							change && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "ghost",
								size: "sm",
								onClick: async () => {
									await supabase.auth.signOut();
									await navigate({
										to: "/",
										replace: true
									});
								},
								children: "Chiqish"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "auth-caption",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { size: 12 }), " Faqat do‘kon egasi uchun · Himoyalangan kirish"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "auth-footer",
				children: "STORE CONTROL © 2026 · Asia/Tashkent"
			})
		]
	});
}
//#endregion
export { AuthPage as t };
