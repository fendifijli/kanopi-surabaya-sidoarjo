import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

import { AdminField, DeleteButton, PanelHeader, PhotoPicker, useSave } from "./shared";

type Row = Tables<"testimonials">;

export function TestimonialsPanel() {
  const [editing, setEditing] = useState<Row | "baru" | null>(null);
  const list = useQuery({
    queryKey: ["admin", "testimonials"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .order("sort_order")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
  const remove = useSave((id: string) => supabase.from("testimonials").delete().eq("id", id));

  if (editing) {
    return (
      <TestimonialForm row={editing === "baru" ? null : editing} onClose={() => setEditing(null)} />
    );
  }
  return (
    <>
      <PanelHeader title="Testimoni">
        <Button className="h-11" onClick={() => setEditing("baru")}>
          Tambah testimoni
        </Button>
      </PanelHeader>
      {list.isError && <p role="alert">Testimoni tidak dapat dimuat. Muat ulang halaman ini.</p>}
      {list.data?.length === 0 && (
        <p className="max-w-lg text-muted-foreground">
          Bagian testimoni muncul di beranda setelah Anda menambahkan ulasan asli dari pelanggan.
        </p>
      )}
      <ul className="divide-y bg-card">
        {list.data?.map((t) => (
          <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
            <div>
              <p className="font-semibold">
                {t.customer_name}
                {!t.published && " (disembunyikan)"}
              </p>
              <p className="line-clamp-2 text-muted-foreground">{t.review}</p>
            </div>
            <div className="flex">
              <Button
                variant="ghost"
                className="h-11"
                onClick={() => setEditing(t)}
                aria-label={`Ubah testimoni ${t.customer_name}`}
              >
                Ubah
              </Button>
              <DeleteButton
                name={`testimoni ${t.customer_name}`}
                onConfirm={() => remove.mutate(t.id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function TestimonialForm({ row, onClose }: { row: Row | null; onClose: () => void }) {
  const [form, setForm] = useState({
    customer_name: row?.customer_name ?? "",
    review: row?.review ?? "",
    location: row?.location ?? "",
    photo_url: row?.photo_url ?? null,
    sort_order: row?.sort_order ?? 0,
    published: row?.published ?? true,
  });
  const save = useSave(
    () =>
      row
        ? supabase.from("testimonials").update(form).eq("id", row.id)
        : supabase.from("testimonials").insert(form),
    onClose,
  );
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  return (
    <form
      className="max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(undefined);
      }}
    >
      <PanelHeader title={row ? "Ubah testimoni" : "Testimoni baru"} />
      <div className="grid gap-6 sm:grid-cols-2">
        <AdminField id="nama" label="Nama pelanggan">
          <Input
            id="nama"
            required
            value={form.customer_name}
            onChange={(e) => set({ customer_name: e.target.value })}
            className="h-11 bg-card"
          />
        </AdminField>
        <AdminField id="lokasi" label="Lokasi proyek">
          <Input
            id="lokasi"
            value={form.location}
            onChange={(e) => set({ location: e.target.value })}
            className="h-11 bg-card"
          />
        </AdminField>
      </div>
      <AdminField id="ulasan" label="Ulasan asli pelanggan">
        <Textarea
          id="ulasan"
          required
          rows={5}
          value={form.review}
          onChange={(e) => set({ review: e.target.value })}
          className="bg-card"
        />
      </AdminField>
      <AdminField id="foto" label="Foto proyek">
        <PhotoPicker
          id="foto"
          max={1}
          photos={form.photo_url ? [form.photo_url] : []}
          onChange={(p) => set({ photo_url: p[0] ?? null })}
        />
      </AdminField>
      <label className="flex items-center gap-3">
        <Switch checked={form.published} onCheckedChange={(published) => set({ published })} />{" "}
        Tampilkan di situs
      </label>
      <div className="flex gap-3">
        <Button type="submit" className="h-11" disabled={save.isPending}>
          Simpan testimoni
        </Button>
        <Button type="button" variant="ghost" className="h-11" onClick={onClose}>
          Batal
        </Button>
      </div>
    </form>
  );
}
