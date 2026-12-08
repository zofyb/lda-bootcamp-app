-- Update 59 (09.12.2026): Stufen-Downloads getrennt nach Handy- und PC-Streamern (Zofy 2.12.)
-- extras.device: 'pc' oder 'handy' = nur für diese Streamer, leer = für alle.
-- members.stream_device: einmal gewählt, danach fest (der Creator kann es nicht selbst ändern; die Leitung kann es hier im SQL zurücksetzen).
alter table public.extras  add column if not exists device text check (device in ('pc','handy'));
alter table public.members add column if not exists stream_device text check (stream_device in ('pc','handy'));

create or replace function public.set_stream_device(d text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is null then raise exception 'kein Zugang'; end if;
  if d not in ('pc','handy') then raise exception 'ungültig'; end if;
  update public.members set stream_device = d where email = public.my_email() and stream_device is null;
end $$;
revoke all on function public.set_stream_device(text) from public, anon;
grant execute on function public.set_stream_device(text) to authenticated;
