-- Add group_id to orders so all items from the same checkout share a UUID
alter table orders add column if not exists group_id uuid;

-- Back-fill existing rows: each row gets its own group (solo orders)
update orders set group_id = gen_random_uuid() where group_id is null;

alter table orders alter column group_id set not null;
alter table orders alter column group_id set default gen_random_uuid();

create index orders_group_id_idx on orders(group_id);
