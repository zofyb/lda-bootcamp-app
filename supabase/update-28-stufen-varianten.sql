-- Update 28 (30.11.2026): Stufen-Belohnungen mit Zufalls-Varianten
-- Pro Stufe lädt die Leitung mehrere Varianten hoch (extras mit level + variant).
-- Erreicht ein Creator die Stufe, zieht er eine davon zufällig. Die gezogene Variante bleibt fest.

alter table public.extras add column if not exists variant boolean not null default false;

create table if not exists public.level_draws (
  creator_email text not null,
  level         int  not null,
  extra_id      uuid not null references public.extras(id) on delete cascade,
  drawn_at      timestamptz not null default now(),
  primary key (creator_email, level)
);
alter table public.level_draws enable row level security;
grant select on public.level_draws to authenticated;

-- Sehen dürfen: die Person selbst, die Agenturleitung und der eigene Manager
drop policy if exists level_draws_read on public.level_draws;
create policy level_draws_read on public.level_draws for select to authenticated using (
  creator_email = public.my_email() or public.is_lead()
  or exists (select 1 from public.members m where m.email = level_draws.creator_email and m.manager_email = public.my_email())
);

-- Ziehen: nur Creator, nur einmal pro Stufe; der Zufall passiert in der Datenbank
create or replace function public.draw_level_reward(lv int) returns uuid
language plpgsql security definer set search_path = public as $$
declare e text := public.my_email(); x uuid;
begin
  if coalesce(public.my_role(), '') <> 'creator' then raise exception 'nur für Creator'; end if;
  select extra_id into x from public.level_draws where creator_email = e and level = lv;
  if found then return x; end if;
  select id into x from public.extras where level = lv and variant order by random() limit 1;
  if x is null then return null; end if;
  insert into public.level_draws (creator_email, level, extra_id) values (e, lv, x)
    on conflict (creator_email, level) do nothing;
  select extra_id into x from public.level_draws where creator_email = e and level = lv;
  return x;
end $$;
revoke all on function public.draw_level_reward(int) from public, anon;
grant execute on function public.draw_level_reward(int) to authenticated;
