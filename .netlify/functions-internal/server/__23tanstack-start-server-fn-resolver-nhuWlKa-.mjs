//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-nhuWlKa-.js
var manifest = {
	"0f4db1cb3c43c282fe8f233c9b39bef5c32f8f3659e5c6ea4b43f99a995d203b": {
		functionName: "storeAction_createServerFn_handler",
		importer: () => import("./_ssr/store.functions-DlhmmRAc.mjs")
	},
	"1c112564ec81250aa18380be0dcf23bd890907865253b8519686330081e526d6": {
		functionName: "getOwnerProfile_createServerFn_handler",
		importer: () => import("./_ssr/store.functions-DlhmmRAc.mjs")
	},
	"2c5a0db3d8e5a1259546039e67024a23b8f40f0836b39c4c553576e0d5ffd96e": {
		functionName: "updateOwnerProfile_createServerFn_handler",
		importer: () => import("./_ssr/store.functions-DlhmmRAc.mjs")
	},
	"6224662dfac1eaf1f9786f7e15c796655daa96e3c6f51608002346ffa2c1e421": {
		functionName: "getPassport_createServerFn_handler",
		importer: () => import("./_ssr/passport.functions-DkcKnIRh.mjs")
	},
	"afc6409e0e28003c871241688c6b3bb00eed73cd165f2eb5aca120757b064f55": {
		functionName: "changeOwnerPassword_createServerFn_handler",
		importer: () => import("./_ssr/store.functions-DlhmmRAc.mjs")
	},
	"e76e76dde851df4da4c96d67892b88f66962d129e80049eb5c016f88d51a864c": {
		functionName: "getStore_createServerFn_handler",
		importer: () => import("./_ssr/store.functions-DlhmmRAc.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
