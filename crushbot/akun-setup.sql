-- Crush Bot — setup akun pemain (username + PIN 4 angka) dan simpanan progres di cloud.
-- Jalankan SEKALI di Supabase: SQL Editor → tempel seluruh berkas ini → Run.
-- Aman dijalankan ulang (memakai IF NOT EXISTS / CREATE OR REPLACE) dan hanya menambah objek berawalan cb_.
-- Pola sama dengan game lain (kg_*, tg_*): RLS aktif tanpa kebijakan, semua akses lewat fungsi SECURITY DEFINER.
-- maks_tingkat = jumlah laga turnamen yang dimenangkan (0-24), bintang = total bintang, duel = kemenangan duel online.
-- Fungsi guru memakai kg_cek_guru() dari setup Penjaga Kode (kode guru yang sama). Jalankan setup itu dulu bila belum ada.

create table if not exists public.cb_siswa (
  username        text primary key,
  pin_hash        text not null,
  nama            text not null,
  salah_pin       smallint not null default 0,
  terkunci_sampai timestamptz,
  maks_tingkat    integer not null default 0,
  bintang         integer not null default 0,
  duel            integer not null default 0,
  kelas           smallint not null default 0,
  dibuat          timestamptz not null default now(),
  terakhir        timestamptz not null default now()
);

create table if not exists public.cb_data (
  username   text primary key references public.cb_siswa(username) on delete cascade on update cascade,
  data       jsonb not null,
  diperbarui timestamptz not null default clock_timestamp()
);

create table if not exists public.cb_pengaturan (
  kunci text primary key,
  nilai text not null
);
insert into public.cb_pengaturan (kunci, nilai) values ('pendaftaran', 'buka') on conflict do nothing;

alter table public.cb_siswa      enable row level security;
alter table public.cb_data       enable row level security;
alter table public.cb_pengaturan enable row level security;
revoke all on public.cb_siswa, public.cb_data, public.cb_pengaturan from anon, authenticated;

alter table public.cb_siswa add column if not exists duel integer not null default 0;
alter table public.cb_siswa add column if not exists kelas smallint not null default 0;
create index if not exists cb_siswa_papan_idx on public.cb_siswa (maks_tingkat desc, bintang desc);

-- angka ringkasan dari data progres (aman terhadap isi yang tidak valid)
create or replace function public.cb_angka(p_data jsonb, p_kunci text, p_maks int)
returns int language sql immutable set search_path to 'public' as $$
  select case when (p_data ->> p_kunci) ~ '^[0-9]{1,6}$' then least((p_data ->> p_kunci)::int, p_maks) else 0 end;
$$;
create or replace function public.cb_duel(p_data jsonb)
returns int language sql immutable set search_path to 'public' as $$
  select case when (p_data -> 'duel' ->> 'menang') ~ '^[0-9]{1,6}$' then (p_data -> 'duel' ->> 'menang')::int else 0 end;
$$;

-- PIN dari Data Sekolah. Bila Data Sekolah belum terpasang, PIN dicocokkan seperti biasa
create schema if not exists private;
do $do$ begin if to_regprocedure('private.pj_pin(text,text,text,text)') is null then
  execute $e$create function private.pj_pin(p_app text, p_user text, p_pin text, p_hash text) returns text language sql security definer set search_path = '' as $s$ select case when extensions.crypt(p_pin, p_hash) = p_hash then 'ya' else 'tidak' end $s$ $e$;
  execute 'revoke all on function private.pj_pin(text,text,text,text) from public';
end if; end $do$;

