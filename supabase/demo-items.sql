
-- Run in Supabase SQL Editor after schema.sql.
-- Listings are assigned round-robin to the three confirmed demo accounts.
-- Photo URLs point to the app's local public/demo-items directory.
begin;

do $$
begin
  if (
    select count(*)
    from public.profiles
    where id in (
      'dacd3711-3e7c-49de-8f20-f552f3c3c994'::uuid,
      'b43706a9-88b8-44d1-b937-3032f003d696'::uuid,
      'e95e66dd-1ad0-4a45-891e-47b09b6c7886'::uuid
    )
      and not is_blocked
  ) <> 3 then
    raise exception 'Expected all three active demo accounts to exist.';
  end if;
end
$$;

with demo_owners as (
  select
    id,
    row_number() over (order by id)::integer as owner_number
  from public.profiles
  where id in (
    'dacd3711-3e7c-49de-8f20-f552f3c3c994'::uuid,
    'b43706a9-88b8-44d1-b937-3032f003d696'::uuid,
    'e95e66dd-1ad0-4a45-891e-47b09b6c7886'::uuid
  )
    and not is_blocked
),
seed_rows (
  item_number,
  id,
  type,
  title,
  category,
  location,
  days_ago,
  photo_path,
  reward_amount,
  description
) as (
  values
    (1, 'adcf2e70-dd58-418d-8553-5f7777b4b2eb'::uuid, 'lost', 'Смарт-часы с белым ремешком', 'Другое', 'Коворкинг, 2 этаж', 0, '/demo-items/lost-smartwatch.jpg', 10000::bigint, 'Потерял(а) серебристые смарт-часы с белым ремешком. Возможно, оставил(а) на столе у окна. Буду благодарен(на) за помощь!'),
    (2, 'fed58e5d-21e1-4fbb-a7bd-104d11a71222'::uuid, 'found', 'Тёмно-синий рюкзак', 'Сумки', 'Столовая, у окна', 0, '/demo-items/found-backpack.jpg', null::bigint, 'Нашёл(ла) тёмно-синий рюкзак у окна в столовой. Внутри тетради и зарядное устройство. Передал(а) сотруднику на кассе.'),
    (3, '7bf215eb-8807-4bb4-85b7-723570507c91'::uuid, 'lost', 'Солнцезащитные очки в тонкой оправе', 'Другое', 'Аудитория 214', 1, '/demo-items/lost-sunglasses.jpg', null::bigint, 'Оставил(а) круглые солнцезащитные очки с тонкой золотистой оправой после лекции. Если нашли, пожалуйста, напишите.'),
    (4, '059d4bde-c76e-4aaf-9363-05e037a7224a'::uuid, 'found', 'Фотоаппарат с чёрным ремешком', 'Электроника', 'Библиотека, стойка выдачи', 1, '/demo-items/found-camera.jpg', null::bigint, 'Нашёл(ла) фотоаппарат в читальном зале. Чтобы забрать, опишите модель и снимок на экране заставки — вещь оставлена у администратора.'),
    (5, '8c977ea2-204f-49d8-b077-b517678a12f1'::uuid, 'found', 'Красная сумка через плечо', 'Сумки', 'Спортивный зал, раздевалка', 2, '/demo-items/found-red-bag.jpg', null::bigint, 'Сумку нашли после тренировки в раздевалке. Внутри личных документов нет. Передал(а) дежурному администратору спортзала.'),
    (6, '1e024545-4602-4dd6-80c1-db0f2acc1e22'::uuid, 'lost', 'Красный кроссовок, левый', 'Одежда', 'Стадион, беговая дорожка', 2, '/demo-items/lost-red-sneaker.jpg', null::bigint, 'После тренировки не нашёл(ла) один красный кроссовок. Возможно, остался возле беговой дорожки или трибун.'),
    (7, '23ce0803-507d-4e80-b611-a828b90eb7aa'::uuid, 'lost', 'Серебристый ноутбук в чехле', 'Электроника', 'Коворкинг, стол у окна', 3, '/demo-items/lost-laptop.jpg', 20000::bigint, 'Забыл(а) ноутбук в сером тканевом чехле. На крышке маленькая наклейка-звезда. За возврат предусмотрено вознаграждение.'),
    (8, '5e271b86-9d99-48dc-b7c8-5ccc5378354c'::uuid, 'found', 'Зелёная бутылка для воды', 'Другое', 'Главный корпус, аудитория 105', 3, '/demo-items/found-water-bottle.jpg', null::bigint, 'Зелёную многоразовую бутылку оставили после занятия. Она у охраны главного корпуса — назовите аудиторию и примерное время.'),
    (9, 'cd59bf49-0acb-40ab-85d3-be7e10bbbe80'::uuid, 'lost', 'Чёрные накладные наушники', 'Наушники', 'Остановка у университета', 4, '/demo-items/lost-headphones.jpg', 5000::bigint, 'Потерял(а) чёрные беспроводные наушники. Последний раз видел(а) их в автобусе по дороге в университет. Чехол без наклеек.'),
    (10, '9b296a92-8256-4eb9-b660-49a85579cbcd'::uuid, 'found', 'Клетчатая тетрадь с конспектами', 'Книги', 'Кафетерий, стол у входа', 5, '/demo-items/found-notebook.jpg', null::bigint, 'Нашёл(ла) тетрадь в клетку с конспектами лекций. На первой странице есть подпись — для проверки назовите её сотруднику кафетерия.')
)
insert into public.items (
  id,
  user_id,
  type,
  title,
  category,
  location,
  date,
  photos,
  reward_amount,
  status,
  description,
  created_at
)
select
  seed.id,
  owner.id,
  seed.type,
  seed.title,
  seed.category,
  seed.location,
  current_date - seed.days_ago,
  array[seed.photo_path],
  seed.reward_amount,
  'active',
  seed.description,
  now() - make_interval(days => seed.days_ago)
from seed_rows seed
join demo_owners owner
  on owner.owner_number = ((seed.item_number - 1) % 3) + 1
on conflict (id) do nothing;

commit;

select count(*) as seeded_demo_listings
from public.items
where id in (
  'adcf2e70-dd58-418d-8553-5f7777b4b2eb'::uuid,
  'fed58e5d-21e1-4fbb-a7bd-104d11a71222'::uuid,
  '7bf215eb-8807-4bb4-85b7-723570507c91'::uuid,
  '059d4bde-c76e-4aaf-9363-05e037a7224a'::uuid,
  '8c977ea2-204f-49d8-b077-b517678a12f1'::uuid,
  '1e024545-4602-4dd6-80c1-db0f2acc1e22'::uuid,
  '23ce0803-507d-4e80-b611-a828b90eb7aa'::uuid,
  '5e271b86-9d99-48dc-b7c8-5ccc5378354c'::uuid,
  'cd59bf49-0acb-40ab-85d3-be7e10bbbe80'::uuid,
  '9b296a92-8256-4eb9-b660-49a85579cbcd'::uuid
);
