-- Scoreboard για το site «Πληροφορική Γ΄ Λυκείου»
-- Επικόλλησέ το ΟΛΟ στο Supabase → SQL Editor → New query → Run.
-- Μπορεί να ξανατρέξει χωρίς πρόβλημα (δεν σβήνει πόντους).

-- 1. Πίνακας παικτών. Ο κωδικός πρόσβασης ΔΕΝ αποθηκεύεται, μόνο το SHA-256 του.
create table if not exists public.players (
  code_hash   text primary key,
  label       text,                       -- π.χ. «Μαθητής 07», το βλέπεις μόνο εσύ
  is_teacher  boolean not null default false,
  nickname    text,
  points      integer not null default 0,
  stickers    integer not null default 0,
  updated_at  timestamptz
);
alter table public.players add column if not exists banned_nick text;  -- ψευδώνυμο που έσβησε ο καθηγητής
create unique index if not exists players_nick_uq on public.players (lower(nickname));

-- Κανείς απ' έξω δεν διαβάζει ή γράφει απευθείας τον πίνακα (RLS χωρίς policies).
alter table public.players enable row level security;
revoke all on public.players from anon, authenticated;

-- 2. Οι 41 κωδικοί (μόνο hashes)
insert into public.players (code_hash, is_teacher, label) values
  ('7feaeae9b24acd8dc10396e02dd75bb9e0eff9eaabe2d03932eacba14149d358', false, 'Μαθητής 01'),
  ('ab00121c625454d1ac8232c8f2438995653c5ccb6ab6bbe5b55e023a450f5795', false, 'Μαθητής 02'),
  ('ea231b89b3ab8629dc23af476b8c9f983156b5d0a75323ba9f07aa448384b57a', false, 'Μαθητής 03'),
  ('6fad3e08d927081c068124895d05bc6d342b403d7ac77313ba2d2f3f37b3db92', false, 'Μαθητής 04'),
  ('753699e183fb7ccd3e78aeba551909e1adf8325b478636710fbed5980d4c5110', false, 'Μαθητής 05'),
  ('35908a3edf58cf4f106281fee3581b8e607c6ceb2a2195ff8962d1224b9d67c8', false, 'Μαθητής 06'),
  ('12dd6b569da8edd5639ff742bcf98593c8d3f34d01c34d2947b602ccf48452b8', false, 'Μαθητής 07'),
  ('32a641ebb8427a35630ba9e8cac5b08a616113447953fcde439578ccbccb9f01', false, 'Μαθητής 08'),
  ('26f2c4d5262175b7f1231fdcfc5f1ede80ee08832c7e0a7e8f09c811dcbbec40', false, 'Μαθητής 09'),
  ('a12d1bb15652a6d35f28fc03b6fdf606e899ad448285452c09cb21ff19d05536', false, 'Μαθητής 10'),
  ('053c241b79ea05ed7af7d8643035e762d16494f60ac32b2919c4cee1e5839106', false, 'Μαθητής 11'),
  ('93c616ccfe989018071b17cda598413f670cc8310e3504f8af34ac5d05d94981', false, 'Μαθητής 12'),
  ('eef1cb9f5cce3ef7dc88d1ca5b4ab2c12bc7ac77950dac1ddd1fa403a4133ab3', false, 'Μαθητής 13'),
  ('d715268aebddaf490579b8bfe7c8bb18d8cd774b85f3792c7d584055bd063c96', false, 'Μαθητής 14'),
  ('65d14c7261851f3139e5d509231e4bafa26812e5726d3a51fc1e662685efab82', false, 'Μαθητής 15'),
  ('7f08804be299116044ddf74b47ac4d26b7552ad59acb43424ad87c1950b8dc0a', false, 'Μαθητής 16'),
  ('4df625eb70b8f0d1eede87de1942ef873f5d934a3b4b11a638db187f0803c21b', false, 'Μαθητής 17'),
  ('ee4ecce917b9b0d6da564d11ee4987e5b7da9bec514dc2fb848d3a62d0cb0382', false, 'Μαθητής 18'),
  ('b9568428d09b524735a2573527914aec0bf63d93310c95412cd9fbfad54a93d8', false, 'Μαθητής 19'),
  ('e8961b2983e80a818f2a095b7f8a91e3f0dfa0cb87ff56296d347685a639f1f0', false, 'Μαθητής 20'),
  ('740492a98bf37b6a846e4621886c145465314850230d7561e38117571cae6f6f', false, 'Μαθητής 21'),
  ('a028662ea474dc2b2e6e4c0309380b8374f5083972e4cc0303b3894c2a9a414c', false, 'Μαθητής 22'),
  ('34cbb086cfbb3271067fae460f38f87e04197f7cd7293e5e2c4622d7885c4d9c', false, 'Μαθητής 23'),
  ('ac80d6aa9e91ec56c50b165fddf3cb3af86e8bf02a208f5df785a4fe1f01d939', false, 'Μαθητής 24'),
  ('3faa22a42f85b714eddb32063751617d117302b286a7adff1b5537d0ce36003e', false, 'Μαθητής 25'),
  ('4e9eef72c5310331ad7c32fea14a06deed7bcea5d680dfedc4e18a5ef2cc8232', false, 'Μαθητής 26'),
  ('3d4c07af7fd634e8ae310cba405a1972486d8f6e8027e0fc379878d9dfe8344f', false, 'Μαθητής 27'),
  ('a770c4acef8fc994bcf350a338e1ad138c5af87be1b750ca51c435ace06ae285', false, 'Μαθητής 28'),
  ('c870beee79904fac130a8cdea7dfe0b902a6addf2ae7a4665768ec6076444ead', false, 'Μαθητής 29'),
  ('25e080e9455a3f8844b2049cea0debb2de75f0222fccab96675ee3b644aef324', false, 'Μαθητής 30'),
  ('3459994059819cff68fc502e05adf2e422b0636d6f93e061175f10c267c27232', false, 'Μαθητής 31'),
  ('054a13d928e8bc6266ae11e23b23e137b15aaaeddc9ea1c59703d28828a0169c', false, 'Μαθητής 32'),
  ('c45c445d5c2a5a94e6bab0c29bb80c39344a31f81104ab1280c9b5756d9a85d4', false, 'Μαθητής 33'),
  ('726149b795f41ebe5f6209691184d9444666e2d79581af2879a4912721f0e09e', false, 'Μαθητής 34'),
  ('de5ac3003a6db667bbb52afd88cbb5d64b14891ee99f70ae90c17874df7cc38d', false, 'Μαθητής 35'),
  ('d92705a02b1612f553d6f801712ca91d019cd080f047c769f17b83145808ec0d', false, 'Μαθητής 36'),
  ('63026069767b106c20775f8cb47488fa9ba4c185c4b61781f3fc8c2c067c6b0a', false, 'Μαθητής 37'),
  ('c0ccf46d02ce68cd2bd0097131483042c3a6bebb6182744a9c6c902a159c53aa', false, 'Μαθητής 38'),
  ('6db631d08ac16dfd235a0091dde4eef8b37fb36913d0f78c68531ddddf7c566b', false, 'Μαθητής 39'),
  ('b8994e8593e6615f11af65d70ea32c07b26391ad6d3e4a38f1c82951c9f0b581', false, 'Μαθητής 40'),
  ('8b683065abfaff3dea8f2c9ba7d15f34360e9ec5a57668c190d64e57511e2967', true, 'Καθηγητής')
