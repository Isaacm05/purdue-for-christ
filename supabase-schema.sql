-- P4C Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ministries table
CREATE TABLE ministries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('ministry', 'church')),
  description TEXT NOT NULL,
  meeting_time TEXT NOT NULL,
  meeting_location TEXT NOT NULL,
  website TEXT,
  instagram TEXT,
  contact_email TEXT,
  contact_person TEXT,
  campus_groups TEXT[], -- Array of campus groups
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Events table
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  ministry TEXT NOT NULL,
  ministry_id UUID REFERENCES ministries(id) ON DELETE SET NULL,
  date DATE NOT NULL,
  end_date DATE,
  time TEXT NOT NULL,
  end_time TEXT,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  website TEXT,
  is_recurring BOOLEAN DEFAULT FALSE,
  recurrence_pattern TEXT CHECK (recurrence_pattern IN ('weekly', 'biweekly', 'monthly')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Email templates table
CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE, -- e.g., 'bible_request_confirmation', 'contact_form_notification'
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  description TEXT, -- What this template is for
  variables JSONB, -- Available variables like {{name}}, {{email}}, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resources table
CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT, -- For longer content/articles
  url TEXT, -- For external resources
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ambassador applications table
CREATE TABLE ambassador_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  ministry TEXT NOT NULL,
  involvement TEXT NOT NULL,
  motivation TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contact submissions table
CREATE TABLE contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'general' CHECK (type IN ('general', 'parent', 'resource_suggestion')),
  status TEXT DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'responded')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Free Bible requests table
CREATE TABLE free_bible_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  notes TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'fulfilled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bible inventory table
CREATE TABLE bible_inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  total_count INTEGER NOT NULL DEFAULT 0,
  available_count INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by TEXT NOT NULL
);

-- Insert initial inventory record
INSERT INTO bible_inventory (total_count, available_count, updated_by)
VALUES (0, 0, 'system');

-- Ministry submissions table (for public ministry submission form)
CREATE TABLE ministry_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ministry_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('ministry', 'church')),
  description TEXT NOT NULL,
  meeting_time TEXT NOT NULL,
  meeting_location TEXT NOT NULL,
  website TEXT,
  instagram TEXT,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  campus_groups TEXT[],
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Parent referrals table
CREATE TABLE parent_referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_name TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  message TEXT,
  email_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_ministries_approved ON ministries(approved);
CREATE INDEX idx_ministries_type ON ministries(type);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_events_ministry_id ON events(ministry_id);
CREATE INDEX idx_ambassador_applications_status ON ambassador_applications(status);
CREATE INDEX idx_contact_submissions_status ON contact_submissions(status);
CREATE INDEX idx_free_bible_requests_status ON free_bible_requests(status);
CREATE INDEX idx_ministry_submissions_status ON ministry_submissions(status);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_ministries_updated_at
  BEFORE UPDATE ON ministries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_resources_updated_at
  BEFORE UPDATE ON resources
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ambassador_applications_updated_at
  BEFORE UPDATE ON ambassador_applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambassador_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE free_bible_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministry_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_referrals ENABLE ROW LEVEL SECURITY;

-- Public read access for approved ministries
CREATE POLICY "Public can view approved ministries"
  ON ministries FOR SELECT
  USING (approved = true);

-- Public read access for events
CREATE POLICY "Public can view events"
  ON events FOR SELECT
  TO anon, authenticated
  USING (true);

-- Public read access for resources
CREATE POLICY "Public can view resources"
  ON resources FOR SELECT
  TO anon, authenticated
  USING (true);

-- Public insert for ambassador applications
CREATE POLICY "Anyone can submit ambassador applications"
  ON ambassador_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public insert for contact submissions
CREATE POLICY "Anyone can submit contact forms"
  ON contact_submissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public insert for Bible requests
CREATE POLICY "Anyone can request a Bible"
  ON free_bible_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public insert for ministry submissions
CREATE POLICY "Anyone can submit a ministry"
  ON ministry_submissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public insert for parent referrals
CREATE POLICY "Anyone can submit parent referrals"
  ON parent_referrals FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public read access for Bible inventory
CREATE POLICY "Public can view Bible inventory"
  ON bible_inventory FOR SELECT
  TO anon, authenticated
  USING (true);

-- Note: Admin policies will need to be added based on your authentication setup
-- For now, these policies allow authenticated users (admins) full access:

CREATE POLICY "Authenticated users can do anything with ministries"
  ON ministries FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can do anything with events"
  ON events FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can do anything with resources"
  ON resources FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage applications"
  ON ambassador_applications FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage contact submissions"
  ON contact_submissions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage Bible requests"
  ON free_bible_requests FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage Bible inventory"
  ON bible_inventory FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage ministry submissions"
  ON ministry_submissions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage parent referrals"
  ON parent_referrals FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
