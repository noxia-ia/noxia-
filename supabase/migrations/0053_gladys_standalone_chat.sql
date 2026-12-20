-- GLADYS 0053 : socle autonome du chat, sans dépendance fonctionnelle aux agents.
-- Migration additive : conserve intégralement les anciennes tables et leurs données.
-- À appliquer dans Supabase SQL Editor après 0052 avant de basculer l'application.

begin;

create table if not exists public.chat_conversations (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 100),
  status text not null default 'active' check (status in ('active', 'archived')),
  last_message text not null default '' check (char_length(last_message) <= 200),
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists chat_conversations_user_idx
  on public.chat_conversations(user_id, last_message_at desc);
create trigger chat_conversations_updated_at
  before update on public.chat_conversations
  for each row execute function public.set_updated_at();

create table if not exists public.chat_messages (
  id uuid primary key,
  seq bigint not null,
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null default '' check (char_length(content) <= 20000),
  status text not null check (status in ('pending', 'completed', 'failed')),
  credits_used integer not null default 0 check (credits_used >= 0),
  credits_reserved integer not null default 0 check (credits_reserved >= 0),
  error_message text,
  provider text,
  created_at timestamptz not null default now(),
  check (role <> 'user' or char_length(btrim(content)) > 0),
  unique (conversation_id, seq)
);
create index if not exists chat_messages_conversation_idx
  on public.chat_messages(conversation_id, seq);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
revoke all on public.chat_conversations, public.chat_messages from anon, authenticated;
grant select, delete on public.chat_conversations to authenticated;
grant select on public.chat_messages to authenticated;

drop policy if exists "chat_conversations_select_own" on public.chat_conversations;
create policy "chat_conversations_select_own"
  on public.chat_conversations for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "chat_conversations_delete_own" on public.chat_conversations;
create policy "chat_conversations_delete_own"
  on public.chat_conversations for delete to authenticated
  using (auth.uid() = user_id);
drop policy if exists "chat_messages_select_own" on public.chat_messages;
create policy "chat_messages_select_own"
  on public.chat_messages for select to authenticated
  using (auth.uid() = user_id);

-- Copie des conversations et messages avec leurs UUID, dates, séquences et statuts d'origine.
-- L'identifiant de l'agent n'est volontairement pas repris dans le nouveau modèle.
insert into public.chat_conversations
  (id, user_id, title, status, last_message, last_message_at, created_at, updated_at)
select id, user_id, title, status, last_message, last_message_at, created_at, updated_at
from public.agent_conversations
on conflict (id) do nothing;

insert into public.chat_messages
  (id, seq, conversation_id, user_id, role, content, status, credits_used,
   credits_reserved, error_message, provider, created_at)
select m.id, m.seq, m.conversation_id, m.user_id, m.role, m.content, m.status,
       m.credits_used, coalesce(m.credits_reserved, 0), m.error_message, m.provider, m.created_at
from public.agent_messages m
join public.chat_conversations c on c.id = m.conversation_id
on conflict (id) do nothing;

-- Les pièces jointes et fichiers générés gardent leur ancien lien ; un second lien
-- vers le message GLADYS autonome est ajouté pour permettre une bascule progressive.
alter table public.chat_attachments
  add column if not exists chat_message_id uuid;
alter table public.chat_generated_files
  add column if not exists chat_message_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chat_attachments_chat_message_id_fkey') then
    alter table public.chat_attachments
      add constraint chat_attachments_chat_message_id_fkey
      foreign key (chat_message_id) references public.chat_messages(id) on delete set null;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'chat_generated_files_chat_message_id_fkey') then
    alter table public.chat_generated_files
      add constraint chat_generated_files_chat_message_id_fkey
      foreign key (chat_message_id) references public.chat_messages(id) on delete set null;
  end if;
end $$;

update public.chat_attachments
set chat_message_id = message_id
where chat_message_id is null and message_id in (select id from public.chat_messages);
update public.chat_generated_files
set chat_message_id = message_id
where chat_message_id is null and message_id in (select id from public.chat_messages);

create index if not exists chat_attachments_chat_message_idx
  on public.chat_attachments(chat_message_id);
create index if not exists chat_generated_files_chat_message_idx
  on public.chat_generated_files(chat_message_id);

-- Mémoire explicite transférée sans agent_id. Les anciens souvenirs restent en place.
create table if not exists public.chat_memories (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid references public.chat_conversations(id) on delete set null,
  content text not null check (char_length(btrim(content)) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists chat_memories_user_created_idx
  on public.chat_memories(user_id, created_at desc);
create trigger chat_memories_updated_at
  before update on public.chat_memories
  for each row execute function public.set_updated_at();

alter table public.chat_memories enable row level security;
revoke all on public.chat_memories from anon, authenticated;
grant select, delete on public.chat_memories to authenticated;
drop policy if exists "chat_memories_select_own" on public.chat_memories;
create policy "chat_memories_select_own"
  on public.chat_memories for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "chat_memories_delete_own" on public.chat_memories;
create policy "chat_memories_delete_own"
  on public.chat_memories for delete to authenticated
  using (auth.uid() = user_id);

insert into public.chat_memories (id, user_id, conversation_id, content, created_at, updated_at)
select id, user_id, conversation_id, content, created_at, updated_at
from public.agent_memories
on conflict (id) do nothing;

commit;
