-- Shared, editable study data organized as Paper -> Subject -> nested entries.
create table if not exists public.study_data_nodes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  parent_id uuid,
  node_type text not null check (node_type in ('paper','subject','entry')),
  title text not null check (length(trim(title)) between 1 and 240),
  content text not null default '',
  paper_code text not null references public.paper_tags(code),
  subject_name text,
  created_by uuid not null default auth.uid() references auth.users(id),
  updated_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(workspace_id,id),
  foreign key(workspace_id,parent_id)
    references public.study_data_nodes(workspace_id,id) on delete cascade,
  check (
    (node_type='paper' and subject_name is null) or
    (node_type in ('subject','entry') and subject_name is not null)
  )
);

create index if not exists study_data_nodes_tree_idx
  on public.study_data_nodes(workspace_id,parent_id,created_at,id);
create index if not exists study_data_nodes_filter_idx
  on public.study_data_nodes(workspace_id,paper_code,subject_name,node_type);

alter table public.study_data_nodes enable row level security;
grant select,insert,update,delete on public.study_data_nodes to authenticated;

create policy study_data_nodes_read_member on public.study_data_nodes
  for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy study_data_nodes_write_editor on public.study_data_nodes
  for insert to authenticated
  with check (public.has_workspace_role(workspace_id,array['admin','editor']::public.workspace_role[]));
create policy study_data_nodes_update_editor on public.study_data_nodes
  for update to authenticated
  using (public.has_workspace_role(workspace_id,array['admin','editor']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id,array['admin','editor']::public.workspace_role[]));
create policy study_data_nodes_delete_editor on public.study_data_nodes
  for delete to authenticated
  using (public.has_workspace_role(workspace_id,array['admin','editor']::public.workspace_role[]));
