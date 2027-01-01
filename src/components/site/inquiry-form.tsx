import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, MessageCircle, X } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CANOPY_TYPES } from "@/lib/canopy-types";
import { submitInquiry } from "@/lib/inquiry.functions";
import { inquirySchema, MAX_PHOTOS, readInquiry, type Inquiry } from "@/lib/inquiry-schema";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { inquiryMessage, whatsappLink } from "@/lib/whatsapp";

const FIELD = "h-12 rounded-sm text-base shadow-none md:text-base";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-base">
        {label}
      </Label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function InquiryForm({
  whatsapp,
  defaultType,
}: {
  whatsapp: string;
  defaultType?: string | undefined;
}) {
  const uid = useId();
  const submit = useServerFn(submitInquiry);
  const [errors, setErrors] = useState<Partial<Record<keyof Inquiry, string>>>({});
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [sent, setSent] = useState<{ inquiry: Inquiry; missingPhotos: number } | null>(null);

  const send = useMutation({
    mutationFn: async ({ form, inquiry }: { form: FormData; inquiry: Inquiry }) => {
      const result = await submit({ data: form });
      if (!result.ok) throw new Error("Permintaan belum tersimpan");
      return { inquiry, missingPhotos: result.missingPhotos };
    },
    onSuccess: setSent,
  });

  async function addPhotos(files: File[]) {
    setPhotoError("");
    const room = MAX_PHOTOS - photos.length;
    if (files.length > room) setPhotoError(`Maksimal ${MAX_PHOTOS} foto.`);
    try {
      const ready = await Promise.all(files.slice(0, room).map(shrinkPhoto));
      setPhotos((current) => [...current, ...ready].slice(0, MAX_PHOTOS));
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "Foto tidak dapat dibaca.");
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (send.isPending) return;
    const form = new FormData(event.currentTarget);
    const parsed = inquirySchema.safeParse(readInquiry(form));
    if (!parsed.success) {
      const next: Partial<Record<keyof Inquiry, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Inquiry;
        next[key] ??= issue.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    setErrors({});
    form.delete("photos");
    for (const photo of photos) form.append("photos", photo);
    send.mutate({ form, inquiry: parsed.data });
  }

  if (sent) {
    return (
      <div role="status" className="border-t-2 border-gold pt-8">
        <h3 className="display-md">Terima kasih, {sent.inquiry.name}.</h3>
        <p className="mt-3 max-w-lg leading-relaxed text-muted-foreground">
          Permintaan Anda sudah kami terima. Lanjutkan ke WhatsApp untuk mulai berbicara langsung;
          pesannya sudah kami siapkan dari isian Anda.
        </p>
        {sent.missingPhotos > 0 && (
          <p className="mt-3 text-destructive">
            {sent.missingPhotos} foto gagal terkirim. Silakan kirim lewat WhatsApp.
          </p>
        )}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {whatsapp && (
            <Button asChild variant="gold" size="xl">
              <a
                href={whatsappLink(whatsapp, inquiryMessage(sent.inquiry))}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="size-5!" aria-hidden="true" /> Lanjut ke WhatsApp
              </a>
            </Button>
          )}
          <Button
            variant="line"
            size="xl"
            onClick={() => {
              setSent(null);
              setPhotos([]);
            }}
          >
            Kirim permintaan lain
          </Button>
        </div>
      </div>
    );
  }

  const text = (key: keyof Inquiry) => ({
    id: `${uid}-${key}`,
    name: key,
    "aria-invalid": Boolean(errors[key]),
    ...(errors[key] ? { "aria-describedby": `${uid}-${key}-error` } : {}),
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 sm:grid-cols-2">
      <Field id={`${uid}-name`} label="Nama" error={errors.name}>
        <Input {...text("name")} autoComplete="name" maxLength={100} className={FIELD} />
      </Field>
      <Field id={`${uid}-whatsapp`} label="Nomor WhatsApp" error={errors.whatsapp}>
        <Input
          {...text("whatsapp")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08…"
          maxLength={25}
          className={FIELD}
        />
      </Field>
      <div className="sm:col-span-2">
        <Field id={`${uid}-location`} label="Lokasi proyek" error={errors.location}>
          <Input
            {...text("location")}
            placeholder="Perumahan, kecamatan, kota"
            maxLength={200}
            className={FIELD}
          />
        </Field>
      </div>
      <Field id={`${uid}-canopy_type`} label="Jenis kanopi" error={errors.canopy_type}>
        <Select
          name="canopy_type"
          {...(CANOPY_TYPES.some((t) => t === defaultType) && defaultType
            ? { defaultValue: defaultType }
            : {})}
        >
          <SelectTrigger
            id={`${uid}-canopy_type`}
            aria-invalid={Boolean(errors.canopy_type)}
            className={`${FIELD} focus:ring-2`}
          >
            <SelectValue placeholder="Pilih jenis" />
          </SelectTrigger>
          <SelectContent>
            {CANOPY_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="py-2.5 text-base">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field id={`${uid}-dimensions`} label="Perkiraan ukuran (opsional)" error={errors.dimensions}>
        <Input
          {...text("dimensions")}
          placeholder="Contoh: 4 × 6 meter"
          maxLength={100}
          className={FIELD}
        />
      </Field>
      <div className="sm:col-span-2">
        <Field id={`${uid}-message`} label="Pesan tambahan (opsional)" error={errors.message}>
          <Textarea
            {...text("message")}
            rows={4}
            maxLength={2000}
            className="rounded-sm text-base shadow-none md:text-base"
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <p className="mb-2 text-base font-medium">Foto lokasi (opsional, maks. {MAX_PHOTOS})</p>
        <div className="flex flex-wrap gap-3">
          {photos.map((photo, i) => (
            <div
              key={`${photo.name}-${photo.size}-${i}`}
              className="flex h-12 max-w-full items-center gap-2 border border-input pl-3"
            >
              <span className="max-w-44 truncate text-sm">{photo.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label={`Hapus foto ${photo.name}`}
                onClick={() => setPhotos((list) => list.filter((_, n) => n !== i))}
              >
                <X />
              </Button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className="flex h-12 cursor-pointer items-center gap-2 border border-dashed border-input px-4 transition-colors hover:border-gold has-focus-visible:outline-2 has-focus-visible:outline-ring">
              <ImagePlus className="size-5 text-gold-deep" aria-hidden="true" /> Tambah foto
              <input
                type="file"
                multiple
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  void addPhotos([...(e.target.files ?? [])]);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
        {photoError && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {photoError}
          </p>
        )}
      </div>
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" aria-label="Kosongkan isian ini" />
      </div>
      <div className="sm:col-span-2">
        {send.isError && (
          <p role="alert" className="mb-4 text-destructive">
            Permintaan belum terkirim. Periksa koneksi Anda lalu coba lagi.
          </p>
        )}
        <Button
          type="submit"
          variant="gold"
          size="xl"
          disabled={send.isPending}
          className="w-full sm:w-auto"
        >
          {send.isPending ? "Mengirim…" : "Kirim permintaan konsultasi"}
        </Button>
      </div>
    </form>
  );
}
