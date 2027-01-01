import alderon from "@/assets/layanan-alderon.webp.asset.json";
import besi from "@/assets/layanan-besi-minimalis.webp.asset.json";
import carport from "@/assets/layanan-carport.webp.asset.json";
import kaca from "@/assets/layanan-kaca.webp.asset.json";
import komersial from "@/assets/layanan-komersial.webp.asset.json";
import polycarbonate from "@/assets/layanan-polycarbonate.webp.asset.json";

import { CANOPY_TYPES, type CanopyType } from "./canopy-types";

export { CANOPY_TYPES, type CanopyType };

export interface Service {
  type: CanopyType;
  anchor: string;
  image: string;
  alt: string;
  summary: string;
  detail: string;
}

export const SERVICES: Service[] = [
  {
    type: "Kanopi Besi Minimalis",
    anchor: "besi-minimalis",
    image: besi.url,
    alt: "Kanopi rangka besi hitam di depan rumah dua lantai",
    summary: "Garis tegas dan rangka ramping yang mempertegas karakter fasad modern.",
    detail:
      "Rangka besi hollow dengan profil bersih, warna dan kerapatan grid mengikuti arsitektur rumah. Cocok untuk teras, balkon, maupun area masuk.",
  },
  {
    type: "Kanopi Kaca",
    anchor: "kaca",
    image: kaca.url,
    alt: "Kanopi kaca dengan rangka gelap di rumah modern",
    summary: "Cahaya alami tetap masuk, pandangan ke langit tetap terbuka.",
    detail:
      "Kaca tempered di atas rangka presisi untuk tampilan ringan dan mewah. Pilihan tepat bila fasad ingin tetap terlihat utuh.",
  },
  {
    type: "Kanopi Alderon",
    anchor: "alderon",
    image: alderon.url,
    alt: "Kanopi atap gelombang putih dengan rangka krem",
    summary: "Atap putih bergelombang yang rapi, membantu meredam panas dan suara hujan.",
    detail:
      "Atap berongga yang nyaman untuk iklim tropis. Warna terangnya membuat area di bawah kanopi terasa bersih dan lapang.",
  },
  {
    type: "Kanopi Polycarbonate",
    anchor: "polycarbonate",
    image: polycarbonate.url,
    alt: "Kanopi polycarbonate lengkung transparan di depan rumah",
    summary: "Ringan, tembus cahaya, dan tersedia dalam beragam rona.",
    detail:
      "Lembaran polycarbonate meneruskan cahaya tanpa terik berlebih. Dapat dibuat datar maupun melengkung sesuai bentuk bangunan.",
  },
  {
    type: "Kanopi Carport",
    anchor: "carport",
    image: carport.url,
    alt: "Carport beratap dengan mobil di bawahnya saat senja",
    summary: "Perlindungan kendaraan yang menyatu dengan wajah rumah.",
    detail:
      "Bentang, kemiringan, dan talang dirancang sesuai ukuran kendaraan dan lahan. Plafon PVC motif kayu dapat ditambahkan untuk hasil yang lebih hangat.",
  },
  {
    type: "Kanopi Komersial",
    anchor: "komersial",
    image: komersial.url,
    alt: "Kanopi kain berwarna kuning di depan bangunan usaha",
    summary: "Kesan pertama yang layak untuk ruko, kafe, dan tempat usaha.",
    detail:
      "Menaungi pengunjung sekaligus memperkuat identitas bangunan usaha Anda. Ukuran dan material disesuaikan dengan alur pengunjung.",
  },
];

export const PROCESS = [
  { title: "Konsultasi", text: "Ceritakan kebutuhan, gaya rumah, dan kisaran anggaran Anda." },
  { title: "Survei Lokasi", text: "Tim datang mengukur area dan memeriksa kondisi bangunan." },
  { title: "Proposal Desain", text: "Anda menerima usulan model, material, dan penawaran harga." },
  { title: "Produksi", text: "Rangka dikerjakan di workshop sesuai ukuran yang disepakati." },
  { title: "Pemasangan", text: "Kanopi dipasang dengan sambungan rapi dan talang yang tertata." },
  { title: "Inspeksi Akhir", text: "Hasil diperiksa bersama Anda sebelum serah terima." },
] as const;
