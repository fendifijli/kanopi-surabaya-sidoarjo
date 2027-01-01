import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Trash2, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { PROJECT_BUCKET, STORAGE_PREFIX, storagePath } from "@/lib/storage-path";

/** Runs a write, then refreshes both the dashboard lists and the public pages. */
export function useSave<T>(
  write: (input: T) => PromiseLike<{ error: unknown }>,
  done?: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: T) => {
      const { error } = await write(input);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Perubahan tersimpan");
      done?.();
    },
    onError: (error) => {
      const duplicate =
        typeof error === "object" &&
        "code" in error &&
        (error as { code: unknown }).code === "23505";
      toast.error(
        duplicate ? "Judul ini sudah dipakai. Gunakan judul lain." : "Perubahan belum tersimpan.",
      );
    },
  });
}

export function PanelHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="display-md">{title}</h1>
      {children}
    </div>
  );
}

export function AdminField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export function DeleteButton({ name, onConfirm }: { name: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label={`Hapus ${name}`}
        >
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus {name}?</AlertDialogTitle>
          <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Hapus</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Shows a stored photo, signing it first when it lives in a private bucket. */
export function StoredPhoto({
  photo,
  bucket = PROJECT_BUCKET,
  alt,
  className,
}: {
  photo: string;
  bucket?: string;
  alt: string;
  className?: string;
}) {
  const path = storagePath(photo);
  const signed = useQuery({
    queryKey: ["admin", "photo", bucket, path],
    enabled: path !== null,
    staleTime: 30 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path ?? "", 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
  const src = path ? signed.data : photo;
  return src ? (
    <img src={src} alt={alt} loading="lazy" className={className} />
  ) : (
    <div className={className} />
  );
}

export function PhotoPicker({
  id,
  photos,
  onChange,
  max = 12,
}: {
  id: string;
  photos: string[];
  onChange: (photos: string[]) => void;
  max?: number;
}) {
  const [busy, setBusy] = useState(false);

  async function upload(files: File[]) {
    setBusy(true);
    try {
      const added: string[] = [];
      for (const file of files.slice(0, max === 1 ? 1 : max - photos.length)) {
        const ready = await shrinkPhoto(file);
        const path = `${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage.from(PROJECT_BUCKET).upload(path, ready);
        if (error) throw new Error("Foto belum terunggah. Silakan coba lagi.");
        added.push(STORAGE_PREFIX + path);
      }
      if (added.length > 0) onChange(max === 1 ? added : [...photos, ...added]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Foto belum terunggah.");
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-wrap gap-3">
      {photos.map((photo, i) => (
        <div key={photo} className="relative w-32">
          <StoredPhoto
            photo={photo}
            alt={`Foto ${i + 1}`}
            className="aspect-square w-full bg-secondary object-cover"
          />
          <Button
            type="button"
            size="icon"
            className="absolute top-1 right-1 size-9"
            aria-label={`Lepas foto ${i + 1}`}
            onClick={() => onChange(photos.filter((p) => p !== photo))}
          >
            <X />
          </Button>
          {max > 1 && (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="w-full px-0"
              disabled={i === 0}
              onClick={() => onChange([photo, ...photos.filter((p) => p !== photo)])}
            >
              {i === 0 ? "Foto utama" : "Jadikan utama"}
            </Button>
          )}
        </div>
      ))}
      <label className="flex size-32 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-input text-sm hover:border-gold-deep has-focus-visible:outline-2 has-focus-visible:outline-ring">
        <ImagePlus className="size-5" aria-hidden="true" />
        {busy ? "Mengunggah…" : max === 1 && photos.length > 0 ? "Ganti foto" : "Unggah foto"}
        <input
          id={id}
          type="file"
          accept="image/*"
          multiple={max > 1}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            void upload([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}
