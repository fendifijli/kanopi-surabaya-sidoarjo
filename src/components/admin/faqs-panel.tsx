import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

import { AdminField, DeleteButton, PanelHeader, useSave } from "./shared";

type Row = Tables<"faqs">;

export function FaqsPanel() {
  const [editing, setEditing] = useState<Row | "baru" | null>(null);
  const list = useQuery({
    queryKey: ["admin", "faqs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("faqs")
        .select("*")
        .order("sort_order")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
  const remove = useSave((id: string) => supabase.from("faqs").delete().eq("id", id));

  if (editing) {
    const last = list.data?.at(-1)?.sort_order ?? 0;
    return (
      <FaqForm
        row={editing === "baru" ? null : editing}
        nextOrder={last + 1}
        onClose={() => setEditing(null)}
      />
    );
  }
  return (
    <>
      <PanelHeader title="FAQ">
        <Button className="h-11" onClick={() => setEditing("baru")}>
          Tambah pertanyaan
        </Button>
      </PanelHeader>
      {list.isError && <p role="alert">FAQ tidak dapat dimuat. Muat ulang halaman ini.</p>}
      <ul className="divide-y bg-card">
        {list.data?.map((f) => (
          <li key={f.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
            <div>
              <p className="font-semibold">
                {f.question}
                {!f.published && " (disembunyikan)"}
              </p>
              <p className="line-clamp-2 text-muted-foreground">{f.answer}</p>
            </div>
            <div className="flex">
              <Button
                variant="ghost"
                className="h-11"
                onClick={() => setEditing(f)}
                aria-label={`Ubah: ${f.question}`}
              >
                Ubah
              </Button>
              <DeleteButton name="pertanyaan ini" onConfirm={() => remove.mutate(f.id)} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function FaqForm({
  row,
  nextOrder,
  onClose,
}: {
  row: Row | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    question: row?.question ?? "",
    answer: row?.answer ?? "",
    sort_order: row?.sort_order ?? nextOrder,
    published: row?.published ?? true,
  });
  const save = useSave(
    () =>
      row
        ? supabase.from("faqs").update(form).eq("id", row.id)
        : supabase.from("faqs").insert(form),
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
      <PanelHeader title={row ? "Ubah pertanyaan" : "Pertanyaan baru"} />
      <AdminField id="pertanyaan" label="Pertanyaan">
        <Input
          id="pertanyaan"
          required
          value={form.question}
          onChange={(e) => set({ question: e.target.value })}
          className="h-11 bg-card"
        />
      </AdminField>
      <AdminField id="jawaban" label="Jawaban">
        <Textarea
          id="jawaban"
          required
          rows={6}
          value={form.answer}
          onChange={(e) => set({ answer: e.target.value })}
          className="bg-card"
        />
      </AdminField>
      <AdminField id="urutan" label="Urutan tampil">
        <Input
          id="urutan"
          type="number"
          step={1}
          value={form.sort_order}
          onChange={(e) => set({ sort_order: Math.trunc(Number(e.target.value)) })}
          className="h-11 w-32 bg-card"
        />
      </AdminField>
      <label className="flex items-center gap-3">
        <Switch checked={form.published} onCheckedChange={(published) => set({ published })} />{" "}
        Tampilkan di situs
      </label>
      <div className="flex gap-3">
        <Button type="submit" className="h-11" disabled={save.isPending}>
          Simpan pertanyaan
        </Button>
        <Button type="button" variant="ghost" className="h-11" onClick={onClose}>
          Batal
        </Button>
      </div>
    </form>
  );
}
