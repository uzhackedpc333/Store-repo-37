import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/store/settings";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { ownerProfileQuery, storeQuery, workersQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/settings")({
  head: () => pageHead("Sozlamalar va profil", "Do‘kon ma’lumotlari, kategoriyalar, profil va parol."),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(storeQuery()),
      context.queryClient.ensureQueryData(ownerProfileQuery()),
      context.queryClient.ensureQueryData(workersQuery()),
    ]);
  },
  pendingComponent: Loading,
  component: SettingsRoute,
});
function SettingsRoute() {
  const { email } = Route.useRouteContext();
  return <div className="page"><SettingsPage email={email} /></div>;
}