import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { LogOut, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/store/brand";
import { WorkerPage } from "@/components/store/worker";
import { Loading } from "@/components/store/common";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/store/domain";
import { myOrdersQuery, workerProductsQuery } from "@/lib/store/queries";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/worker")({
  ssr: false,
  beforeLoad: async () => {
    // getSession (localStorage) — getUser (tarmoq) emas: telefonda refreshda
    // sessiya hali tiklanmaganda ham foydalanuvchi login'ga tushib qolmaydi.
    // Rolni baza har bir RPC'da qayta tekshiradi.
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) throw redirect({ to: "/" });
    if (user.app_metadata["store_role"] !== "worker") throw redirect({ to: "/dashboard" });
    return { email: user.email ?? "" };
  },
  head: () => pageHead("Buyurtma yig'ish", "Ishchi buyurtma yig'ish sahifasi."),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(workerProductsQuery()),
      context.queryClient.ensureQueryData(myOrdersQuery()),
    ]);
  },
  pendingComponent: Loading,
  component: WorkerRoute,
});

/**
 * Ishchi uchun minimal qobiq: sidebar YO'Q, faqat brend + chiqish.
 * Sahifa tanasi (buyurtma formasi) WorkerPage da.
 */
function WorkerRoute() {
  const { email } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [openSignal, setOpenSignal] = useState(0);

  // Mobil pastki paneldan "+" bosilsa forma ochiladi.
  useEffect(() => {
    const handler = () => setOpenSignal((n) => n + 1);
    window.addEventListener("worker:open-new", handler);
    return () => window.removeEventListener("worker:open-new", handler);
  }, []);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/", replace: true });
  }

  return (
    <div className="worker-shell">
      <header className="worker-topbar">
        <Brand />
        <span className="muted text-xs worker-email">{email}</span>
        <Button variant="ghost" size="icon" aria-label="Chiqish" onClick={signOut}>
          <LogOut />
        </Button>
      </header>
      <main className="page worker-page">
        <WorkerPage openSignal={openSignal} />
      </main>
      <nav className="worker-bottombar" aria-label="Ishchi amallari">
        <Button type="button" className="worker-add-btn" onClick={() => setOpenSignal((n) => n + 1)}>
          <Plus size={26} /> Yangi buyurtma
        </Button>
      </nav>
    </div>
  );
}
