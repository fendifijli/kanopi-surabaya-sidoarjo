import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { STORAGE_PREFIX } from "@/lib/storage-path";
import { whatsappLink } from "@/lib/whatsapp";

import { DeleteButton, PanelHeader, StoredPhoto, useSave } from "./shared";

const STATUS = { baru: "Baru", dihubungi: "Dihubungi", selesai: "Selesai" };
const PAGE = 20;
const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

export function InquiriesPanel() {
  const [size, setSize] = useState(PAGE);
  const list = useQuery({
    queryKey: ["admin", "inquiries", size],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("inquiries")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id")
        .range(0, size - 1);
      if (error) throw error;
      return { rows: data, count: count ?? data.length };
    },
  });
  const setStatus = useSave(({ id, status }: { id: string; status: string }) =>
    supabase.from("inquiries").update({ status }).eq("id", id),
  );
  const remove = useSave(async ({ id, photos }: { id: string; photos: string[] }) => {
    if (photos.length > 0) {
      const { error } = await supabase.storage.from("inquiry-photos").remove(photos);
      if (error) return { error };
    }
    return supabase.from("inquiries").delete().eq("id", id);
  });

  return (
    <>
      <PanelHeader title="Permintaan konsultasi" />
      {list.isPending && <p>Memuat…</p>}
      {list.isError && <p role="alert">Permintaan tidak dapat dimuat. Muat ulang halaman ini.</p>}
      {list.data?.rows.length === 0 && (
        <p className="text-muted-foreground">
          Belum ada permintaan. Isian formulir dari pengunjung akan muncul di sini.
        </p>
      )}
      <ul className="space-y-4">
        {list.data?.rows.map((item) => (
          <li key={item.id} className="bg-card p-5 md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl">{item.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {date.format(new Date(item.created_at))}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Select
                  value={item.status}
                  onValueChange={(status) => setStatus.mutate({ id: item.id, status })}
                >
                  <SelectTrigger className="h-11 w-36" aria-label={`Status ${item.name}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <DeleteButton
                  name={`permintaan ${item.name}`}
                  onConfirm={() => remove.mutate({ id: item.id, photos: item.photo_paths })}
                />
              </div>
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              {[
                ["Lokasi", item.location],
                ["Jenis", item.canopy_type],
                ["Ukuran", item.dimensions || "Belum diisi"],
              ].map(([term, value]) => (
                <div key={term}>
                  <dt className="text-sm text-muted-foreground">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {item.message && <p className="mt-5 max-w-3xl whitespace-pre-line">{item.message}</p>}
            {item.photo_paths.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                {item.photo_paths.map((path, i) => (
                  <StoredPhoto
                    key={path}
                    bucket="inquiry-photos"
                    photo={STORAGE_PREFIX + path}
                    alt={`Foto lokasi ${i + 1} dari ${item.name}`}
                    className="aspect-[4/3] w-full bg-secondary object-contain"
                  />
                ))}
              </div>
            )}
            <Button asChild className="mt-6 h-11">
              <a
                href={whatsappLink(
                  item.whatsapp,
                  `Halo ${item.name}, kami dari KANOPI STUDIO. Terima kasih atas permintaan konsultasi ${item.canopy_type}.`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle aria-hidden="true" /> Balas {item.whatsapp}
              </a>
            </Button>
          </li>
        ))}
      </ul>
      {list.data && list.data.count > list.data.rows.length && (
        <Button variant="line" className="mt-6 h-11" onClick={() => setSize(size + PAGE)}>
          Muat lebih banyak
        </Button>
      )}
    </>
  );
}