-- verifikasi username + PIN (kunci 5 menit setelah 5 kali salah)
create or replace function public.cb_verifikasi(p_username text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare s public.cb_siswa%rowtype; c text;
begin
  select * into s from public.cb_siswa where username = lower(trim(coalesce(p_username, ''))) for update;
  if not found then
    perform pg_sleep(0.4);
    return jsonb_build_object('ok', false, 'pesan', 'Username atau PIN salah.');
  end if;
  if s.terkunci_sampai = 'infinity' then return jsonb_build_object('ok', false, 'pesan', 'Akun ini sedang tidak aktif. Tanyakan kepada gurumu.'); end if;
  if s.terkunci_sampai is not null and s.terkunci_sampai > now() then
    return jsonb_build_object('ok', false, 'pesan', 'Terlalu banyak salah PIN. Tunggu ' || greatest(1, ceil(extract(epoch from s.terkunci_sampai - now()) / 60)::int) || ' menit, atau minta guru membuat PIN baru.');
  end if;
  c := private.pj_pin('cb', s.username, p_pin, s.pin_hash);
  if c = 'lama' then return jsonb_build_object('ok', false, 'pesan', 'PIN-mu sudah diganti. Pakai username dan PIN di kartu akun sekolah.'); end if;
  if c = 'ya' then
    if s.salah_pin > 0 or s.terkunci_sampai is not null then
      update public.cb_siswa set salah_pin = 0, terkunci_sampai = null where username = s.username;
    end if;
    return jsonb_build_object('ok', true, 'username', s.username, 'nama', s.nama);
  end if;
  if s.salah_pin + 1 >= 5 then
    update public.cb_siswa set salah_pin = 0, terkunci_sampai = now() + interval '5 minutes' where username = s.username;
    return jsonb_build_object('ok', false, 'pesan', 'Terlalu banyak salah PIN. Tunggu 5 menit, atau minta guru mereset PIN.');
  end if;
  update public.cb_siswa set salah_pin = salah_pin + 1 where username = s.username;
  return jsonb_build_object('ok', false, 'pesan', 'Username atau PIN salah.');
end $$;

-- daftar akun baru (boleh sekaligus mengunggah progres yang sudah ada di perangkat)
create or replace function public.cb_daftar(p_username text, p_pin text, p_nama text, p_data jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare
  v_user text := lower(trim(coalesce(p_username, '')));
  v_nama text := trim(coalesce(p_nama, ''));
  v_ts timestamptz := clock_timestamp();
begin
  if coalesce((select nilai from public.cb_pengaturan where kunci = 'pendaftaran'), 'buka') = 'tutup' then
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
  begin
    insert into public.cb_siswa (username, pin_hash, nama, maks_tingkat, bintang, duel, kelas)
    values (v_user, extensions.crypt(p_pin, extensions.gen_salt('bf')), v_nama,
            public.cb_angka(p_data, 'maxLevel', 24), public.cb_angka(p_data, 'stars', 72), public.cb_duel(p_data), public.cb_angka(p_data, 'kelas', 6));
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'pesan', 'Username sudah dipakai. Pilih yang lain.');
  end;
  if p_data is not null then
    insert into public.cb_data (username, data, diperbarui) values (v_user, p_data, v_ts);
  end if;
  return jsonb_build_object('ok', true, 'username', v_user, 'nama', v_nama,
                            'data', p_data, 'diperbarui', case when p_data is null then null else to_jsonb(v_ts) end);
end $$;

-- masuk: kembalikan profil + progres tersimpan
create or replace function public.cb_masuk(p_username text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v jsonb := public.cb_verifikasi(p_username, p_pin); d public.cb_data%rowtype;
begin
  if not (v ->> 'ok')::boolean then return v; end if;
  update public.cb_siswa set terakhir = now() where username = v ->> 'username';
  select * into d from public.cb_data where username = v ->> 'username';
  return jsonb_build_object('ok', true, 'username', v ->> 'username', 'nama', v ->> 'nama',
                            'data', case when found then d.data else null end,
                            'diperbarui', case when found then to_jsonb(d.diperbarui) else null end);
end $$;

-- simpan progres. p_dasar = versi (diperbarui) yang dimuat perangkat ini; jika akun sudah
-- diperbarui dari perangkat lain, kembalikan konflik kecuali p_paksa = true.
create or replace function public.cb_simpan(p_username text, p_pin text, p_data jsonb, p_dasar timestamptz default null, p_paksa boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare
  v jsonb := public.cb_verifikasi(p_username, p_pin);
  d public.cb_data%rowtype; v_ts timestamptz := clock_timestamp(); v_user text;
begin
  if not (v ->> 'ok')::boolean then return v; end if;
  v_user := v ->> 'username';
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 250000 then
    return jsonb_build_object('ok', false, 'pesan', 'Data progres tidak valid.');
  end if;
  select * into d from public.cb_data where username = v_user for update;
  if found and not coalesce(p_paksa, false) and (p_dasar is null or d.diperbarui > p_dasar) then
    return jsonb_build_object('ok', false, 'konflik', true, 'data', d.data, 'diperbarui', to_jsonb(d.diperbarui),
                              'pesan', 'Akun ini sudah diperbarui dari perangkat lain.');
  end if;
  insert into public.cb_data (username, data, diperbarui) values (v_user, p_data, v_ts)
  on conflict (username) do update set data = excluded.data, diperbarui = excluded.diperbarui;
  update public.cb_siswa set maks_tingkat = public.cb_angka(p_data, 'maxLevel', 24), bintang = public.cb_angka(p_data, 'stars', 72),
         duel = public.cb_duel(p_data), kelas = public.cb_angka(p_data, 'kelas', 6), terakhir = now() where username = v_user;
  return jsonb_build_object('ok', true, 'diperbarui', to_jsonb(v_ts));
end $$;

-- ganti PIN sendiri
create or replace function public.cb_ganti_pin(p_username text, p_pin text, p_pin_baru text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v jsonb := public.cb_verifikasi(p_username, p_pin);
begin
  if not (v ->> 'ok')::boolean then return v; end if;
  if p_pin_baru is null or p_pin_baru !~ '^[0-9]{4}$' then
    return jsonb_build_object('ok', false, 'pesan', 'PIN baru harus 4 angka.');
  end if;
  update public.cb_siswa set pin_hash = extensions.crypt(p_pin_baru, extensions.gen_salt('bf')) where username = v ->> 'username';
  return jsonb_build_object('ok', true);
end $$;

-- papan peringkat (hanya nama panggilan, laga dimenangkan, bintang, kemenangan duel)
create or replace function public.cb_papan()
returns jsonb language sql security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('nama', nama, 'tingkat', maks_tingkat, 'bintang', bintang, 'duel', duel)
                            order by maks_tingkat desc, bintang desc, duel desc, terakhir desc), '[]'::jsonb)
  from (select nama, maks_tingkat, bintang, duel, terakhir from public.cb_siswa where maks_tingkat > 0 or duel > 0
        order by maks_tingkat desc, bintang desc, duel desc, terakhir desc limit 20) t;
$$;

-- guru: rekap dan reset PIN (memakai kode guru yang sama dengan game koding)
create or replace function public.cb_guru_rekap(p_kode text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v_err text := public.kg_cek_guru(p_kode);
begin
  if v_err is not null then return jsonb_build_object('ok', false, 'pesan', v_err); end if;
  return jsonb_build_object('ok', true, 'siswa', coalesce((
    select jsonb_agg(jsonb_build_object('username', username, 'nama', nama, 'tingkat', maks_tingkat, 'bintang', bintang, 'duel', duel, 'kelas', kelas,
                                        'terakhir', terakhir, 'terkunci', (terkunci_sampai is not null and terkunci_sampai > now()))
                     order by nama, username)
    from public.cb_siswa), '[]'::jsonb));
end $$;

create or replace function public.cb_guru_reset_pin(p_kode text, p_username text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare v_err text := public.kg_cek_guru(p_kode); n int;
begin
  if v_err is not null then return jsonb_build_object('ok', false, 'pesan', v_err); end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then return jsonb_build_object('ok', false, 'pesan', 'PIN harus 4 angka.'); end if;
  update public.cb_siswa set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf')), salah_pin = 0, terkunci_sampai = null
   where username = lower(trim(coalesce(p_username, '')));
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'pesan', 'Pemain tidak ditemukan.'); end if;
  return jsonb_build_object('ok', true);
end $$;
