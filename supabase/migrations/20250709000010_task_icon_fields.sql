-- Task icon metadata for consistent category-based icons
alter table public.tasks
  add column if not exists category text,
  add column if not exists icon_key text,
  add column if not exists icon_color text;

create index if not exists tasks_category_idx on public.tasks (category);
