-- Insert dummy user if not exists
INSERT INTO users (username, password_hash)
VALUES ('testuser', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyWQ5WQ5WQ5W')
ON CONFLICT (username) DO NOTHING;

-- Insert dummy documents for user_id=1
INSERT INTO documents (title, content, owner_id)
VALUES 
  ('Test Document 1', '# Hello World\n\nThis is a test document.', 1),
  ('Project Notes', '## Project Requirements\n\n- Feature A\n- Feature B\n- Feature C', 1),
  ('Meeting Notes', '## Daily Standup\n\nYesterday: Worked on X\nToday: Working on Y\nBlockers: None', 1)
ON CONFLICT DO NOTHING;
