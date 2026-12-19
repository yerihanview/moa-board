-- 모아보드: Supabase SQL Editor에 통째로 붙여 넣고 Run 하세요. (여러 번 실행해도 안전합니다)

-- ---------- 보드 ----------
create table if not exists public.boards (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 100),
  description text check (description is null or char_length(description) <= 500),
  created_at  timestamptz not null default now()
);

-- ---------- 카드 ----------
-- image: 브라우저에서 줄인 사진(data URL 글자)을 그대로 저장. 70만 자(약 500KB)까지
create table if not exists public.cards (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references public.boards(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 20),
  content     text not null check (char_length(content) between 1 and 1000),
  color       text not null default 'paper' check (char_length(color) <= 20),
  image       text check (image is null or char_length(image) <= 700000),
  created_at  timestamptz not null default now()
);
create index if not exists cards_board_created_idx on public.cards (board_id, created_at desc);
-- 내 보드 목록(owner로 찾기)과 외래 키 확인을 빠르게
create index if not exists boards_owner_idx on public.boards (owner);

-- ---------- 접근 규칙 (RLS) ----------
alter table public.boards enable row level security;
alter table public.cards  enable row level security;

drop policy if exists "boards_read"   on public.boards;
drop policy if exists "boards_insert" on public.boards;
drop policy if exists "boards_update" on public.boards;
drop policy if exists "boards_delete" on public.boards;
drop policy if exists "cards_read"    on public.cards;
drop policy if exists "cards_insert"  on public.cards;
drop policy if exists "cards_delete"  on public.cards;

-- (select auth.uid()) 로 감싸면 행마다 다시 계산하지 않고 한 번만 계산한다
-- 보드: 링크로 누구나 읽기 / 로그인한 사람만 만들기 / 주인만 고치고 지우기
create policy "boards_read"   on public.boards for select using (true);
create policy "boards_insert" on public.boards for insert to authenticated with check (owner = (select auth.uid()));
create policy "boards_update" on public.boards for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "boards_delete" on public.boards for delete to authenticated using (owner = (select auth.uid()));

-- 카드: 누구나 읽고 붙이기(로그인 불필요) / 보드 주인만 지우기
create policy "cards_read"   on public.cards for select using (true);
create policy "cards_insert" on public.cards for insert with check (true);
create policy "cards_delete" on public.cards for delete to authenticated
  using (exists (select 1 from public.boards b where b.id = board_id and b.owner = (select auth.uid())));

grant select, insert on public.boards to anon, authenticated;
grant update, delete on public.boards to authenticated;
grant select, insert on public.cards  to anon, authenticated;
grant delete on public.cards to authenticated;

-- ---------- 실시간 (다른 사람이 붙인 카드가 바로 나타나게) ----------
do $$
begin
  alter publication supabase_realtime add table public.cards;
exception when duplicate_object then null;
end $$;
