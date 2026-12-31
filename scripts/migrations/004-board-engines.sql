-- ScrollMagic and AutoAnimate already have eleven-character catalog IDs.
ALTER TABLE board_items ALTER COLUMN engine TYPE varchar(32);
