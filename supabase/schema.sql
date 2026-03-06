-- ============================================
-- LxSeven Brand Management System
-- Database Schema for Supabase (PostgreSQL)
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- Synced from auth.users via trigger
-- ============================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null default '',
  email text not null default '',
  avatar_url text,
  role text not null default 'founder',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by all authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================
-- TASKS TABLE
-- ============================================
create table public.tasks (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text default '',
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'dependency_hold', 'done')),
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  due_date timestamptz,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "Tasks are viewable by all authenticated users"
  on public.tasks for select
  to authenticated
  using (true);

create policy "Authenticated users can create tasks"
  on public.tasks for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update tasks"
  on public.tasks for update
  to authenticated
  using (true);

create policy "Authenticated users can delete tasks"
  on public.tasks for delete
  to authenticated
  using (true);

create index idx_tasks_status on public.tasks(status);
create index idx_tasks_assigned_to on public.tasks(assigned_to);
create index idx_tasks_created_by on public.tasks(created_by);

-- ============================================
-- COMMENTS TABLE (threaded)
-- ============================================
create table public.comments (
  id uuid default uuid_generate_v4() primary key,
  task_id uuid references public.tasks(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.comments enable row level security;

create policy "Comments are viewable by all authenticated users"
  on public.comments for select
  to authenticated
  using (true);

create policy "Authenticated users can create comments"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own comments"
  on public.comments for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can delete own comments"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

create index idx_comments_task_id on public.comments(task_id);

-- ============================================
-- ATTACHMENTS TABLE
-- ============================================
create table public.attachments (
  id uuid default uuid_generate_v4() primary key,
  task_id uuid references public.tasks(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete set null,
  file_name text not null,
  file_size bigint not null default 0,
  file_type text not null default '',
  storage_path text not null,
  created_at timestamptz not null default now()
);

alter table public.attachments enable row level security;

create policy "Attachments are viewable by all authenticated users"
  on public.attachments for select
  to authenticated
  using (true);

create policy "Authenticated users can create attachments"
  on public.attachments for insert
  to authenticated
  with check (true);

create policy "Authenticated users can delete attachments"
  on public.attachments for delete
  to authenticated
  using (true);

create index idx_attachments_task_id on public.attachments(task_id);

-- ============================================
-- ACTIVITY LOGS TABLE
-- ============================================
create table public.activity_logs (
  id uuid default uuid_generate_v4() primary key,
  task_id uuid references public.tasks(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.activity_logs enable row level security;

create policy "Activity logs are viewable by all authenticated users"
  on public.activity_logs for select
  to authenticated
  using (true);

create policy "Authenticated users can create activity logs"
  on public.activity_logs for insert
  to authenticated
  with check (true);

create index idx_activity_logs_task_id on public.activity_logs(task_id);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
create table public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  message text not null default '',
  type text not null default 'info'
    check (type in ('info', 'task_assigned', 'comment', 'status_change', 'mention')),
  reference_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "Users can view own notifications"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Authenticated users can create notifications"
  on public.notifications for insert
  to authenticated
  with check (true);

create policy "Users can update own notifications"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id);

create index idx_notifications_user_id on public.notifications(user_id);
create index idx_notifications_is_read on public.notifications(is_read);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

create trigger update_tasks_updated_at
  before update on public.tasks
  for each row execute function public.update_updated_at_column();

create trigger update_comments_updated_at
  before update on public.comments
  for each row execute function public.update_updated_at_column();

-- ============================================
-- STORAGE BUCKET
-- Run this in SQL editor or create via Supabase dashboard
-- ============================================
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', true)
on conflict do nothing;

create policy "Authenticated users can upload attachments"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'attachments');

create policy "Anyone can view attachments"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'attachments');

create policy "Authenticated users can delete attachments"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'attachments');

-- ============================================
-- ENABLE REALTIME
-- ============================================
alter publication supabase_realtime add table public.tasks;
alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.notifications;
