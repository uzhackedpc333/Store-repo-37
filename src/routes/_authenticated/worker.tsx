import { createFileRoute } from "@tanstack/react-router";
import { WorkerPage } from "@/components/store/worker";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { myOrdersQuery, workerProductsQuery } from "@/lib/store/queries";

export const Route = createFileRoute("/_authenticated/worker")({
  head: () => pageHead("Buyurtma yig'ish", "Ishchi buyurtma yig'ish sahifasi."),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(workerProductsQuery()),
      context.queryClient.ensureQueryData(myOrdersQuery()),
    ]);
  },
  pendingComponent: Loading,
  component: () => <div className="page"><WorkerPage /></div>,
});
