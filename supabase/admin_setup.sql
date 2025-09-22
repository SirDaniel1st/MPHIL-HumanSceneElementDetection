-- Add admin role to users table
ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT FALSE;

-- Temporarily disable RLS to add admin policies
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Add admin policies (without recursion)
CREATE POLICY "Admins can read all users" ON users
  FOR SELECT USING (
    auth.uid() IN (
      SELECT id FROM users WHERE is_admin = TRUE
    )
  );

CREATE POLICY "Admins can read all projects" ON projects
  FOR SELECT USING (
    auth.uid() IN (
      SELECT id FROM users WHERE is_admin = TRUE
    )
  );

CREATE POLICY "Admins can read all texts" ON texts
  FOR SELECT USING (
    auth.uid() IN (
      SELECT id FROM users WHERE is_admin = TRUE
    )
  );

CREATE POLICY "Admins can read all annotations" ON annotations
  FOR SELECT USING (
    auth.uid() IN (
      SELECT id FROM users WHERE is_admin = TRUE
    )
  );

CREATE POLICY "Admins can read all responses" ON responses
  FOR SELECT USING (
    auth.uid() IN (
      SELECT id FROM users WHERE is_admin = TRUE
    )
  );

-- Re-enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
