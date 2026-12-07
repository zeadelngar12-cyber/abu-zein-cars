create table if not exists public.shop (
  id int primary key default 1,
  name text not null default 'أبو زين للعربيات',
  tagline text,
  intro text,
  phone text,
  whatsapp text,
  address text,
  hours text,
  maps_query text,
  logo_url text,
  hero_url text,
  updated_at timestamptz default now(),
  constraint shop_singleton check (id = 1)
);

create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  year int,
  price numeric,
  mileage int,
  transmission text,
  fuel text,
  color text,
  status text default 'متاحة',
  photos text[] default '{}',
  docs text[] default '{}',
  docs_public boolean default false,  -- صور الأوراق مش بتظهر للزوار غير لما دي تبقى true
  inspection jsonb default '{"summary":"","date":"","items":[]}'::jsonb,
  rating jsonb default '{"overall":0,"verdict":"","breakdown":[]}'::jsonb,
  is_hidden boolean default false,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.shop enable row level security;
alter table public.cars enable row level security;

drop policy if exists "shop public read" on public.shop;
drop policy if exists "cars public read" on public.cars;
drop policy if exists "shop admin write" on public.shop;
drop policy if exists "cars admin write" on public.cars;

create policy "shop public read" on public.shop for select using (true);
create policy "cars public read" on public.cars for select using (is_hidden = false);

create policy "shop admin write" on public.shop for all to authenticated
  using (auth.jwt() ->> 'email' = 'zeadelngar12+abuzein@gmail.com')
  with check (auth.jwt() ->> 'email' = 'zeadelngar12+abuzein@gmail.com');

create policy "cars admin write" on public.cars for all to authenticated
  using (auth.jwt() ->> 'email' = 'zeadelngar12+abuzein@gmail.com')
  with check (auth.jwt() ->> 'email' = 'zeadelngar12+abuzein@gmail.com');

insert into public.shop (id) values (1) on conflict (id) do nothing;

insert into storage.buckets (id, name, public) values ('cars','cars',true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('shop','shop',true) on conflict (id) do nothing;

drop policy if exists "photos public read" on storage.objects;
drop policy if exists "photos admin insert" on storage.objects;
drop policy if exists "photos admin update" on storage.objects;
drop policy if exists "photos admin delete" on storage.objects;

create policy "photos public read" on storage.objects for select
  using (bucket_id in ('cars','shop'));

create policy "photos admin insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('cars','shop') and auth.jwt() ->> 'email' = 'zeadelngar12+abuzein@gmail.com');

create policy "photos admin update" on storage.objects for update to authenticated
  using (bucket_id in ('cars','shop') and auth.jwt() ->> 'email' = 'zeadelngar12+abuzein@gmail.com');

create policy "photos admin delete" on storage.objects for delete to authenticated
  using (bucket_id in ('cars','shop') and auth.jwt() ->> 'email' = 'zeadelngar12+abuzein@gmail.com');

-- =========================================================
-- مستندات العربيات في باكت خاص (مش متاح للزوار)
-- الصور بتتخزن في bucket اسمه car-docs، والزائر بياخد لينك مؤقت
-- (ساعة) وبيتولّد بس لو docs_public = true للعربية دي.
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('car-docs', 'car-docs', false, 10485760)
on conflict (id) do update set public = false;

-- الأدمن بس (بالإيميل بتاعه) يرفع/يمسح في الباكت ده
create policy car_docs_admin_rw on storage.objects for all to authenticated
  using (bucket_id = 'car-docs' and (auth.jwt() ->> 'email') = 'zeadelngar12+abuzein@gmail.com')
  with check (bucket_id = 'car-docs' and (auth.jwt() ->> 'email') = 'zeadelngar12+abuzein@gmail.com');

-- الزوار: يقدروا يعملوا لينك مؤقت لملف بيخص عربية صاحب المعرض فعّل عرض أوراقها
create policy car_docs_approved_read on storage.objects for select to anon
  using (
    bucket_id = 'car-docs'
    and exists (
      select 1 from public.cars c
      where c.docs_public = true and c.is_hidden = false
        and storage.objects.name = any (c.docs)
    )
  );
