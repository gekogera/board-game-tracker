-- v2 マイグレーション: 順位・ポイント・金額カラム追加
-- Supabase の SQL エディタで実行してください

ALTER TABLE game_participants
  ADD COLUMN IF NOT EXISTS rank INT,
  ADD COLUMN IF NOT EXISTS points NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS amount NUMERIC(10, 2);
