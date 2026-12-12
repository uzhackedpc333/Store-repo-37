import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { l as createServerFn } from "./createServerFn-yTfeHp1H.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-Dcy-eaQM.mjs";
import { a as number, c as string, i as json, n as _enum, o as object, r as boolean, s as record } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-D228ng_7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store.functions-DlhmmRAc.js
var getStore_createServerFn_handler = createServerRpc({
	id: "e76e76dde851df4da4c96d67892b88f66962d129e80049eb5c016f88d51a864c",
	name: "getStore",
	filename: "src/lib/store/store.functions.ts"
}, (opts) => getStore.__executeServer(opts));
var getStore = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	date: string().regex(/^\d{4}-\d{2}-\d{2}$/),
	days: number().int().min(1).max(366)
})).handler(getStore_createServerFn_handler, async ({ data, context }) => {
	const { data: result, error } = await context.supabase.rpc("store_overview", {
		p_date: data.date,
		p_days: data.days
	});
	if (error) throw new Error(error.message);
	return result;
});
var storeAction_createServerFn_handler = createServerRpc({
	id: "0f4db1cb3c43c282fe8f233c9b39bef5c32f8f3659e5c6ea4b43f99a995d203b",
	name: "storeAction",
	filename: "src/lib/store/store.functions.ts"
}, (opts) => storeAction.__executeServer(opts));
var storeAction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	action: _enum([
		"product",
		"archive",
		"movement",
		"sale",
		"refund",
		"customer",
		"repayment",
		"debt_write_off",
		"expense",
		"other_income",
		"supplier",
		"purchase",
		"supplier_payment",
		"category",
		"settings",
		"read_notifications",
		"report"
	]),
	payload: record(string(), json())
})).handler(storeAction_createServerFn_handler, async ({ data, context }) => {
	const { data: result, error } = await context.supabase.rpc("store_action", {
		p_action: data.action,
		p_data: data.payload
	});
	if (error) throw new Error(error.message);
	return result;
});
var changeOwnerPassword_createServerFn_handler = createServerRpc({
	id: "afc6409e0e28003c871241688c6b3bb00eed73cd165f2eb5aca120757b064f55",
	name: "changeOwnerPassword",
	filename: "src/lib/store/store.functions.ts"
}, (opts) => changeOwnerPassword.__executeServer(opts));
var changeOwnerPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	current: string().min(1),
	password: string().min(4, "Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak")
})).handler(changeOwnerPassword_createServerFn_handler, async ({ data, context }) => {
	const { data: role, error: roleError } = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "superadmin"
	});
	if (roleError || !role) throw new Error("Kirish taqiqlangan");
	const { supabaseAdmin } = await import("./client.server-KzwUIAkW.mjs");
	const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(context.userId);
	const email = userData.user?.email;
	if (userError || !email) throw new Error("Hisob topilmadi");
	const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
	const { error: signInError } = await createClient(process.env["SUPABASE_URL"], key, {
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		},
		global: { fetch: (input, init) => {
			const h = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
			if (init?.headers) new Headers(init.headers).forEach((v, k) => h.set(k, v));
			if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
			h.set("apikey", key);
			return fetch(input, {
				...init,
				headers: h
			});
		} }
	}).auth.signInWithPassword({
		email,
		password: data.current
	});
	if (signInError) throw new Error("Joriy parol noto‘g‘ri");
	const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
		password: data.password,
		app_metadata: {
			...userData.user.app_metadata,
			must_change_password: false
		}
	});
	if (error) {
		if (/at least (\d+) characters/i.test(error.message)) {
			const min = error.message.match(/at least (\d+) characters/i)?.[1] ?? "6";
			throw new Error(`Tizim xavfsizligi kamida ${min} ta belgili parol talab qiladi`);
		}
		throw new Error(error.message);
	}
	return {
		ok: true,
		email
	};
});
var getOwnerProfile_createServerFn_handler = createServerRpc({
	id: "1c112564ec81250aa18380be0dcf23bd890907865253b8519686330081e526d6",
	name: "getOwnerProfile",
	filename: "src/lib/store/store.functions.ts"
}, (opts) => getOwnerProfile.__executeServer(opts));
var getOwnerProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(getOwnerProfile_createServerFn_handler, async ({ context }) => {
	const { data, error } = await context.supabase.from("profiles").select("id, display_name, avatar_path, preferences").eq("id", context.userId).maybeSingle();
	if (error) throw new Error(error.message);
	const prefs = data?.preferences && typeof data.preferences === "object" && !Array.isArray(data.preferences) ? data.preferences : {};
	return {
		id: context.userId,
		display_name: data?.display_name ?? "Do‘kon egasi",
		avatar_path: data?.avatar_path ?? null,
		preferences: {
			default_period: Number(prefs["default_period"]) || 7,
			compact_tables: Boolean(prefs["compact_tables"]),
			sound_on_scan: prefs["sound_on_scan"] !== false
		}
	};
});
var updateOwnerProfile_createServerFn_handler = createServerRpc({
	id: "2c5a0db3d8e5a1259546039e67024a23b8f40f0836b39c4c553576e0d5ffd96e",
	name: "updateOwnerProfile",
	filename: "src/lib/store/store.functions.ts"
}, (opts) => updateOwnerProfile.__executeServer(opts));
var updateOwnerProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	display_name: string().trim().min(2).max(80),
	preferences: object({
		default_period: number().int().min(7).max(90),
		compact_tables: boolean(),
		sound_on_scan: boolean()
	})
})).handler(updateOwnerProfile_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("profiles").update({
		display_name: data.display_name,
		preferences: data.preferences
	}).eq("id", context.userId);
	if (error) throw new Error(error.message);
	return { ok: true };
});
//#endregion
export { changeOwnerPassword_createServerFn_handler, getOwnerProfile_createServerFn_handler, getStore_createServerFn_handler, storeAction_createServerFn_handler, updateOwnerProfile_createServerFn_handler };
