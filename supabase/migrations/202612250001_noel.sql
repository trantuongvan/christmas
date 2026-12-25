-- One private album. Only the server can read the access key directly.
create schema if not exists noel_private;
revoke all on schema noel_private from public, anon, authenticated;
create table noel_private.album (
  singleton boolean primary key default true check (singleton),
  access_key uuid not null default gen_random_uuid()
);
insert into noel_private.album default values;
create table noel_private.memories (
  year integer primary key check (year between 2023 and 2026),
  entry jsonb not null check (jsonb_typeof(entry) = 'object' and octet_length(entry::text) <= 3000000)
);
alter table noel_private.album enable row level security;
alter table noel_private.memories enable row level security;
revoke all on noel_private.album, noel_private.memories from public, anon, authenticated;

create function public.noel_memories(album_key uuid, change jsonb default null, seed boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from noel_private.album where access_key = album_key) then
    raise insufficient_privilege using message = 'Invalid album link';
  end if;
  if change is not null then
    if not (change ?& array['year','id','title','note','imageSrc','dateLabel','location'])
       or (change->>'imageSrc') !~ '^(/assets/[a-z0-9.-]+|data:image/jpeg;base64,[A-Za-z0-9+/=]+)$' then
      raise exception 'Invalid memory';
    end if;
    insert into noel_private.memories (year,entry)
      values ((change->>'year')::integer, change)
      on conflict (year) do update set entry = excluded.entry where not seed;
    return 'true'::jsonb;
  end if;
  return (select coalesce(jsonb_agg(entry order by year), '[]'::jsonb) from noel_private.memories);
end;
$$;
revoke all on function public.noel_memories(uuid,jsonb,boolean) from public;
grant execute on function public.noel_memories(uuid,jsonb,boolean) to anon;
