import { l as createServerFn } from "./createServerFn-yTfeHp1H.mjs";
import { c as string, o as object, t as number } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-D228ng_7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/passport.functions-DkcKnIRh.js
var passportSchema = object({
	name: string(),
	sku: string(),
	qr_id: string(),
	description: string(),
	brand: string(),
	category: string().nullable(),
	selling_price: number(),
	stock: number(),
	unit: string(),
	image_path: string().nullable(),
	store_name: string()
});
var getPassport_createServerFn_handler = createServerRpc({
	id: "6224662dfac1eaf1f9786f7e15c796655daa96e3c6f51608002346ffa2c1e421",
	name: "getPassport",
	filename: "src/lib/store/passport.functions.ts"
}, (opts) => getPassport.__executeServer(opts));
var getPassport = createServerFn({ method: "GET" }).inputValidator((input) => object({ code: string().min(1).max(120) }).parse(input)).handler(getPassport_createServerFn_handler, async ({ data }) => {
	const { createClient } = await import("../_libs/supabase__supabase-js.mjs").then((n) => n.n);
	const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
	const client = createClient(process.env["SUPABASE_URL"], key, {
		auth: {
			persistSession: false,
			autoRefreshToken: false
		},
		global: { fetch: (input, init) => {
			const headers = new Headers(init?.headers);
			if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
			headers.set("apikey", key);
			return fetch(input, {
				...init,
				headers
			});
		} }
	});
	const result = await client.rpc("product_passport", { p_code: data.code });
	if (result.error) throw new Error("Mahsulot ma’lumotlarini yuklab bo‘lmadi");
	if (!result.data) return null;
	const product = passportSchema.parse(result.data);
	let imageUrl = null;
	if (product.image_path) {
		const image = await client.storage.from("product-images").createSignedUrl(product.image_path, 1800);
		if (image.data) {
			const url = new URL(image.data.signedUrl);
			imageUrl = `${new URL({
				"BASE_URL": "/",
				"DEV": false,
				"MODE": "production",
				"PROD": true,
				"SSR": true,
				"TSS_DEV_SERVER": "false",
				"TSS_DEV_SSR_STYLES_BASEPATH": "/",
				"TSS_DEV_SSR_STYLES_ENABLED": "true",
				"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
				"TSS_INLINE_CSS_ENABLED": "false",
				"TSS_ROUTER_BASEPATH": "",
				"TSS_SERVER_FN_BASE": "/_serverFn/",
				"VITE_PUBLIC_SITE_URL": "https://graceful-gnome-fd2150.netlify.app",
				"VITE_SUPABASE_PROJECT_ID": "xkbovyfgllyfgetnracz",
				"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_WROi-BAUWAcqGNNxKxJFIQ_i3l1w4md",
				"VITE_SUPABASE_URL": "https://xkbovyfgllyfgetnracz.supabase.co"
			}["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"]).origin}${url.pathname}${url.search}`;
		}
	}
	const { image_path: _path, ...safeProduct } = product;
	return {
		...safeProduct,
		imageUrl
	};
});
//#endregion
export { getPassport_createServerFn_handler };
