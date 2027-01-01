import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function PageError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="shell flex min-h-svh flex-col items-start justify-center gap-6">
      <h1 className="display-lg">Halaman gagal dimuat</h1>
      <Button
        size="xl"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Coba lagi
      </Button>
    </div>
  );
}

export function PageNotFound() {
  return (
    <div className="shell flex min-h-svh flex-col items-start justify-center gap-6">
      <h1 className="display-lg">Halaman tidak ditemukan</h1>
      <Button asChild size="xl">
        <a href="/portofolio">Lihat portofolio</a>
      </Button>
    </div>
  );
}
