create type public.app_role as enum ('admin','user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create function public.has_role(_user_id uuid, _role app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.admin_emails (email text primary key);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;
create policy "No client access" on public.admin_emails for select to authenticated using (false);

create function public.claim_admin() returns boolean
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  insert into public.user_roles (user_id, role)
  select u.id, 'admin' from auth.users u
  join public.admin_emails a on lower(a.email) = lower(u.email)
  where u.id = auth.uid() and u.email_confirmed_at is not null
  on conflict do nothing;
  return public.has_role(auth.uid(), 'admin');
end $$;
revoke execute on function public.claim_admin() from public, anon;
grant execute on function public.claim_admin() to authenticated;

create function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  location text not null default '',
  canopy_type text not null,
  material text not null default '',
  description text not null default '',
  photos text[] not null default '{}',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  review text not null,
  location text not null default '',
  photo_url text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp text not null default '',
  email text not null default '',
  instagram_url text not null default '',
  address_surabaya text not null default '',
  address_sidoarjo text not null default '',
  service_area text not null default '',
  before_url text,
  after_url text,
  before_label text not null default 'Sebelum',
  after_label text not null default 'Sesudah',
  updated_at timestamptz not null default now()
);
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text not null,
  location text not null,
  canopy_type text not null,
  dimensions text not null default '',
  message text not null default '',
  photo_paths text[] not null default '{}',
  status text not null default 'baru',
  created_at timestamptz not null default now()
);
create index projects_sort_idx on public.projects (sort_order);
create index inquiries_created_idx on public.inquiries (created_at desc, id);
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

grant select on public.projects, public.testimonials, public.faqs, public.site_settings to anon;
grant select, insert, update, delete on public.projects, public.testimonials, public.faqs to authenticated;
grant select, update on public.site_settings to authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant all on public.projects, public.testimonials, public.faqs, public.site_settings, public.inquiries to service_role;
alter table public.projects enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;
alter table public.inquiries enable row level security;

do $$ declare t text; begin
  foreach t in array array['projects','testimonials','faqs'] loop
    execute format('create policy "Visitors read published" on public.%I for select to anon using (published)', t);
    execute format('create policy "Read published or admin" on public.%I for select to authenticated using (published or (select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admin insert" on public.%I for insert to authenticated with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admin update" on public.%I for update to authenticated using ((select public.has_role((select auth.uid()), ''admin''))) with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admin delete" on public.%I for delete to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
end $$;
create policy "Anyone reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admin updates settings" on public.site_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin reads inquiries" on public.inquiries for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin updates inquiries" on public.inquiries for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes inquiries" on public.inquiries for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admin reads studio files" on storage.objects for select to authenticated using (bucket_id in ('project-photos','inquiry-photos') and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin uploads project photos" on storage.objects for insert to authenticated with check (bucket_id = 'project-photos' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes studio files" on storage.objects for delete to authenticated using (bucket_id in ('project-photos','inquiry-photos') and (select public.has_role((select auth.uid()), 'admin')));

insert into public.site_settings (id, whatsapp, email, instagram_url, address_surabaya, address_sidoarjo, service_area, before_label, after_label) values
(1, '6281330519051', 'premium@kanopisurabayasidoarjo.com', 'https://www.instagram.com/kanopipremium_surabaya/', 'Jl. Rungkut Tengah 3C No. 19, Surabaya', 'Jl. Raya Balai Desa Blurukidul 31, Sidoarjo', 'Surabaya, Sidoarjo, Gresik, Mojokerto, Pasuruan, dan Bangkalan', 'Sebelum · simulasi', 'Sesudah');

insert into public.faqs (question, answer, sort_order) values
('Berapa biaya pemasangan kanopi?', 'Harga mulai dari Rp170.000 per m². Biaya akhir bergantung pada material rangka, jenis atap, ukuran, dan tingkat kerumitan desain. Penawaran rinci kami berikan setelah survei lokasi.', 1),
('Material apa saja yang tersedia?', 'Rangka besi hollow atau baja ringan, dengan pilihan atap Alderon, polycarbonate, spandek, hingga kaca tempered. Sisi bawah dapat diberi plafon PVC agar tampil lebih rapi. Kami membantu memilih yang sesuai dengan fasad dan anggaran Anda.', 2),
('Berapa lama proses pemasangannya?', 'Kanopi sederhana umumnya selesai dalam 1–3 hari, ukuran sedang 3–5 hari, dan desain custom 5–7 hari atau lebih. Cuaca dan kondisi lokasi dapat memengaruhi jadwal.', 3),
('Apakah survei lokasi dikenakan biaya?', 'Tidak. Survei lokasi gratis dan tanpa DP. Tim kami datang untuk mengukur area dan mendiskusikan kebutuhan Anda.', 4),
('Apakah desainnya bisa disesuaikan?', 'Bisa. Ukuran, warna, model, dan material dirancang mengikuti arsitektur rumah atau bangunan Anda.', 5),
('Apakah ada garansi?', 'Ya, kami memberikan garansi servis selama 6 bulan. Syarat dan cakupannya akan dijelaskan bersama penawaran.', 6),
('Wilayah mana saja yang dilayani?', 'Kami melayani Surabaya, Sidoarjo, Gresik, Mojokerto, Pasuruan, Bangkalan, dan sekitarnya.', 7);