import { createFileRoute } from "@tanstack/react-router";
import { WorkerOrdersPage } from "@/components/store/worker-orders";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { pendingSalesQuery, storeQuery } from "@/lib/store/queries";

export const Route = createFileRoute("/_authenticated/worker-orders")({
  head: () => pageHead("Yangi buyurtmalar", "Ishchilar yuborgan buyurtmalar — tasdiqlash va bekor qilish."),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(pendingSalesQuery()),
      context.queryClient.ensureQueryData(storeQuery()),
    ]);
  },
  pendingComponent: Loading,
  component: () => <div className="page"><WorkerOrdersPage /></div>,
});
