-- Tambang Gua — setup akun pemain (username + PIN 4 angka) dan simpanan progres di cloud.
-- Jalankan SEKALI di Supabase: SQL Editor → tempel seluruh berkas ini → Run.
-- Aman dijalankan ulang (memakai IF NOT EXISTS / CREATE OR REPLACE) dan hanya menambah objek berawalan tg_.
-- Pola sama dengan game lain (kg_*, nb_*): RLS aktif tanpa kebijakan, semua akses lewat fungsi SECURITY DEFINER.
-- Fungsi guru memakai kg_cek_guru() dari setup Penjaga Kode (kode guru yang sama). Jalankan setup itu dulu bila belum ada.

create table if not exists public.tg_siswa (
  username        text primary key,
  pin_hash        text not null,
  nama            text not null,
  salah_pin       smallint not null default 0,
  terkunci_sampai timestamptz,
  maks_tingkat    integer not null default 0,
  bintang         integer not null default 0,
  dibuat          timestamptz not null default now(),
  terakhir        timestamptz not null default now()
);

create table if not exists public.tg_data (
  username   text primary key references public.tg_siswa(username) on delete cascade on update cascade,
  data       jsonb not null,
  diperbarui timestamptz not null default clock_timestamp()
);

create table if not exists public.tg_pengaturan (
  kunci text primary key,
  nilai text not null
);
insert into public.tg_pengaturan (kunci, nilai) values ('pendaftaran', 'buka') on conflict do nothing;

alter table public.tg_siswa      enable row level security;
alter table public.tg_data       enable row level security;
alter table public.tg_pengaturan enable row level security;
revoke all on public.tg_siswa, public.tg_data, public.tg_pengaturan from anon, authenticated;

create index if not exists tg_siswa_papan_idx on public.tg_siswa (maks_tingkat desc, bintang desc);

-- PIN dari Data Sekolah. Bila Data Sekolah belum terpasang, PIN dicocokkan seperti biasa
create schema if not exists private;
do $do$ begin if to_regprocedure('private.pj_pin(text,text,text,text)') is null then
  execute $e$create function private.pj_pin(p_app text, p_user text, p_pin text, p_hash text) returns text language sql security definer set search_path = '' as $s$ select case when extensions.crypt(p_pin, p_hash) = p_hash then 'ya' else 'tidak' end $s$ $e$;
  execute 'revoke all on function private.pj_pin(text,text,text,text) from public';
end if; end $do$;

