import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/atur-sandi")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Atur Kata Sandi | KANOPI STUDIO" }, { name: "robots", content: "noindex" }],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    if (password !== confirmation) {
      toast.error("Konfirmasi kata sandi tidak sama.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error("Kata sandi belum tersimpan. Minta tautan baru lalu coba lagi.");
      return;
    }
    toast.success("Kata sandi baru tersimpan.");
    void navigate({ to: "/admin" });
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-5">
      <form onSubmit={(e) => void onSubmit(e)} className="w-full max-w-sm space-y-5">
        <Logo />
        <h1 className="display-md">Kata sandi baru</h1>
        <div className="space-y-2">
          <Label htmlFor="password">Kata sandi, minimal 8 karakter</Label>
          <Input
            id="password"
            name="password"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
            className="h-12 bg-card text-base"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmation">Konfirmasi kata sandi</Label>
          <Input
            id="confirmation"
            name="confirmation"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
            className="h-12 bg-card text-base"
          />
        </div>
        <Button type="submit" size="xl" className="w-full" disabled={busy}>
          Simpan
        </Button>
      </form>
    </main>
  );
}
