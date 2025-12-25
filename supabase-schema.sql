-- P4C Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Admin users table (to store admin roles and metadata)
CREATE TABLE admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('master_admin', 'admin')) DEFAULT 'admin',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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
  contact_phone TEXT,
  contact_person TEXT,
  campus_groups TEXT[], -- Array of campus groups
  filters TEXT[],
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
  image_url TEXT,
  recurrence TEXT CHECK (recurrence IN ('none', 'weekly', 'biweekly', 'monthly')) DEFAULT 'none',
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

-- Resource Tabs table (for managing pages in the Resources section)
CREATE TABLE resource_tabs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE, -- e.g., 'gospel', 'library'
  title TEXT NOT NULL,
  short_name TEXT NOT NULL, -- For mobile view
  icon_name TEXT NOT NULL, -- e.g., 'Book', 'Heart'
  content TEXT, -- For custom pages
  is_system BOOLEAN DEFAULT FALSE, -- If true, uses the hardcoded layout
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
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

-- Notification recipients table
CREATE TABLE notification_recipients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  form_type TEXT NOT NULL, -- e.g., 'parent_referral', 'contact_submission'
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_admin_users_role ON admin_users(role);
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
CREATE TRIGGER update_admin_users_updated_at
  BEFORE UPDATE ON admin_users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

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
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambassador_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE free_bible_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministry_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_tabs ENABLE ROW LEVEL SECURITY;

-- Admin users policies
CREATE POLICY "Authenticated users can view admin_users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only master_admins can insert admin_users"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'master_admin'
    )
  );

CREATE POLICY "Only master_admins can update admin_users"
  ON admin_users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'master_admin'
    )
  );

CREATE POLICY "Only master_admins can delete admin_users"
  ON admin_users FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'master_admin'
    )
  );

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

CREATE POLICY "Public can view resource tabs"
  ON resource_tabs FOR SELECT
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

-- Public read access for notification recipients (needed for client-side form logic)
CREATE POLICY "Public can view notification recipients"
  ON notification_recipients FOR SELECT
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

CREATE POLICY "Authenticated users can manage resource tabs"
  ON resource_tabs FOR ALL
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

CREATE POLICY "Authenticated users can manage notification recipients"
  ON notification_recipients FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert default email template for parent referral notifications
INSERT INTO email_templates (name, subject, body, description, variables)
VALUES (
  'parent_referral_notification',
  'New Parent Referral Submission',
  '<h2>New Parent Referral</h2><p>A new parent referral has been submitted.</p><ul><li><strong>Parent:</strong> {{parent_name}}</li><li><strong>Student:</strong> {{student_name}}</li><li><strong>Message:</strong> {{message}}</li></ul><p><a href="https://purdueforchrist.org/admin/parents">View in Dashboard</a></p>',
  'Notification sent to admins when a parent submits a referral',
  '{"parent_name": "Name of parent", "student_name": "Name of student", "message": "Optional message"}'
) ON CONFLICT (name) DO NOTHING;

