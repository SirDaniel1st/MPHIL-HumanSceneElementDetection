-- Fix RLS policies to prevent infinite recursion

-- First, drop all existing policies
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Admins can read all users" ON users;
DROP POLICY IF EXISTS "Admins can read all projects" ON projects;
DROP POLICY IF EXISTS "Admins can read all texts" ON texts;
DROP POLICY IF EXISTS "Admins can read all annotations" ON annotations;
DROP POLICY IF EXISTS "Admins can read all responses" ON responses;

-- Add is_admin column if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;

-- Create simple, non-recursive policies
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own data" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Projects policies
CREATE POLICY "Anyone can read public projects" ON projects
  FOR SELECT USING (is_public = true);

CREATE POLICY "Project creators can manage their projects" ON projects
  FOR ALL USING (auth.uid() = created_by);

-- Texts policies
CREATE POLICY "Users can read assigned texts" ON texts
  FOR SELECT USING (
    assigned_to = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = texts.project_id 
      AND projects.is_public = true
    )
  );

-- Annotations policies
CREATE POLICY "Users can manage their own annotations" ON annotations
  FOR ALL USING (auth.uid() = user_id);

-- Responses policies
CREATE POLICY "Users can manage their own responses" ON responses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM annotations 
      WHERE annotations.id = responses.annotation_id 
      AND annotations.user_id = auth.uid()
    )
  );
