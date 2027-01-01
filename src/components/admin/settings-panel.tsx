import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { normalizeWhatsapp } from "@/lib/whatsapp";

import { AdminField, PanelHeader, PhotoPicker, useSave } from "./shared";

const FIELDS = [
  { key: "whatsapp", label: "Nomor WhatsApp", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "instagram_url", label: "Tautan Instagram", type: "url" },
  { key: "address_surabaya", label: "Workshop Surabaya", type: "text" },
  { key: "address_sidoarjo", label: "Workshop Sidoarjo", type: "text" },
  { key: "service_area", label: "Area layanan", type: "text" },
] as const;

export function SettingsPanel() {
  const settings = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();
      if (error) throw error;
      return data;
    },
  });
  if (settings.isError)
    return <p role="alert">Pengaturan tidak dapat dimuat. Muat ulang halaman ini.</p>;
  if (!settings.data) return <p>Memuat…</p>;
  return <SettingsForm row={settings.data} />;
}

function SettingsForm({ row }: { row: Tables<"site_settings"> }) {
  const [form, setForm] = useState(row);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const save = useSave((whatsapp: string) => {
    const { id: _id, updated_at: _updated, ...values } = form;
    return supabase
      .from("site_settings")
      .update({ ...values, whatsapp })
      .eq("id", 1);
  });
  return (
    <form
      className="max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const whatsapp = normalizeWhatsapp(form.whatsapp);
        if (!/^\d{9,15}$/.test(whatsapp)) {
          toast.error("Nomor WhatsApp belum benar.");
          return;
        }
        save.mutate(whatsapp);
      }}
    >
      <PanelHeader title="Kontak & situs" />
      <div className="grid gap-6 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <AdminField key={f.key} id={f.key} label={f.label}>
            <Input
              id={f.key}
              type={f.type}
              required={f.key === "whatsapp"}
              value={form[f.key]}
              onChange={(e) => set({ [f.key]: e.target.value })}
              className="h-11 bg-card"
            />
          </AdminField>
        ))}
      </div>
      <h2 className="pt-4 text-2xl">Perbandingan sebelum dan sesudah</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {(["before", "after"] as const).map((side) => (
          <div key={side} className="space-y-4">
            <AdminField
              id={`${side}_label`}
              label={side === "before" ? "Label foto sebelum" : "Label foto sesudah"}
            >
              <Input
                id={`${side}_label`}
                value={form[`${side}_label`]}
                onChange={(e) => set({ [`${side}_label`]: e.target.value })}
                className="h-11 bg-card"
              />
            </AdminField>
            <PhotoPicker
              id={`${side}_url`}
              max={1}
              photos={form[`${side}_url`] ? [form[`${side}_url`] ?? ""] : []}
              onChange={(p) => set({ [`${side}_url`]: p[0] ?? null })}
            />
          </div>
        ))}
      </div>
      <Button type="submit" className="h-11" disabled={save.isPending}>
        Simpan pengaturan
      </Button>
    </form>
  );
}
