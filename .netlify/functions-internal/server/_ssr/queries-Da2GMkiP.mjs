import { i as localDate } from "./domain-D96FfOcq.mjs";
import { g as storeAction, m as getStore, p as getOwnerProfile, v as updateOwnerProfile } from "./store.functions-DOl0KHWH.mjs";
import { n as queryOptions, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/queries-Da2GMkiP.js
var storeQuery = (date = localDate(), days = 7) => queryOptions({
	queryKey: [
		"store",
		date,
		days
	],
	queryFn: async () => await getStore({ data: {
		date,
		days
	} }),
	staleTime: 3e4
});
function useStoreAction() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (data) => storeAction({ data }),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["store"] });
			toast.success("Muvaffaqiyatli saqlandi");
		},
		onError: (error) => toast.error(error.message)
	});
}
var ownerProfileQuery = () => queryOptions({
	queryKey: ["owner-profile"],
	queryFn: () => getOwnerProfile(),
	staleTime: 6e4
});
function useUpdateOwnerProfile() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (data) => updateOwnerProfile({ data }),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["owner-profile"] });
			toast.success("Profil saqlandi");
		},
		onError: (error) => toast.error(error.message)
	});
}
//#endregion
export { useUpdateOwnerProfile as i, storeQuery as n, useStoreAction as r, ownerProfileQuery as t };
