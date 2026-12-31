-- In the earlier policies an unqualified request_id / worker_id inside the subquery resolved to the
-- joined table, not to the row being inserted, so these checks were always true. Qualify them.
drop policy if exists "Notified workers can respond" on public.work_request_responses;
create policy "Notified workers can respond" on public.work_request_responses for insert to authenticated with check (
  worker_user_id = (select auth.uid())
  and exists (
    select 1 from public.workers w
    join public.work_request_notifications n on n.worker_id = w.id
    where w.id = work_request_responses.worker_id
      and w.user_id = (select auth.uid())
      and w.name = work_request_responses.worker_name
      and n.request_id = work_request_responses.request_id
  )
  and exists (
    select 1 from public.work_requests r
    where r.id = work_request_responses.request_id and r.status = 'open'
  )
);

drop policy if exists "Interested participants send messages" on public.work_request_messages;
create policy "Interested participants send messages" on public.work_request_messages for insert to authenticated with check (
  sender_id = (select auth.uid())
  and sender_id <> recipient_id
  and exists (
    select 1 from public.work_requests r
    join public.work_request_responses a on a.request_id = r.id
    where r.id = work_request_messages.request_id
      and (
        (r.customer_id = work_request_messages.recipient_id and a.worker_user_id = work_request_messages.sender_id)
        or (r.customer_id = work_request_messages.sender_id and a.worker_user_id = work_request_messages.recipient_id)
      )
  )
);

-- A worker with any booking could not delete their profile: this guard also blocked the foreign key action.
create or replace function public.protect_booking_updates()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Deleting a worker clears worker_id through the foreign key. Allow only that, once the worker is gone.
  if old.worker_id is not null and new.worker_id is null
    and pg_catalog.to_jsonb(new) - 'worker_id' = pg_catalog.to_jsonb(old) - 'worker_id'
    and not exists (select 1 from public.workers w where w.id = old.worker_id) then
    return new;
  end if;
  if new.id is distinct from old.id
    or new.customer_id is distinct from old.customer_id
    or new.worker_id is distinct from old.worker_id
    or new.worker_name is distinct from old.worker_name
    or new.worker_profession is distinct from old.worker_profession
    or new.customer_name is distinct from old.customer_name
    or new.customer_phone is distinct from old.customer_phone
    or new.service is distinct from old.service
    or new.customer_note is distinct from old.customer_note
    or new.preferred_date is distinct from old.preferred_date
    or new.created_at is distinct from old.created_at then
    raise exception 'Booking details cannot be changed after submission.';
  end if;
  if not (
    (old.status = 'pending' and new.status in ('accepted', 'cancelled'))
    or (old.status = 'accepted' and new.status in ('in_progress', 'cancelled'))
    or (old.status = 'in_progress' and new.status = 'completed')
  ) then
    raise exception 'This booking status change is not allowed.';
  end if;
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;
