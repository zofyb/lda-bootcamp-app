-- Update 29 (01.12.2026): Sag's uns – Kategorien für die Agenturleitung
-- Die Leitung ordnet jede Nachricht einer Kategorie zu: Schulungen, Handouts, Frage, Kritik oder Erledigt.
-- Nur die Leitung darf Nachrichten ändern (Regel q_lead aus update-5.sql), daran ändert sich nichts.

alter table public.questions add column if not exists cat text;
alter table public.questions drop constraint if exists questions_cat_check;
alter table public.questions add constraint questions_cat_check
  check (cat is null or cat in ('schulung','handout','frage','kritik','erledigt'));
