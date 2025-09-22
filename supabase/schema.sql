-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  consent_given BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  labels JSONB NOT NULL DEFAULT '[]'::jsonb,
  questionnaire JSONB NOT NULL DEFAULT '{}'::jsonb,
  public_link TEXT UNIQUE,
  created_by UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_public BOOLEAN DEFAULT FALSE
);

-- Texts table
CREATE TABLE texts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Annotations table
CREATE TABLE annotations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  text_id UUID REFERENCES texts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  labels JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(text_id, user_id)
);

-- Responses table (Questionnaire)
CREATE TABLE responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  annotation_id UUID REFERENCES annotations(id) ON DELETE CASCADE,
  part1_elements JSONB NOT NULL DEFAULT '[]'::jsonb,
  part2_ranking JSONB NOT NULL DEFAULT '[]'::jsonb,
  part3_reflection JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_projects_public_link ON projects(public_link);
CREATE INDEX idx_texts_project_id ON texts(project_id);
CREATE INDEX idx_texts_assigned_to ON texts(assigned_to);
CREATE INDEX idx_annotations_text_id ON annotations(text_id);
CREATE INDEX idx_annotations_user_id ON annotations(user_id);
CREATE INDEX idx_responses_annotation_id ON responses(annotation_id);

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE texts ENABLE ROW LEVEL SECURITY;
ALTER TABLE annotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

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
