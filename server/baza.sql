-- Uchar ketmon reytingi. Supabase > SQL Editor ga qo'yib, bir marta Run bosing (qayta bossangiz ham zarari yo'q).
create table if not exists public.ketmon_oyinchi (
  id uuid primary key default gen_random_uuid(),
  hash text not null,                          -- maxfiy kalitning o'zi emas, faqat izi
  name text not null check (char_length(name) between 1 and 16),
  yashirin boolean not null default false,     -- yomon ismni ro'yxatdan yashirish: true qiling
  created_at timestamptz not null default now()
);
create table if not exists public.ketmon_ball (
  player uuid not null references public.ketmon_oyinchi(id) on delete cascade,
  loc text not null,                           -- hudud yoki 'all' (umumiy)
  score integer not null check (score > 0),
  at timestamptz not null default now(),
  primary key (player, loc)
);
create index if not exists ketmon_ball_tartib on public.ketmon_ball (loc, score desc, at);
create table if not exists public.ketmon_parvoz (   -- ishlatilgan parvozlar: bittasini ikki marta yuborib bo'lmaydi
  player uuid not null references public.ketmon_oyinchi(id) on delete cascade,
  run text not null, at timestamptz not null default now(), primary key (player, run)
);
create index if not exists ketmon_parvoz_at on public.ketmon_parvoz (at);
create table if not exists public.ketmon_cheklov (ip text not null, kun date not null default current_date, n integer not null default 1, primary key (ip, kun));

-- Brauzer jadvallarga to'g'ridan-to'g'ri kira olmaydi: hammasi faqat funksiya orqali
alter table public.ketmon_oyinchi enable row level security;
alter table public.ketmon_ball enable row level security;
alter table public.ketmon_parvoz enable row level security;
alter table public.ketmon_cheklov enable row level security;
revoke all on public.ketmon_oyinchi, public.ketmon_ball, public.ketmon_parvoz, public.ketmon_cheklov from public, anon, authenticated;
grant select, insert, update, delete on public.ketmon_oyinchi, public.ketmon_ball, public.ketmon_parvoz, public.ketmon_cheklov to service_role;

create or replace function public.ketmon_qoshil(p_name text, p_hash text, p_ip text) returns uuid language plpgsql set search_path = '' as $$
declare v_n integer; v_id uuid;
begin
  delete from public.ketmon_cheklov where kun < current_date;
  insert into public.ketmon_cheklov as c (ip) values (p_ip) on conflict (ip, kun) do update set n = c.n + 1 returning c.n into v_n;
  if v_n > 200 then return null; end if;       -- mobil internetda ko'p odam bitta manzildan kiradi, shuning uchun keng
  insert into public.ketmon_oyinchi (name, hash) values (p_name, p_hash) returning id into v_id;
  return v_id;
end $$;

create or replace function public.ketmon_ism(p_id uuid, p_hash text, p_name text) returns boolean language plpgsql set search_path = '' as $$
begin
  update public.ketmon_oyinchi set name = p_name where id = p_id and hash = p_hash;
  return found;
end $$;

create or replace function public.ketmon_chiq(p_id uuid, p_hash text) returns boolean language plpgsql set search_path = '' as $$
begin
  delete from public.ketmon_oyinchi where id = p_id and hash = p_hash;   -- ballari ham birga o'chadi
  return found;
end $$;

-- o'yinchining o'rni: o'zidan yuqori ballilar va shu ballni oldinroq olganlar soni + 1
create or replace function public.ketmon_orin(p_id uuid, p_loc text) returns json language sql stable set search_path = '' as $$
  select json_build_object('score', m.score, 'rank', 1 + (
    select count(*) from public.ketmon_ball b join public.ketmon_oyinchi o on o.id = b.player
    where b.loc = p_loc and not o.yashirin and b.player <> p_id and (b.score > m.score or (b.score = m.score and (b.at, b.player) < (m.at, m.player)))))
  from public.ketmon_ball m where m.player = p_id and m.loc = p_loc
$$;

create or replace function public.ketmon_natija(p_id uuid, p_hash text, p_run text, p_loc text, p_score integer) returns json language plpgsql set search_path = '' as $$
begin
  perform 1 from public.ketmon_oyinchi where id = p_id and hash = p_hash;
  if not found then return null; end if;
  insert into public.ketmon_parvoz (player, run) values (p_id, p_run) on conflict do nothing;
  if found and p_score > 0 then
    insert into public.ketmon_ball as b (player, loc, score) values (p_id, p_loc, p_score), (p_id, 'all', p_score)
      on conflict (player, loc) do update set score = excluded.score, at = now() where excluded.score > b.score;
  end if;
  delete from public.ketmon_parvoz where at < now() - interval '8 days';
  return json_build_object('all', public.ketmon_orin(p_id, 'all'), 'loc', public.ketmon_orin(p_id, p_loc));
end $$;

create or replace function public.ketmon_royxat(p_loc text, p_id uuid) returns json language sql stable set search_path = '' as $$
  select json_build_object(
    'list', coalesce((select json_agg(json_build_object('name', t.name, 'score', t.score, 'me', t.player is not distinct from p_id) order by t.score desc, t.at, t.player)
      from (select o.name, b.score, b.at, b.player from public.ketmon_ball b join public.ketmon_oyinchi o on o.id = b.player
            where b.loc = p_loc and not o.yashirin order by b.score desc, b.at, b.player limit 20) t), '[]'::json),
    'n', (select count(*) from public.ketmon_ball b join public.ketmon_oyinchi o on o.id = b.player where b.loc = p_loc and not o.yashirin),
    'me', public.ketmon_orin(p_id, p_loc))
$$;

revoke execute on function public.ketmon_qoshil(text, text, text), public.ketmon_ism(uuid, text, text), public.ketmon_chiq(uuid, text), public.ketmon_orin(uuid, text),
  public.ketmon_natija(uuid, text, text, text, integer), public.ketmon_royxat(text, uuid) from public, anon, authenticated;
grant execute on function public.ketmon_qoshil(text, text, text), public.ketmon_ism(uuid, text, text), public.ketmon_chiq(uuid, text), public.ketmon_orin(uuid, text),
  public.ketmon_natija(uuid, text, text, text, integer), public.ketmon_royxat(text, uuid) to service_role;

notify pgrst, 'reload schema';   -- yangi funksiyalar darrov ko'rinsin
