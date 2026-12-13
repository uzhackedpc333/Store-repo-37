import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/store/domain";

export const Route = createFileRoute("/_authenticated/worker-orders")({
  head: () => pageHead("Yangi buyurtmalar", "Ishchilar yuborgan buyurtmalar."),
  component: () => <div className="page"><p>Yuklanmoqda…</p></div>,
});
