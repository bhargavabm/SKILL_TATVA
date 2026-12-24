-- SKILL TATVA V8.2. Run once in Supabase SQL Editor before deployment.
begin;
create table if not exists public.ry_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null default '' check (length(full_name)<=100),
 institution text not null default '' check(length(institution)<=120),
 addresses jsonb not null default '[]' check(jsonb_typeof(addresses)='array' and jsonb_array_length(addresses)<=12 and octet_length(addresses::text)<40000),
 wishlist text[] not null default '{}' check(wishlist <@ array['flex','race','quest','craft']::text[] and cardinality(wishlist)<=4),
 revision integer not null default 1
);
create table if not exists public.ry_orders (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete restrict,
 reference text unique not null,
 created_at timestamptz not null default now(),
 items text not null,
 total_inr numeric(12,2) not null check(total_inr>=0),
 status text not null default 'Pending' check(status in ('Pending','Confirmed','Shipped','Delivered','Cancelled')),
 tracking_reference text,
 cancellation_requested boolean not null default false
);
create index if not exists ry_orders_customer on public.ry_orders(user_id,created_at desc);
alter table public.ry_accounts enable row level security;
alter table public.ry_orders enable row level security;
revoke all on public.ry_accounts,public.ry_orders from public,anon,authenticated;
grant select,insert,update on public.ry_accounts to authenticated;
grant select on public.ry_orders to authenticated;
grant update(cancellation_requested) on public.ry_orders to authenticated;
grant all on public.ry_accounts,public.ry_orders to service_role;
drop policy if exists ry_own_account on public.ry_accounts;
create policy ry_own_account on public.ry_accounts for all to authenticated
 using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists ry_own_orders on public.ry_orders;
create policy ry_own_orders on public.ry_orders for select to authenticated
 using ((select auth.uid())=user_id);
drop policy if exists ry_request on public.ry_orders;
create policy ry_request on public.ry_orders for update to authenticated
 using ((select auth.uid())=user_id and status in ('Pending','Confirmed') and not cancellation_requested)
 with check ((select auth.uid())=user_id and cancellation_requested);
-- V8 additions. Authenticated customers can place DEMO orders only.
create table if not exists public.ry8_admins(user_id uuid primary key references auth.users on delete cascade);
create table if not exists public.ry8_products(
 id text primary key check(id ~ '^[a-z0-9-]{1,64}$'), name text not null check(length(trim(name)) between 1 and 90),
 category text not null,description text not null,spec text not null,prefs jsonb not null check(jsonb_typeof(prefs)='array'),
 image text not null default '' check(image='' or (length(image)<680000 and image ~ '^data:image/(jpeg|png|webp);base64,')),
 active boolean not null,position integer not null);
create table if not exists public.ry8_items(
 id text primary key check(id ~ '^[a-z0-9-]{1,64}$'),product text not null references public.ry8_products,
 name text not null check(length(trim(name)) between 1 and 120),kind text not null check(kind in ('frame','kit','core','part')),
 price integer not null check(price between 1 and 1000000),stock integer not null check(stock>=0),active boolean not null);
create unique index if not exists ry8_packages on public.ry8_items(product,kind) where kind<>'part';
create table if not exists public.ry8_sales(
 id uuid primary key,user_id uuid not null references auth.users,created_at timestamptz not null default now(),
 email text not null,lines jsonb not null,address jsonb not null,method text not null,total bigint not null,
 status text not null default 'Placed',courier text,tracking text,eta date,reason text);
create index if not exists ry8_sales_by_user on public.ry8_sales(user_id,created_at desc);
create table if not exists public.ry8_tickets(
 id uuid primary key default gen_random_uuid(),created_at timestamptz not null default now(),
 institution text not null check(length(trim(institution)) between 1 and 120),
 customer text not null check(length(trim(customer)) between 1 and 100),
 email text not null check(length(email)<=254 and email ~ '^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$'),
 phone text not null check(phone ~ '^[+][1-9][0-9]{6,14}$'),
 requirements text not null check(length(trim(requirements)) between 1 and 2000),status text not null default 'New');
