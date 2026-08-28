create table photocards (
  id bigint generated always as identity primary key,
  idol text not null,
  category text not null,
  album text not null,
  image text not null,
  description text,
  type text,
  owned text,
  priority text,
  created_at timestamp default now()
);

alter table photocards enable row level security;

create policy "public read access"
on photocards for select
to public
using (true);

create policy "authenticated users can update"
on photocards for update
to authenticated
using (true);

create policy "authenticated users can insert"
on photocards for insert
to authenticated
with check (true);

create policy "authenticated users can delete"
on photocards for delete
to authenticated
using (true);



create table idols (
  id bigint generated always as identity primary key,
  name text not null unique,
  emoji text,
  image text not null,
  created_at timestamp default now()
);

alter table idols enable row level security;

create policy "public read access"
on idols for select
to public
using (true);

create policy "authenticated users can insert"
on idols for insert
to authenticated
with check(true);

create policy "authenticated users can update"
on idols for update
to authenticated
using (true)
with check(true);

create policy "authenticated users can delete"
on idols for delete
to authenticated
using (true);



alter table photocards
add constraint photocards_idol_fkey
foreign key (idol) references idols(name)
on update cascade
on delete cascade;



create table error_logs (
  id bigint generated always as identity primary key,
  context text,
  message text,
  created_at timestamp default now()
);

alter table error_logs enable row level security;

create policy "authenticated users can read logs"
on error_logs for select
to authenticated
using (true);

create policy "authenticated users can insert logs"
on error_logs for insert
to authenticated
with check (true);



create policy "public read images"
on storage.objects for select
to public
using (bucket_id = 'photocard-images');

create policy "authenticated upload images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'photocard-images');

create policy "authenticated delete images"
on storage.objects for delete
to authenticated
using (bucket_id = 'photocard-images');



create policy "public read idol images"
on storage.objects for select
to public
using (bucket_id = 'idol-images');

create policy "authenticated upload idol images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'idol-images');

create policy "authenticated delete idol images"
on storage.objects for delete
to authenticated
using (bucket_id = 'idol-images');