-- Insert other notification templates
INSERT INTO email_templates (name, subject, body, description, variables)
VALUES
(
  'contact_submission_notification',
  'New Contact Form Submission',
  '<h2>New Contact Message</h2><p><strong>Name:</strong> {{name}}</p><p><strong>Email:</strong> {{email}}</p><p><strong>Subject:</strong> {{subject}}</p><p><strong>Message:</strong><br/>{{message}}</p><p><a href="https://purdueforchrist.org/admin/contact">View in Dashboard</a></p>',
  'Notification for contact form submissions',
  '{"name": "Sender Name", "email": "Sender Email", "subject": "Subject", "message": "Message Content"}'
),
(
  'ministry_submission_notification',
  'New Ministry Submission',
  '<h2>New Ministry Submission</h2><p><strong>Ministry:</strong> {{ministry_name}}</p><p><strong>Contact:</strong> {{contact_name}} ({{contact_email}})</p><p><strong>Description:</strong><br/>{{description}}</p><p><a href="https://purdueforchrist.org/admin/ministry-submissions">Review Submission</a></p>',
  'Notification for new ministry submissions',
  '{"ministry_name": "Ministry Name", "contact_name": "Contact Person", "contact_email": "Contact Email", "description": "Description"}'
),
(
  'ambassador_application_notification',
  'New Ambassador Application',
  '<h2>New Ambassador Application</h2><p><strong>Name:</strong> {{name}}</p><p><strong>Ministry:</strong> {{ministry}}</p><p><strong>Motivation:</strong><br/>{{motivation}}</p><p><a href="https://purdueforchrist.org/admin/ambassadors">Review Application</a></p>',
  'Notification for ambassador applications',
  '{"name": "Applicant Name", "ministry": "Ministry Name", "motivation": "Motivation text"}'
),
(
  'parent_referral_student',
  'Your Parent Connected You with Purdue for Christ!',
  '<h2>Hi {{student_name}}!</h2><p>Your parent, {{parent_name}}, wanted to connect you with Purdue for Christ - a community of students seeking to know and follow Jesus.</p><p>{{#if parent_message}}<strong>Message from your parent:</strong><br/>{{parent_message}}{{/if}}</p><p>We''d love to connect with you! Here''s how to get involved:</p><ul><li>Check out our <a href="https://purdueforchrist.org/events">upcoming events</a></li><li>Explore <a href="https://purdueforchrist.org/ministries">campus ministries</a></li><li>Get a <a href="https://purdueforchrist.org/free-bible">free Bible</a></li></ul><p>Questions? Feel free to <a href="https://purdueforchrist.org/contact">reach out</a>!</p><p>Grace and peace,<br/>The P4C Team</p>',
  'Email sent to student when parent submits referral',
  '{"student_name": "Student Name", "parent_name": "Parent Name", "parent_message": "Optional message from parent", "student_email": "Student Email"}'
),
(
  'ambassador_accepted',
  'Welcome to the P4C Ambassador Team!',
  '<h2>Congratulations, {{name}}!</h2><p>We''re excited to let you know that your application to become a P4C Ambassador has been <strong>accepted</strong>!</p><p><strong>Your Ministry:</strong> {{ministry}}</p><p>As an ambassador, you''ll help represent {{ministry}} and connect students with opportunities to grow in faith on campus.</p><p><strong>Next Steps:</strong></p><ol><li>We''ll be in touch soon with more details about your role</li><li>Join our ambassador community group</li><li>Start spreading the word about {{ministry}}!</li></ol><p>Thank you for your heart to serve and share the gospel!</p><p>Blessings,<br/>The P4C Team</p>',
  'Email sent when ambassador application is accepted',
  '{"name": "Applicant Name", "email": "Applicant Email", "ministry": "Ministry Name"}'
),
(
  'ministry_ambassador_interest',
  'Thanks for Your Interest in Being a P4C Ambassador!',
  '<h2>Hi {{name}}!</h2><p>Thank you for submitting <strong>{{ministry}}</strong> to our ministry directory and for your interest in becoming a P4C Ambassador!</p><p>We''ve received your application and our team will review it soon. Being an ambassador is a great way to help connect students with opportunities to grow in their faith at Purdue.</p><p><strong>What happens next?</strong></p><ul><li>Our team will review your ministry submission</li><li>We''ll review your ambassador application</li><li>You''ll hear from us via email with next steps</li></ul><p>In the meantime, feel free to explore our <a href="https://purdueforchrist.org/ministries">ministry directory</a> and <a href="https://purdueforchrist.org/events">upcoming events</a>.</p><p>Grace and peace,<br/>The P4C Team</p>',
  'Email sent when someone submits a ministry and checks ambassador interest',
  '{"name": "Submitter Name", "email": "Submitter Email", "ministry": "Ministry Name"}'
),
(
  'free_bible_request_notification',
  'New Free Bible Request',
  '<h2>New Free Bible Request</h2><p><strong>Name:</strong> {{name}}</p><p><strong>Email:</strong> {{email}}</p><p><strong>Phone:</strong> {{phone}}</p><p>{{#if notes}}<strong>Notes:</strong><br/>{{notes}}{{/if}}</p><p><a href="https://purdueforchrist.org/admin/bibles">View in Dashboard</a></p>',
  'Notification for free Bible requests',
  '{"name": "Requester Name", "email": "Requester Email", "phone": "Phone Number", "notes": "Optional notes"}'
)
ON CONFLICT (name) DO NOTHING;

-- Insert default resource tabs
INSERT INTO resource_tabs (slug, title, short_name, icon_name, is_system, order_index) VALUES
('gospel', 'The Gospel', 'Gospel', 'Heart', true, 0),
('how-to-read', 'How to Read the Bible', 'Reading', 'Book', true, 1),
('library', 'Resource Library', 'Library', 'Library', true, 2),
('accountability', 'Accountability Groups', 'Accountability', 'Users', true, 3),
('bible-study', 'Bible Study Guide', 'Bible Study', 'BookOpen', true, 4),
('evangelism', 'Sharing the Gospel', 'Evangelism', 'MessageCircle', true, 5),
('parents', 'For Parents', 'Parents', 'Home', true, 6)
ON CONFLICT (slug) DO NOTHING;
