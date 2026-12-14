import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthPage } from "@/components/store/auth";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/store/domain";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => pageHead("Kirish", "Do‘kon egasi uchun himoyalangan kirish."),
  // Sessiya bo'lsa login ekrani umuman chiqmaydi — to'g'ridan-to'g'ri panelga.
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return;
    if (user.app_metadata["store_role"] === "worker") throw redirect({ to: "/worker" });
    const { data: owner } = await supabase.rpc("has_role", { _user_id: user.id, _role: "superadmin" });
    if (owner) {
      throw redirect({ to: user.app_metadata["must_change_password"] !== false ? "/change-password" : "/dashboard" });
    }
  },
  component: () => <AuthPage />,
});
