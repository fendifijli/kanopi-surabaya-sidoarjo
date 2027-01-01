import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/admin" });
  },
  head: () => ({
    meta: [{ title: "Masuk Admin | KANOPI STUDIO" }, { name: "robots", content: "noindex" }],
  }),
  component: AuthPage,
});

type Mode = "masuk" | "daftar" | "lupa";
const COPY: Record<Mode, { title: string; action: string }> = {
  masuk: { title: "Masuk ke dashboard", action: "Masuk" },
  daftar: { title: "Buat akun admin", action: "Buat akun" },
  lupa: { title: "Atur ulang kata sandi", action: "Kirim tautan" },
};

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]!" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

const PROVIDER =
  "h-12 w-full gap-2.5 border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] shadow-none hover:bg-white/80 hover:text-[#1F1F1F]";

function AuthPage() {
  const [mode, setMode] = useState<Mode>("masuk");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function provider(name: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(name, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) toast.error("Belum berhasil masuk. Silakan coba lagi.");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setNotice("");
    if (mode === "masuk") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setNotice(
          error.code === "email_not_confirmed"
            ? "Email belum dikonfirmasi. Buka tautan di kotak masuk Anda."
            : "Email atau kata sandi tidak cocok.",
        );
      }
    } else if (mode === "daftar") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      setNotice(
        error
          ? "Akun belum dapat dibuat. Gunakan kata sandi yang lebih kuat, minimal 8 karakter."
          : "Periksa email Anda dan buka tautan konfirmasi untuk melanjutkan.",
      );
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/atur-sandi`,
      });
      setNotice(
        error
          ? "Tautan belum dapat dikirim. Coba lagi sebentar lagi."
          : "Jika email terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim.",
      );
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" aria-label="Kembali ke beranda">
          <Logo />
        </Link>
        <h1 className="display-md mt-10 mb-6">{COPY[mode].title}</h1>
        <div className="space-y-3">
          <Button
            type="button"
            variant="outline"
            className={PROVIDER}
            onClick={() => void provider("google")}
          >
            <GoogleLogo /> Lanjutkan dengan Google
          </Button>
          <Button
            type="button"
            variant="outline"
            className={PROVIDER}
            onClick={() => void provider("lovable")}
          >
            <LovableMark className="size-[18px]!" /> Lanjutkan dengan Lovable
          </Button>
        </div>
        <p className="my-6 text-center text-sm text-muted-foreground">atau dengan email</p>
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="h-12 bg-card text-base"
            />
          </div>
          {mode !== "lupa" && (
            <div className="space-y-2">
              <Label htmlFor="password">Kata sandi</Label>
              <Input
                id="password"
                name="password"
                type="password"
                minLength={mode === "daftar" ? 8 : undefined}
                autoComplete={mode === "daftar" ? "new-password" : "current-password"}
                required
                className="h-12 bg-card text-base"
              />
            </div>
          )}
          {notice && <p role="status">{notice}</p>}
          <Button type="submit" size="xl" className="w-full" disabled={busy}>
            {busy ? "Memproses…" : COPY[mode].action}
          </Button>
        </form>
        <div className="mt-5 flex justify-between text-sm">
          <Button
            variant="link"
            className="px-0"
            onClick={() => {
              setNotice("");
              setMode(mode === "masuk" ? "daftar" : "masuk");
            }}
          >
            {mode === "masuk" ? "Buat akun" : "Kembali masuk"}
          </Button>
          {mode === "masuk" && (
            <Button variant="link" className="px-0" onClick={() => setMode("lupa")}>
              Lupa kata sandi
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
