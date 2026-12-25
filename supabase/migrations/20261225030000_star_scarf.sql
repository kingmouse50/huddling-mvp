-- 별 목도리를 액세서리로 (decisions 70번, 12/25 금)
-- 목도리는 몸에 그려진 옷이 아니라, 리본이나 왕관과 같은 자리(wear_head)에 쓰는 액세서리예요.
--   · 처음부터 모두가 가지고 있고, 처음 들어오면 두르고 있어요.
--   · 다른 액세서리를 고르면 벗고, 다시 고르면 둘러요. 아무것도 안 쓴 모습은 빈칸이에요.

-- 처음부터 모두가 가진 물건. 산 적이 없어도(owned_items에 줄이 없어도) 쓸 수 있어요.
alter table public.shop_items add column basic boolean not null default false;

insert into public.shop_items (id, kind, price, on_sale, basic) values
  ('head-star-scarf', 'head', null, false, true);

-- 여태까지 빈칸은 목도리만 두른 모습이었어요.
update public.profiles set wear_head = 'head-star-scarf' where wear_head is null;
alter table public.profiles alter column wear_head set default 'head-star-scarf';

-- 쓰기와 벗기: 기본으로 가진 물건도 쓸 수 있게 했어요. 나머지는 예전과 같아요.
-- 돌려주는 값: ok / bad_kind / not_owned / not_logged_in
create or replace function public.wear_item(p_kind text, p_item text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if p_kind is null
    or p_kind not in ('head', 'scarf', 'animal', 'frame', 'bubble', 'yard') then
    return 'bad_kind';
  end if;
  if p_item is not null and not exists (
    select 1
    from public.shop_items s
    where s.id = p_item and s.kind = p_kind
      and (s.basic or exists (
        select 1 from public.owned_items o
        where o.user_id = me and o.item_id = s.id
      ))
  ) then
    return 'not_owned';
  end if;

  update public.profiles set
    wear_head   = case when p_kind = 'head'   then p_item else wear_head end,
    wear_scarf  = case when p_kind = 'scarf'  then p_item else wear_scarf end,
    wear_animal = case when p_kind = 'animal' then p_item else wear_animal end,
    wear_frame  = case when p_kind = 'frame'  then p_item else wear_frame end,
    wear_bubble = case when p_kind = 'bubble' then p_item else wear_bubble end,
    wear_yard   = case when p_kind = 'yard'   then p_item else wear_yard end
  where id = me;
  return 'ok';
end;
$$;

revoke execute on function public.wear_item(text, text) from public, anon;
grant execute on function public.wear_item(text, text) to authenticated;
