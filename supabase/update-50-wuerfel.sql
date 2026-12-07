-- Update 50 (08.12.2026): Ideen-Würfel mit Würfel-Energie und Ideenglas
-- Energie (ab 08.12.2026): genehmigte Aufgabe 40, eingereichtes Video (Videoidee der Woche, Video-Feedback) 30,
--   Lounge-Nachricht 10 (höchstens 3 pro Tag). Ein Wurf kostet 100, höchstens ein Wurf pro Tag. Keine EP.
-- Jeder Wurf wird gespeichert (Ideenglas im Profil). Braucht update-49 (vi_abgaben, video_feedback).
-- Kann gefahrlos mehrfach ausgeführt werden. In Supabase: SQL Editor > New query > alles einfügen > Run

create table if not exists public.wuerfel_wurf (
  id         uuid primary key default gen_random_uuid(),
  email      text not null references public.members(email) on update cascade on delete cascade,
  day        date not null,
  idee       int  not null check (idee between 0 and 9999),
  mech       text not null check (char_length(mech) <= 20),
  neu        boolean not null default false,
  created_at timestamptz not null default now(),
  unique (email, day)
);
create unique index if not exists wuerfel_wurf_combo on public.wuerfel_wurf(email, idee, mech);


create or replace function public.wuerfel_energie(e text default null) returns int
language sql stable security definer set search_path = public as $$
  with p as (select coalesce(e, public.my_email()) as em, timestamptz '2026-12-08 00:00 Europe/Berlin' as ab)
  select (
      40 * (select count(*) from public.auftrag_nachweise n, p where n.creator_email = p.em and n.status = 'ok' and n.reviewed_at >= p.ab)
    + 30 * (select count(*) from public.vi_abgaben a, p where a.email = p.em and a.status <> 'nein' and a.created_at >= p.ab)
    + 30 * (select count(*) from public.video_feedback f, p where f.email = p.em and f.created_at >= p.ab)
    + 10 * coalesce((select sum(least(3, c)) from (
              select count(*) as c from public.chat_msgs m, p where m.email = p.em and m.created_at >= p.ab
              group by (m.created_at at time zone 'Europe/Berlin')::date) t), 0)
    - 100 * (select count(*) from public.wuerfel_wurf w, p where w.email = p.em)
  )::int
  from p
  where coalesce(e, public.my_email()) = public.my_email() or public.is_lead() or public.manages(coalesce(e, public.my_email()))
$$;
grant execute on function public.wuerfel_energie(text) to authenticated;

-- Würfeln: die App wählt Idee + Karte, die Datenbank prüft Energie und Tageslimit
create or replace function public.wuerfel_werfen(p_idee int, p_mech text, p_neu boolean default false) returns int
language plpgsql security definer set search_path = public as $$
declare me text := public.my_email(); d date := (now() at time zone 'Europe/Berlin')::date; en int;
begin
  if public.my_role() is distinct from 'creator' then raise exception 'kein Zugang'; end if;
  if exists (select 1 from public.wuerfel_wurf where email = me and day = d) then raise exception 'Heute hast du schon gewürfelt. Morgen wieder!'; end if;
  en := public.wuerfel_energie(me);
  if en < 100 then raise exception 'Noch nicht genug Würfel-Energie'; end if;
  insert into public.wuerfel_wurf(email, day, idee, mech, neu) values (me, d, p_idee, p_mech, coalesce(p_neu, false));
  return en - 100;
end $$;
grant execute on function public.wuerfel_werfen(int, text, boolean) to authenticated;

grant select on public.wuerfel_wurf to authenticated;
revoke all on public.wuerfel_wurf from anon;
revoke insert, update, delete on public.wuerfel_wurf from authenticated;
alter table public.wuerfel_wurf enable row level security;
drop policy if exists ww_read on public.wuerfel_wurf;
create policy ww_read on public.wuerfel_wurf for select to authenticated using (email = public.my_email() or public.is_lead() or public.manages(email));
