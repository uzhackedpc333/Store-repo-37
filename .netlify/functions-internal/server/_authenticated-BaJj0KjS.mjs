import { t as supabase } from "./_ssr/client-CO7W_ubw.mjs";
import { _ as lazyRouteComponent, qt as redirect, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_authenticated-BaJj0KjS.js
var $$splitComponentImporter = () => import("./_authenticated-QnpMZUhd.mjs");
var Route = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data } = await supabase.auth.getSession();
		const user = data.session?.user;
		if (!user) throw redirect({ to: "/" });
		if (user.app_metadata["must_change_password"] !== false) throw redirect({ to: "/change-password" });
		return { email: user.email ?? "" };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
