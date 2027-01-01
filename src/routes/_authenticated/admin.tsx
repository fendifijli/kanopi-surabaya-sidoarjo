import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { FaqsPanel } from "@/components/admin/faqs-panel";
import { InquiriesPanel } from "@/components/admin/inquiries-panel";
import { ProjectsPanel } from "@/components/admin/projects-panel";
import { SettingsPanel } from "@/components/admin/settings-panel";
import { TestimonialsPanel } from "@/components/admin/testimonials-panel";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "permintaan", label: "Permintaan", Panel: InquiriesPanel },
  { id: "proyek", label: "Proyek", Panel: ProjectsPanel },
  { id: "testimoni", label: "Testimoni", Panel: TestimonialsPanel },
  { id: "faq", label: "FAQ", Panel: FaqsPanel },
  { id: "pengaturan", label: "Kontak & situs", Panel: SettingsPanel },
] as const;

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (search: Record<string, unknown>): { bagian?: string } =>
    typeof search["bagian"] === "string" ? { bagian: search["bagian"] } : {},
  head: () => ({
    meta: [{ title: "Dashboard | KANOPI STUDIO" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const { bagian } = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const access = useQuery({
    queryKey: ["admin", "access", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("claim_admin");
      if (error) throw error;
      return data;
    },
  });
  const tab = TABS.find((t) => t.id === bagian) ?? TABS[0];

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-svh">
      <header className="dark bg-background text-foreground">
        <div className="shell flex min-h-18 items-center justify-between gap-4">
          <Link to="/" aria-label="Lihat situs">
            <Logo />
          </Link>
          <Button variant="ghost" className="h-11" onClick={() => void signOut()}>
            Keluar
          </Button>
        </div>
        {access.data && (
          <nav className="shell flex gap-6 overflow-x-auto" aria-label="Bagian dashboard">
            {TABS.map((t) => (
              <Link
                key={t.id}
                to="."
                search={{ bagian: t.id }}
                aria-current={t.id === tab.id ? "page" : undefined}
                className={cn(
                  "shrink-0 border-b-2 py-3",
                  t.id === tab.id
                    ? "border-gold"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="shell py-10">
        {access.isPending && <p>Memeriksa akses…</p>}
        {access.isError && <p role="alert">Akses tidak dapat diperiksa. Muat ulang halaman ini.</p>}
        {access.data === false && (
          <div className="max-w-lg space-y-3">
            <h1 className="display-md">Akun ini belum memiliki akses</h1>
            <p className="text-muted-foreground">
              Anda masuk sebagai {user.email}. Keluar lalu masuk dengan email admin yang terdaftar.
            </p>
          </div>
        )}
        {access.data && <tab.Panel />}
      </main>
    </div>
  );
}
