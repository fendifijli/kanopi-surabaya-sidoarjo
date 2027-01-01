import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";
import { CANOPY_TYPES } from "@/lib/canopy-types";

import { AdminField, DeleteButton, PanelHeader, PhotoPicker, StoredPhoto, useSave } from "./shared";

const EMPTY: TablesInsert<"projects"> & { photos: string[]; published: boolean } = {
  slug: "",
  title: "",
  location: "",
  canopy_type: CANOPY_TYPES[0],
  material: "",
  description: "",
  photos: [],
  sort_order: 0,
  published: true,
};

const slugify = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || crypto.randomUUID();

export function ProjectsPanel() {
  const [editing, setEditing] = useState<Tables<"projects"> | "baru" | null>(null);
  const list = useQuery({
    queryKey: ["admin", "projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
  const remove = useSave((id: string) => supabase.from("projects").delete().eq("id", id));

  if (editing) {
    return (
      <ProjectForm
        key={editing === "baru" ? "baru" : editing.id}
        project={editing === "baru" ? null : editing}
        onClose={() => setEditing(null)}
      />
    );
  }
  return (
    <>
      <PanelHeader title="Proyek">
        <Button className="h-11" onClick={() => setEditing("baru")}>
          Tambah proyek
        </Button>
      </PanelHeader>
      {list.isPending && <p>Memuat…</p>}
      {list.isError && <p role="alert">Proyek tidak dapat dimuat. Muat ulang halaman ini.</p>}
      <ul className="divide-y bg-card">
        {list.data?.map((p) => (
          <li
            key={p.id}
            className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4 p-3"
          >
            {p.photos[0] ? (
              <StoredPhoto photo={p.photos[0]} alt="" className="size-18 object-cover" />
            ) : (
              <div className="size-18 bg-secondary" />
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold">{p.title}</p>
              <p className="truncate text-sm text-muted-foreground">
                {p.published ? "" : "Disembunyikan · "}
                {p.canopy_type} · {p.location}
              </p>
            </div>
            <div className="flex">
              <Button
                variant="ghost"
                className="h-11"
                onClick={() => setEditing(p)}
                aria-label={`Ubah ${p.title}`}
              >
                Ubah
              </Button>
              <DeleteButton name={p.title} onConfirm={() => remove.mutate(p.id)} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ProjectForm({
  project,
  onClose,
}: {
  project: Tables<"projects"> | null;
  onClose: () => void;
}) {
  const [form, setForm] = useState({ ...EMPTY, ...project });
  const save = useSave(() => {
    const values = {
      title: form.title.trim(),
      location: form.location ?? "",
      canopy_type: form.canopy_type,
      material: form.material ?? "",
      description: form.description ?? "",
      photos: form.photos,
      sort_order: form.sort_order ?? 0,
      published: form.published,
    };
    return project
      ? supabase.from("projects").update(values).eq("id", project.id)
      : supabase.from("projects").insert({ ...values, slug: slugify(form.title) });
  }, onClose);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate(undefined);
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-6">
      <PanelHeader title={project ? "Ubah proyek" : "Proyek baru"} />
      <AdminField id="foto" label="Foto proyek">
        <PhotoPicker id="foto" photos={form.photos} onChange={(photos) => set({ photos })} />
      </AdminField>
      <AdminField id="judul" label="Judul">
        <Input
          id="judul"
          required
          maxLength={120}
          value={form.title}
          onChange={(e) => set({ title: e.target.value })}
          className="h-11 bg-card"
        />
      </AdminField>
      <div className="grid gap-6 sm:grid-cols-2">
        <AdminField id="lokasi" label="Lokasi">
          <Input
            id="lokasi"
            value={form.location ?? ""}
            onChange={(e) => set({ location: e.target.value })}
            className="h-11 bg-card"
          />
        </AdminField>
        <AdminField id="jenis" label="Jenis kanopi">
          <Select value={form.canopy_type} onValueChange={(canopy_type) => set({ canopy_type })}>
            <SelectTrigger id="jenis" className="h-11 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CANOPY_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </AdminField>
        <AdminField id="material" label="Material">
          <Input
            id="material"
            value={form.material ?? ""}
            onChange={(e) => set({ material: e.target.value })}
            className="h-11 bg-card"
          />
        </AdminField>
        <AdminField id="urutan" label="Urutan tampil (kecil lebih dulu)">
          <Input
            id="urutan"
            type="number"
            step={1}
            value={form.sort_order ?? 0}
            onChange={(e) => set({ sort_order: Math.trunc(Number(e.target.value)) })}
            className="h-11 bg-card"
          />
        </AdminField>
      </div>
      <AdminField id="deskripsi" label="Deskripsi">
        <Textarea
          id="deskripsi"
          rows={5}
          value={form.description ?? ""}
          onChange={(e) => set({ description: e.target.value })}
          className="bg-card"
        />
      </AdminField>
      <label className="flex items-center gap-3">
        <Switch checked={form.published} onCheckedChange={(published) => set({ published })} />{" "}
        Tampilkan di situs
      </label>
      <div className="flex gap-3">
        <Button type="submit" className="h-11" disabled={save.isPending}>
          Simpan proyek
        </Button>
        <Button type="button" variant="ghost" className="h-11" onClick={onClose}>
          Batal
        </Button>
      </div>
    </form>
  );
}