on conflict (code_hash) do nothing;

-- Βοηθός για εσένα: προσθήκη νέου κωδικού, π.χ. select public.add_code('ABCDE-FGHIJ','Μαθητής 42');
create or replace function public.code_hash(p_code text) returns text
language sql immutable as $$
  select encode(sha256(convert_to(regexp_replace(upper(coalesce(p_code,'')),'[^A-Z0-9]','','g'),'UTF8')),'hex')
$$;
create or replace function public.add_code(p_code text, p_label text default null, p_teacher boolean default false)
returns void language sql security definer set search_path = public as $$
  insert into public.players (code_hash, label, is_teacher) values (public.code_hash(p_code), p_label, p_teacher)
  on conflict (code_hash) do nothing
$$;
revoke execute on function public.add_code(text,text,boolean) from public, anon, authenticated;

-- 3. Αποστολή σκορ: μόνο με έγκυρο κωδικό, μόνο στη δική σου γραμμή.
create or replace function public.submit_score(p_code text, p_nick text, p_points integer, p_stickers integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare h text := public.code_hash(p_code); n text := btrim(regexp_replace(coalesce(p_nick,''),'\s+',' ','g'));
begin
  if not exists (select 1 from players where code_hash = h) then
    return jsonb_build_object('ok',false,'err','code');
  end if;
  if char_length(n) < 2 or char_length(n) > 20 then
    return jsonb_build_object('ok',false,'err','nick');
  end if;
  if exists (select 1 from players where code_hash = h and lower(banned_nick) = lower(n)) then
    return jsonb_build_object('ok',false,'err','banned');
  end if;
  if exists (select 1 from players where lower(nickname) = lower(n) and code_hash <> h) then
    return jsonb_build_object('ok',false,'err','taken');
  end if;
  update players set
    nickname   = n,
    points     = least(greatest(coalesce(p_points,0),0), 100000),
    stickers   = least(greatest(coalesce(p_stickers,0),0), 100),
    updated_at = now()
  where code_hash = h;
  return jsonb_build_object('ok',true);
end $$;

-- 4. Κατάταξη: μόνο ψευδώνυμο, πόντοι, αυτοκόλλητα (ποτέ κωδικός ή όνομα)
create or replace function public.leaderboard()
returns table (nickname text, points integer, stickers integer)
language sql stable security definer set search_path = public as $$
  select nickname, points, stickers from players
  where nickname is not null and not is_teacher
  order by points desc, stickers desc, updated_at asc
  limit 100
$$;

-- 5. Αφαίρεση από την κατάταξη (ο μαθητής πατά «Αποχώρηση»)
create or replace function public.leave_board(p_code text)
returns jsonb language sql security definer set search_path = public as $$
  update players set nickname = null, updated_at = now() where code_hash = public.code_hash(p_code);
  select jsonb_build_object('ok',true)
$$;

revoke execute on function public.submit_score(text,text,integer,integer) from public;
revoke execute on function public.leaderboard() from public;
revoke execute on function public.leave_board(text) from public;
grant execute on function public.submit_score(text,text,integer,integer) to anon, authenticated;
grant execute on function public.leaderboard() to anon, authenticated;
grant execute on function public.leave_board(text) to anon, authenticated;