create table if not exists public.ry8_replies(
 id uuid primary key default gen_random_uuid(),ticket_id uuid not null references public.ry8_tickets,
 created_at timestamptz not null default now(),subject text not null,message text not null,provider_id text unique not null);
do $$ declare t text;begin
 foreach t in array array['ry8_admins','ry8_products','ry8_items','ry8_sales','ry8_tickets','ry8_replies'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 end loop;
end $$;
grant select on public.ry8_tickets to service_role;
insert into public.ry8_products select * from jsonb_populate_recordset(null::public.ry8_products,$seed$[{"id": "flex", "name": "Robo Flex", "category": "Line following", "description": "Tune a robot to stay on track through bends and straights.", "spec": "Arduino Nano · 16 MHz|Reads the line sensors and adjusts steering. Exact MCU variant to confirm.\n10-channel infrared array|Measures reflected light to locate the line under the chassis.\nTwo N20 gear motors|600 RPM target. Changing the speed difference turns the robot.\nTB6612FNG driver|Controls both motor channels using direction and PWM signals.\nPower|7.4 V 2S battery concept. Regulation and capacity pending.\nFrame|Open truss with front sensor mount. Material and dimensions pending.\nProgramming|Proposed Arduino IDE via USB. Compare steering gains and test maze turns.", "prefs": ["Line tracking", "Maze practice"], "image": "", "active": true, "position": 0}, {"id": "quest", "name": "ROBO QUEST", "category": "QR navigation", "description": "Plan a route using QR markers and a phone camera.", "spec": "Controller|Candidate ESP32 board receives movement commands. Final microcontroller pending.\nVision|A mounted smartphone camera reads QR markers. Phone supplied by the user.\nCommunication|Proposed Bluetooth or Wi-Fi link from a companion app.\nDrive|Four-wheel chassis with proposed geared motors and dual motor driver. RPM pending.\nPower|Robot battery rating pending. Phone uses its own battery.\nFrame|Chassis and phone mount. Material and dimensions pending.\nProgramming|Proposed Arduino IDE and phone app. Test route sequences with the QR simulator.", "prefs": ["Bluetooth", "Wi-Fi"], "image": "", "active": true, "position": 1}, {"id": "race", "name": "Robo Race", "category": "RC ground vehicles", "description": "Explore how gearing and traction change cornering.", "spec": "Controller|ESP32 is a candidate for wireless commands and motor control. The final MCU and radio are unconfirmed.\nDrivetrain|Four wheels and a high-torque geared drive. Motor RPM and driver current rating pending.\nMotor driver|Proposed dual H-bridge to vary speed and direction.\nRadio and sensing|Receiver under evaluation. No dedicated sensors confirmed.\nPower|Battery voltage and capacity pending drivetrain tests.\nChassis|Modular mounts for drivetrain experiments. Dimensions and material pending.\nProgramming|Proposed Arduino IDE. Compare traction and turning radius across surfaces.", "prefs": ["Grip tyres", "All-terrain tyres"], "image": "", "active": true, "position": 2}, {"id": "craft", "name": "Robo Craft", "category": "Aeromodelling", "description": "Explore wing geometry and balance with a foamboard trainer.", "spec": "Control|Radio receiver and servos under evaluation. No separate programmable microcontroller confirmed.\nAirframe|5 mm foamboard concept with a NACA 4412 target profile. Wingspan and mass pending.\nPropulsion|Proposed brushless motor with an electronic speed controller. Motor rating and RPM pending.\nControl surfaces|Servos move the surfaces that change pitch, roll and yaw.\nPower|Battery capacity and voltage pending propulsion selection.\nRadio and sensors|Radio protocol pending. No onboard navigation sensors confirmed.\nLearning goal|Study lift, balance and control surfaces. No firmware environment selected.", "prefs": ["Airframe study", "Control surface study"], "image": "", "active": true, "position": 3}]$seed$::jsonb) on conflict(id) do nothing;
insert into public.ry8_items select * from jsonb_populate_recordset(null::public.ry8_items,$seed$[{"id": "flex0", "product": "flex", "name": "Chassis only", "kind": "frame", "price": 799, "stock": 20, "active": true}, {"id": "flex1", "product": "flex", "name": "Complete kit", "kind": "kit", "price": 4499, "stock": 20, "active": true}, {"id": "flex2", "product": "flex", "name": "Core electronics kit", "kind": "core", "price": 1299, "stock": 20, "active": true}, {"id": "flex3", "product": "flex", "name": "Arduino Nano", "kind": "part", "price": 250, "stock": 20, "active": true}, {"id": "flex4", "product": "flex", "name": "N20 gear motor", "kind": "part", "price": 150, "stock": 5, "active": true}, {"id": "flex5", "product": "flex", "name": "10-channel IR array", "kind": "part", "price": 350, "stock": 20, "active": true}, {"id": "flex6", "product": "flex", "name": "TB6612FNG driver", "kind": "part", "price": 180, "stock": 20, "active": true}, {"id": "flex7", "product": "flex", "name": "2S battery", "kind": "part", "price": 300, "stock": 20, "active": true}, {"id": "quest0", "product": "quest", "name": "Chassis only", "kind": "frame", "price": 899, "stock": 20, "active": true}, {"id": "quest1", "product": "quest", "name": "Complete kit", "kind": "kit", "price": 3499, "stock": 20, "active": true}, {"id": "quest2", "product": "quest", "name": "Core electronics kit", "kind": "core", "price": 1599, "stock": 20, "active": true}, {"id": "quest3", "product": "quest", "name": "ESP32 board", "kind": "part", "price": 450, "stock": 20, "active": true}, {"id": "quest4", "product": "quest", "name": "Geared DC motor", "kind": "part", "price": 190, "stock": 5, "active": true}, {"id": "quest5", "product": "quest", "name": "Dual motor driver", "kind": "part", "price": 300, "stock": 20, "active": true}, {"id": "quest6", "product": "quest", "name": "Battery pack", "kind": "part", "price": 450, "stock": 20, "active": true}, {"id": "race0", "product": "race", "name": "Chassis only", "kind": "frame", "price": 999, "stock": 20, "active": true}, {"id": "race1", "product": "race", "name": "Complete kit", "kind": "kit", "price": 3999, "stock": 20, "active": true}, {"id": "race2", "product": "race", "name": "Core electronics kit", "kind": "core", "price": 1799, "stock": 20, "active": true}, {"id": "race3", "product": "race", "name": "ESP32 board", "kind": "part", "price": 450, "stock": 20, "active": true}, {"id": "race4", "product": "race", "name": "Geared DC motor", "kind": "part", "price": 220, "stock": 5, "active": true}, {"id": "race5", "product": "race", "name": "Dual H-bridge", "kind": "part", "price": 280, "stock": 20, "active": true}, {"id": "race6", "product": "race", "name": "RC receiver", "kind": "part", "price": 500, "stock": 20, "active": true}, {"id": "race7", "product": "race", "name": "Battery pack", "kind": "part", "price": 500, "stock": 20, "active": true}, {"id": "craft0", "product": "craft", "name": "Airframe only", "kind": "frame", "price": 1199, "stock": 20, "active": true}, {"id": "craft1", "product": "craft", "name": "Complete kit", "kind": "kit", "price": 5499, "stock": 20, "active": true}, {"id": "craft2", "product": "craft", "name": "Core electronics kit", "kind": "core", "price": 2899, "stock": 20, "active": true}, {"id": "craft3", "product": "craft", "name": "Brushless motor", "kind": "part", "price": 850, "stock": 20, "active": true}, {"id": "craft4", "product": "craft", "name": "Electronic speed controller", "kind": "part", "price": 650, "stock": 5, "active": true}, {"id": "craft5", "product": "craft", "name": "Micro servo", "kind": "part", "price": 180, "stock": 20, "active": true}, {"id": "craft6", "product": "craft", "name": "Radio receiver", "kind": "part", "price": 750, "stock": 20, "active": true}, {"id": "craft7", "product": "craft", "name": "Battery pack", "kind": "part", "price": 800, "stock": 20, "active": true}]$seed$::jsonb) on conflict(id) do nothing;

create or replace function public.ry8_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.ry8_admins where user_id=auth.uid())
$$;
create or replace function public.ry8_catalog() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('products',coalesce((select jsonb_agg(p order by p.position,p.id) from public.ry8_products p where active),'[]'),
 'items',coalesce((select jsonb_agg(i order by i.id) from public.ry8_items i join public.ry8_products p on p.id=i.product where p.active and i.active),'[]'))
