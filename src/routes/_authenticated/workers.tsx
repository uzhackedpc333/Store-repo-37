import { createFileRoute } from "@tanstack/react-router";
import { WorkersPage } from "@/components/store/workers";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { workersQuery } from "@/lib/store/queries";

export const Route = createFileRoute("/_authenticated/workers")({
  head: () => pageHead("Ishchilar", "Ishchi akkauntlari — qo'shish, tahrirlash va o'chirish."),
  loader: ({ context }) => context.queryClient.ensureQueryData(workersQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><WorkersPage /></div>,
});
