import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/store/domain";

export const Route = createFileRoute("/_authenticated/worker")({
  head: () => pageHead("Buyurtma yig'ish", "Ishchi buyurtma sahifasi."),
  component: () => <div className="page"><p>Yuklanmoqda…</p></div>,
});
