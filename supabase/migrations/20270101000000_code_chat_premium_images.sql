alter table public.rchat3_conversation_messages
  add column if not exists attachment_path text,
  add column if not exists attachment_name text,
  add column if not exists attachment_type text,
  add column if not exists attachment_size bigint;

alter table public.rchat3_private_messages
  add column if not exists attachment_name text,
  add column if not exists attachment_type text,
  add column if not exists attachment_size bigint;

drop policy if exists cc_insert_member_messages on public.rchat3_conversation_messages;
create policy cc_insert_member_messages
on public.rchat3_conversation_messages
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and (select private.rchat3_can_access_app())
  and exists (
    select 1 from public.rchat3_conversation_members m
    where m.conversation_id = rchat3_conversation_messages.conversation_id
      and m.user_id = (select auth.uid())
  )
  and (
    attachment_path is null
    or rchat3_has_active_plus((select auth.uid()))
  )
);

drop policy if exists rchat3_private_insert_sender on public.rchat3_private_messages;
create policy rchat3_private_insert_sender
on public.rchat3_private_messages
for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and sender_id <> recipient_id
  and rchat3_can_dm(sender_id, recipient_id)
  and (
    attachment_path is null
    or rchat3_has_active_plus((select auth.uid()))
  )
);