-- verifikasi username + PIN (kunci 5 menit setelah 5 kali salah)
create or replace function public.tg_verifikasi(p_username text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare s public.tg_siswa%rowtype; c text;
begin
  select * into s from public.tg_siswa where username = lower(trim(coalesce(p_username, ''))) for update;
  if not found then
    perform pg_sleep(0.4);
    return jsonb_build_object('ok', false, 'pesan', 'Username atau PIN salah.');
  end if;
  if s.terkunci_sampai = 'infinity' then return jsonb_build_object('ok', false, 'pesan', 'Akun ini sedang tidak aktif. Tanyakan kepada gurumu.'); end if;
  if s.terkunci_sampai is not null and s.terkunci_sampai > now() then
    return jsonb_build_object('ok', false, 'pesan', 'Terlalu banyak salah PIN. Tunggu ' || greatest(1, ceil(extract(epoch from s.terkunci_sampai - now()) / 60)::int) || ' menit, atau minta guru membuat PIN baru.');
  end if;
  c := private.pj_pin('tg', s.username, p_pin, s.pin_hash);
  if c = 'lama' then return jsonb_build_object('ok', false, 'pesan', 'PIN-mu sudah diganti. Pakai username dan PIN di kartu akun sekolah.'); end if;
  if c = 'ya' then
    if s.salah_pin > 0 or s.terkunci_sampai is not null then
      update public.tg_siswa set salah_pin = 0, terkunci_sampai = null where username = s.username;
    end if;
    return jsonb_build_object('ok', true, 'username', s.username, 'nama', s.nama);
  end if;
  if s.salah_pin + 1 >= 5 then
    update public.tg_siswa set salah_pin = 0, terkunci_sampai = now() + interval '5 minutes' where username = s.username;
    return jsonb_build_object('ok', false, 'pesan', 'Terlalu banyak salah PIN. Tunggu 5 menit, atau minta guru mereset PIN.');
  end if;
  update public.tg_siswa set salah_pin = salah_pin + 1 where username = s.username;
  return jsonb_build_object('ok', false, 'pesan', 'Username atau PIN salah.');
end $$;

-- daftar akun baru (boleh sekaligus mengunggah progres yang sudah ada di perangkat)
create or replace function public.tg_daftar(p_username text, p_pin text, p_nama text, p_data jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare
  v_user text := lower(trim(coalesce(p_username, '')));
  v_nama text := trim(coalesce(p_nama, ''));
  v_ts timestamptz := clock_timestamp();
  v_maks int := 0; v_bin int := 0;
begin
  if coalesce((select nilai from public.tg_pengaturan where kunci = 'pendaftaran'), 'buka') = 'tutup' then
    return jsonb_build_object('ok', false, 'pesan', 'Pendaftaran sedang ditutup. Minta bantuan guru.');
  end if;
  if v_user !~ '^[a-z0-9_.]{3,20}$' then
    return jsonb_build_object('ok', false, 'pesan', 'Username: 3 sampai 20 karakter, hanya huruf kecil, angka, titik, atau garis bawah.');
  end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    return jsonb_build_object('ok', false, 'pesan', 'PIN harus 4 angka.');
  end if;
  if char_length(v_nama) not between 1 and 30 then
    return jsonb_build_object('ok', false, 'pesan', 'Nama panggilan 1 sampai 30 karakter.');
  end if;
  if p_data is not null and (jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 250000) then
    return jsonb_build_object('ok', false, 'pesan', 'Data progres tidak valid.');
  end if;
  if p_data is not null then
    if (p_data ->> 'maxLevel') ~ '^[0-9]{1,6}$' then v_maks := (p_data ->> 'maxLevel')::int; end if;
    if (p_data ->> 'stars') ~ '^[0-9]{1,6}$' then v_bin := (p_data ->> 'stars')::int; end if;
  end if;
  begin
    insert into public.tg_siswa (username, pin_hash, nama, maks_tingkat, bintang)
    values (v_user, extensions.crypt(p_pin, extensions.gen_salt('bf')), v_nama, v_maks, v_bin);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'pesan', 'Username sudah dipakai. Pilih yang lain.');
  end;
  if p_data is not null then
    insert into public.tg_data (username, data, diperbarui) values (v_user, p_data, v_ts);
  end if;
  return jsonb_build_object('ok', true, 'username', v_user, 'nama', v_nama,
                            'data', p_data, 'diperbarui', case when p_data is null then null else to_jsonb(v_ts) end);
end $$;

-- masuk: kembalikan profil + progres tersimpan
create or replace function public.tg_masuk(p_username text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v jsonb := public.tg_verifikasi(p_username, p_pin); d public.tg_data%rowtype;
begin
  if not (v ->> 'ok')::boolean then return v; end if;
  update public.tg_siswa set terakhir = now() where username = v ->> 'username';
  select * into d from public.tg_data where username = v ->> 'username';
  return jsonb_build_object('ok', true, 'username', v ->> 'username', 'nama', v ->> 'nama',
                            'data', case when found then d.data else null end,
                            'diperbarui', case when found then to_jsonb(d.diperbarui) else null end);
end $$;

-- simpan progres. p_dasar = versi (diperbarui) yang dimuat perangkat ini; jika akun sudah
-- diperbarui dari perangkat lain, kembalikan konflik kecuali p_paksa = true.
create or replace function public.tg_simpan(p_username text, p_pin text, p_data jsonb, p_dasar timestamptz default null, p_paksa boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare
  v jsonb := public.tg_verifikasi(p_username, p_pin);
  d public.tg_data%rowtype; v_ts timestamptz := clock_timestamp(); v_maks int := 0; v_bin int := 0; v_user text;
begin
  if not (v ->> 'ok')::boolean then return v; end if;
  v_user := v ->> 'username';
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 250000 then
    return jsonb_build_object('ok', false, 'pesan', 'Data progres tidak valid.');
  end if;
  select * into d from public.tg_data where username = v_user for update;
  if found and not coalesce(p_paksa, false) and (p_dasar is null or d.diperbarui > p_dasar) then
    return jsonb_build_object('ok', false, 'konflik', true, 'data', d.data, 'diperbarui', to_jsonb(d.diperbarui),
                              'pesan', 'Akun ini sudah diperbarui dari perangkat lain.');
  end if;
  if (p_data ->> 'maxLevel') ~ '^[0-9]{1,6}$' then v_maks := (p_data ->> 'maxLevel')::int; end if;
  if (p_data ->> 'stars') ~ '^[0-9]{1,6}$' then v_bin := (p_data ->> 'stars')::int; end if;
  insert into public.tg_data (username, data, diperbarui) values (v_user, p_data, v_ts)
  on conflict (username) do update set data = excluded.data, diperbarui = excluded.diperbarui;
  update public.tg_siswa set maks_tingkat = v_maks, bintang = v_bin, terakhir = now() where username = v_user;
  return jsonb_build_object('ok', true, 'diperbarui', to_jsonb(v_ts));
end $$;

-- ganti PIN sendiri
create or replace function public.tg_ganti_pin(p_username text, p_pin text, p_pin_baru text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v jsonb := public.tg_verifikasi(p_username, p_pin);
begin
  if not (v ->> 'ok')::boolean then return v; end if;
  if p_pin_baru is null or p_pin_baru !~ '^[0-9]{4}$' then
    return jsonb_build_object('ok', false, 'pesan', 'PIN baru harus 4 angka.');
  end if;
  update public.tg_siswa set pin_hash = extensions.crypt(p_pin_baru, extensions.gen_salt('bf')) where username = v ->> 'username';
  return jsonb_build_object('ok', true);
end $$;

-- papan peringkat (hanya nama panggilan, tingkat terdalam, bintang prestise)
create or replace function public.tg_papan()
returns jsonb language sql security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('nama', nama, 'tingkat', maks_tingkat, 'bintang', bintang) order by maks_tingkat desc, bintang desc, terakhir desc), '[]'::jsonb)
  from (select nama, maks_tingkat, bintang, terakhir from public.tg_siswa where maks_tingkat > 0
        order by maks_tingkat desc, bintang desc, terakhir desc limit 20) t;
$$;

-- guru: rekap dan reset PIN (memakai kode guru yang sama dengan game koding)
create or replace function public.tg_guru_rekap(p_kode text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v_err text := public.kg_cek_guru(p_kode);
begin
  if v_err is not null then return jsonb_build_object('ok', false, 'pesan', v_err); end if;
  return jsonb_build_object('ok', true, 'siswa', coalesce((
    select jsonb_agg(jsonb_build_object('username', username, 'nama', nama, 'tingkat', maks_tingkat, 'bintang', bintang,
                                        'terakhir', terakhir, 'terkunci', (terkunci_sampai is not null and terkunci_sampai > now()))
                     order by nama, username)
    from public.tg_siswa), '[]'::jsonb));
end $$;

create or replace function public.tg_guru_reset_pin(p_kode text, p_username text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v_err text := public.kg_cek_guru(p_kode); n int;
begin
  if v_err is not null then return jsonb_build_object('ok', false, 'pesan', v_err); end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then return jsonb_build_object('ok', false, 'pesan', 'PIN harus 4 angka.'); end if;
  update public.tg_siswa set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf')), salah_pin = 0, terkunci_sampai = null
   where username = lower(trim(coalesce(p_username, '')));
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'pesan', 'Pemain tidak ditemukan.'); end if;
  return jsonb_build_object('ok', true);
end $$;