$$;
create or replace function public.ry8_orders() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(o order by o.created_at desc),'[]') from public.ry8_sales o where o.user_id=auth.uid()
$$;
create or replace function public.ry8_manage() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.ry8_admin() then raise exception 'Admin access required';end if;
 return jsonb_build_object(
 'customers',(select count(*) from auth.users),
 'products',coalesce((select jsonb_agg(p order by p.position) from public.ry8_products p),'[]'),
 'items',coalesce((select jsonb_agg(i order by i.product,i.id) from public.ry8_items i),'[]'),
 'orders',coalesce((select jsonb_agg(o order by o.created_at desc) from public.ry8_sales o),'[]'),
 'tickets',coalesce((select jsonb_agg(t order by t.created_at desc) from public.ry8_tickets t),'[]'),
 'replies',coalesce((select jsonb_agg(r order by r.created_at) from public.ry8_replies r),'[]'));
end $$;
create or replace function public.ry8_save(table_name text,entry jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ry8_admin() then raise exception 'Admin access required';end if;
 if table_name='products' then
 insert into public.ry8_products select * from jsonb_populate_record(null::public.ry8_products,entry)
 on conflict(id) do update set name=excluded.name,category=excluded.category,description=excluded.description,spec=excluded.spec,
 prefs=excluded.prefs,image=excluded.image,active=excluded.active;
 elsif table_name='items' then
 insert into public.ry8_items as i select * from jsonb_populate_record(null::public.ry8_items,entry)
 on conflict(id) do update set name=excluded.name,price=excluded.price,stock=excluded.stock,active=excluded.active
 where i.stock=(entry->>'previous')::integer;
 if not found then raise exception 'Stock changed. Refresh Inventory before saving.';end if;
 else raise exception 'Invalid collection';end if;
end $$;
create or replace function public.ry8_place(request uuid,basket jsonb,delivery jsonb,payment text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); l jsonb; i public.ry8_items; p public.ry8_products; o public.ry8_sales;
 q integer; amount bigint:=0; snapshot jsonb:='[]';pref text;
begin
 if uid is null or request is null then raise exception 'Sign in first';end if;
 perform pg_advisory_xact_lock(hashtextextended(request::text,0));
 select * into o from public.ry8_sales where id=request and user_id=uid;
 if found then return to_jsonb(o);end if;
 if payment is null or payment not in ('UPI','Debit or credit card','Net banking','Cash on delivery')
 or jsonb_typeof(basket) is distinct from 'array' or jsonb_array_length(basket) not between 1 and 100
 or jsonb_typeof(delivery) is distinct from 'object' or octet_length(delivery::text)>4000
 or coalesce(delivery->>'phone','') !~ '^[+][1-9][0-9]{6,14}$'
 or exists(select from unnest(array['recipient','street','city','state','pin','country']) k where coalesce(trim(delivery->>k),'')='')
 then raise exception 'Invalid checkout details';end if;
 for l in select value from jsonb_array_elements(basket) order by value->>'id' loop
  select * into i from public.ry8_items where id=l->>'id' and active for update;
  if not found then raise exception 'Item unavailable';end if;
  select * into p from public.ry8_products where id=i.product and active for share;
  if not found then raise exception 'Product unavailable';end if;
  q:=(l->>'qty')::integer;pref:=coalesce(l->>'pref','');
  if q is null or q not between 1 and i.stock or (l->>'price')::integer is distinct from i.price
   or (pref<>'' and not(p.prefs ? pref)) then raise exception 'Price, stock or preference changed. Review your bag.';end if;
  update public.ry8_items set stock=stock-q where id=i.id;
  amount:=amount+i.price::bigint*q;
  snapshot:=snapshot||jsonb_build_array(jsonb_build_object('id',i.id,'name',i.name,'robot',p.name,'price',i.price,'qty',q,'pref',pref));
 end loop;
 insert into public.ry8_sales(id,user_id,email,lines,address,method,total)
 values(request,uid,(select email from auth.users where id=uid),snapshot,delivery,payment,amount) returning * into o;
 return to_jsonb(o);
end $$;
create or replace function public.ry8_advance(id uuid,status text,reason text default '',courier text default '',tracking text default '',eta text default '')
returns void language plpgsql security definer set search_path='' as $$
declare o public.ry8_sales; admin_ok boolean:=public.ry8_admin(); l jsonb;
 phases text[]:=array['Placed','Confirmed','Processing','Packed','Shipped','Out for delivery','Delivered','Cancelled'];
begin
 select * into o from public.ry8_sales s where s.id=$1 for update;
 if not found or auth.uid() is null or (not admin_ok and (o.user_id<>auth.uid() or $2<>'Cancelled')) then raise exception 'Access denied';end if;
 if array_position(phases,$2) is null or array_position(phases,$2)<array_position(phases,o.status)
 or o.status in ('Cancelled','Delivered') then raise exception 'Invalid transition or order already closed';end if;
 if $2='Cancelled' then
  if array_position(phases,o.status)>=5 or coalesce(length(trim($3)),0) not between 1 and 200 then raise exception 'Cannot cancel after shipping. A reason is required.';end if;
  for l in select value from jsonb_array_elements(o.lines) order by value->>'id' loop
   update public.ry8_items i set stock=i.stock+(l->>'qty')::integer where i.id=l->>'id';
  end loop;
 end if;
 update public.ry8_sales s set status=$2,reason=left($3,200),
 courier=case when admin_ok then left($4,100) else s.courier end,tracking=case when admin_ok then left($5,100) else s.tracking end,
 eta=case when admin_ok then nullif($6,'')::date else s.eta end where s.id=$1;
end $$;
create or replace function public.ry8_enquire(institution text,customer text,email text,phone text,requirements text) returns uuid
language sql security definer set search_path='' as $$
 insert into public.ry8_tickets(institution,customer,email,phone,requirements) values($1,$2,$3,$4,$5) returning id
$$;
create or replace function public.ry8_ticket(id uuid,status text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ry8_admin() or $2 not in ('New','In progress','Replied','Closed') then raise exception 'Access denied';end if;
 update public.ry8_tickets t set status=$2 where t.id=$1;
end $$;
create or replace function public.ry8_record_reply(ticket uuid,title text,body text,provider text) returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.ry8_replies(ticket_id,subject,message,provider_id) values($1,$2,$3,$4) on conflict(provider_id) do nothing;
 update public.ry8_tickets set status='Replied' where id=$1;
end $$;
do $$ declare f record;begin
 for f in select oid::regprocedure as signature,proname from pg_proc where pronamespace='public'::regnamespace
 and proname in ('ry8_catalog','ry8_admin','ry8_orders','ry8_manage','ry8_save','ry8_place','ry8_advance','ry8_enquire','ry8_ticket','ry8_record_reply') loop
 execute format('revoke all on function %s from public,anon,authenticated',f.signature);
 if f.proname='ry8_record_reply' then execute format('grant execute on function %s to service_role',f.signature);
 else execute format('grant execute on function %s to authenticated',f.signature);end if;
 if f.proname in ('ry8_catalog','ry8_enquire') then execute format('grant execute on function %s to anon',f.signature);end if;
 end loop;
end $$;
update public.ry8_products set name='ROBO QUEST' where id='quest' and lower(trim(name))=('qr' || ' quest');
commit;
