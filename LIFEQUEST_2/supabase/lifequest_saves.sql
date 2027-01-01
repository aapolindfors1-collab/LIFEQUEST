-- Run this once in the Supabase SQL editor.
-- Adjust the column name below only if lifequest_saves uses an existing owner column other than user_id.

alter table public.lifequest_saves enable row level security;

drop policy if exists "Users can read own LifeQuest saves" on public.lifequest_saves;
create policy "Users can read own LifeQuest saves"
  on public.lifequest_saves
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own LifeQuest saves" on public.lifequest_saves;
create policy "Users can insert own LifeQuest saves"
  on public.lifequest_saves
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own LifeQuest saves" on public.lifequest_saves;
create policy "Users can update own LifeQuest saves"
  on public.lifequest_saves
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own LifeQuest saves" on public.lifequest_saves;
create policy "Users can delete own LifeQuest saves"
  on public.lifequest_saves
  for delete
  using (auth.uid() = user_id);
