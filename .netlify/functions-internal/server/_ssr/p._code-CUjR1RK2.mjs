import { o as pageHead } from "./domain-D96FfOcq.mjs";
import { Xt as notFound, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as passportQuery } from "./p._code-BMeXZwmZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/p._code-CUjR1RK2.js
var $$splitErrorComponentImporter = () => import("./p._code-DciqrFBV.mjs");
var $$splitNotFoundComponentImporter = () => import("./p._code-CY-0R3Dj.mjs");
var $$splitComponentImporter = () => import("./p._code-Clf6PW3t.mjs");
var Route = createFileRoute("/p/$code")({
	loader: ({ context, params }) => {
		if (!/^[\w-]{1,120}$/.test(params.code)) throw notFound();
		return context.queryClient.ensureQueryData(passportQuery(params.code));
	},
	head: ({ loaderData }) => ({
		...pageHead(loaderData?.name ?? "Mahsulot pasporti", "Mahsulotning joriy narxi, birligi va do‘kondagi qoldig‘i."),
		...loaderData?.imageUrl?.startsWith("https://") ? { meta: [
			...pageHead(loaderData.name, "Mahsulotning joriy narxi va qoldig‘i.").meta,
			{
				property: "og:image",
				content: loaderData.imageUrl
			},
			{
				name: "twitter:image",
				content: loaderData.imageUrl
			}
		] } : {}
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent")
});
//#endregion
export { Route as t };
