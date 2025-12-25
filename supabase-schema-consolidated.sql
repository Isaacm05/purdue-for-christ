-- P4C Database Schema for Supabase - CONSOLIDATED
-- This is the complete, unified schema for the P4C website

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================
-- TABLES
-- ==============================================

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
  campus_groups TEXT[],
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

-- Resources table
CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  url TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resource Tabs table (for managing pages in the Resources section)
CREATE TABLE resource_tabs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_name TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  content TEXT,
  is_system BOOLEAN DEFAULT FALSE,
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

-- Email templates table
CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  description TEXT,
  variables JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notification recipients table
CREATE TABLE notification_recipients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  form_type TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================================
-- INDEXES
-- ==============================================

CREATE INDEX idx_admin_users_role ON admin_users(role);
CREATE INDEX idx_ministries_approved ON ministries(approved);
CREATE INDEX idx_ministries_type ON ministries(type);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_events_ministry_id ON events(ministry_id);
CREATE INDEX idx_ambassador_applications_status ON ambassador_applications(status);
CREATE INDEX idx_contact_submissions_status ON contact_submissions(status);
CREATE INDEX idx_free_bible_requests_status ON free_bible_requests(status);
CREATE INDEX idx_ministry_submissions_status ON ministry_submissions(status);

-- ==============================================
-- TRIGGERS
-- ==============================================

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

-- ==============================================
-- ROW LEVEL SECURITY (RLS)
-- ==============================================

-- Enable RLS on all tables
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_tabs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambassador_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE free_bible_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministry_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_recipients ENABLE ROW LEVEL SECURITY;

-- ==============================================
-- RLS POLICIES
-- ==============================================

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

-- Ministries policies
CREATE POLICY "Public can view approved ministries"
  ON ministries FOR SELECT
  USING (approved = true);

CREATE POLICY "Authenticated users can do anything with ministries"
  ON ministries FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Events policies
CREATE POLICY "Public can view events"
  ON events FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can do anything with events"
  ON events FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Resources policies
CREATE POLICY "Public can view resources"
  ON resources FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can do anything with resources"
  ON resources FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Resource Tabs policies
CREATE POLICY "Public can view resource tabs"
  ON resource_tabs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage resource tabs"
  ON resource_tabs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Ambassador applications policies
CREATE POLICY "Anyone can submit ambassador applications"
  ON ambassador_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage applications"
  ON ambassador_applications FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Contact submissions policies
CREATE POLICY "Anyone can submit contact forms"
  ON contact_submissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage contact submissions"
  ON contact_submissions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Free Bible requests policies
CREATE POLICY "Anyone can request a Bible"
  ON free_bible_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage Bible requests"
  ON free_bible_requests FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Bible inventory policies
CREATE POLICY "Public can view Bible inventory"
  ON bible_inventory FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage Bible inventory"
  ON bible_inventory FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Ministry submissions policies
CREATE POLICY "Anyone can submit a ministry"
  ON ministry_submissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage ministry submissions"
  ON ministry_submissions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Parent referrals policies
CREATE POLICY "Anyone can submit parent referrals"
  ON parent_referrals FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage parent referrals"
  ON parent_referrals FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Email templates policies
CREATE POLICY "Public can view email templates"
  ON email_templates FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage email templates"
  ON email_templates FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Notification recipients policies
CREATE POLICY "Public can view notification recipients"
  ON notification_recipients FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage notification recipients"
  ON notification_recipients FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ==============================================
-- INITIAL DATA
-- ==============================================

-- Insert initial Bible inventory record
INSERT INTO bible_inventory (total_count, available_count, updated_by)
VALUES (0, 0, 'system')
ON CONFLICT DO NOTHING;

-- Insert email templates
INSERT INTO email_templates (name, subject, body, description, variables)
VALUES
(
  'parent_referral_notification',
  'New Parent Referral Submission',
  '<h2>New Parent Referral</h2><p>A new parent referral has been submitted.</p><ul><li><strong>Parent:</strong> {{parent_name}}</li><li><strong>Student:</strong> {{student_name}}</li><li><strong>Message:</strong> {{message}}</li></ul><p><a href="https://purdueforchrist.org/admin/parents">View in Dashboard</a></p>',
  'Notification sent to admins when a parent submits a referral',
  '{"parent_name": "Name of parent", "student_name": "Name of student", "message": "Optional message"}'
),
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
ON CONFLICT (name) DO UPDATE SET
  subject = EXCLUDED.subject,
  body = EXCLUDED.body,
  description = EXCLUDED.description,
  variables = EXCLUDED.variables;

-- Insert default resource tabs
INSERT INTO resource_tabs (slug, title, short_name, icon_name, is_system, order_index, content) VALUES
(
  'gospel',
  'The Gospel',
  'Gospel',
  'Heart',
  false,
  0,
  '# The Gospel

_"For it is by grace you have been saved, through faith—and this is not from yourselves, it is the gift of God—not by works, so that no one can boast."_
**— Ephesians 2:8-9**

---

### G - God Created Us To Be In Relationship With Him

There has always been one God eternally existing in three persons: the Father, the Son, and the Holy Spirit. Even before all creation, He was in relationship with Himself. Then, He created all things, including humans, and all throughout history God has provided a way for people to be with him. That is our purpose, to be with God and to love him and serve Him well by totally giving ourselves to Him, to glorify Him, to honor Him, to praise Him. More than knowing about God, we can know Him.

### O - Our Sins Separate Us From God And The Price of Sin Is Death

Despite being with God, with a clear purpose, humans either reject God, our purpose, or how God says we can best fulfill it. We want to be God and define good and evil on our own terms. Because God knows the best way to be with him, on our own, we inevitably put an uncrossable distance between ourselves and our perfect holy God. This rejection is known as sin. This rebellion introduces death and destruction into God''s good world. This death is physical, but it is also spiritual because the separation we experience now would remain eternal unless someone would intervene to bridge the gap between us and God.

### S - Sins Cannot Be Removed By Good Deeds

How do we bridge this gap? Many people think it is by being a good person and to claw our way back to God. However, our good deeds are like dirty rags compared to God''s perfect holiness (Isa 64:6). The human heart is desperately wicked (Jer. 17:9-10) and despite Him reaching out to us, we constantly reject Him. We cannot do enough good to balance out the bad we have done. It isn''t merely quantitative it is qualitative (Eph. 2:8-10). When you are convicted of a crime, you are guilty no matter how much good you do. So we don''t bridge the gap at all. Rather, God bridged the gap for us.

### P - Paying The Price For Sin, Jesus Died and Rose Again

To bridge that gap, God came as a human, Jesus who was fully God and fully man. He lived the perfect life we couldn''t (2 Cor. 5:21) yet fully experienced humanity (Heb. 2:17). He gave the devotion we couldn''t and loved us perfectly. He loved us so much that he was willing to pay the death penalty that we earned because of our sin. Yet, he did not stay dead. Rather, he rose from the dead breaking death''s power to separate us from God (1 Cor. 15). Instead, we have access to eternal life with God, fulfilling our purpose to love and glorify Him forever after we die. But how?

### E - Everyone Who Repents and Believes Has Access To Salvation

Jesus calls us to repent and believe (Mark 1:15). We must believe that Jesus is God, that he died for our sins, that he rose from the grave, and that He is the only way to be with God. We do not just believe these as facts (James 2:19), but we place our faith and trust in it as truth which leads to a changed life (John 3:16). Repentance is abandoning our sinful life of rejecting God, asking God to forgive us, and choosing to live for God every day (Eph. 2:1-10). Jesus is our savior, and He is also our Lord. Our commitment and love for him is not distilled into a single moment. Rather, it is a life-long commitment (Rom. 12:1) where Jesus makes us more like Him (Heb. 10:10).

### L - Life With Jesus Starts Now And Lasts Forever

One day, the whole world will be judged and there will be a new heaven and earth where all evil is cast out and we will live in perfect harmony with God forever (Rev. 21-22). However, we do not wait until then to live life with God. In this current world we live for God and with God and all who follow Him, the Church. We are called to spread the good news of who He is and what He has done for humanity (Matt. 28:16-20). We fulfill the two greatest commandments to love God and love others (Matt. 22:36-40) as Jesus transforms us making us more like Him until the day we are united with Him.

---

### Want to respond to the Gospel?

If you want to learn more about following Jesus or have questions about faith, we''d love to connect you with someone who can help.'
),
(
  'how-to-read',
  'How to Read the Bible',
  'Reading',
  'Book',
  false,
  1,
  '# How to Read the Bible

The Bible can feel overwhelming at first. Here''s how to get started.

### Need a Bible?

We''d love to give you one for free!

---

### Where to Start

*   **The Gospel of Mark:** The shortest Gospel, action-packed, focuses on what Jesus did. Great for first-time readers.
*   **The Gospel of John:** Focuses on who Jesus is and why He came. Rich with meaning and symbolism.
*   **Psalms & Proverbs:** Poetry and wisdom literature. Great for daily reading alongside a Gospel.

---

### Tips for Reading

1.  **Start small.** Even 5-10 minutes a day is better than nothing. Consistency beats intensity.
2.  **Pray before you read.** Ask God to help you understand and apply His Word.
3.  **Read in context.** Don''t just pull out single verses. Read whole chapters and books.
4.  **Ask questions.** Who wrote this? To whom? What''s the main point?
5.  **Apply it.** Ask "How does this change how I live today?"

---

### Recommended Reading Plans

*   [Navigators Reading Plans](https://www.navigators.org/resource/bible-reading-plans/)
*   [BibleGateway Plans](https://www.biblegateway.com/reading-plans/)'
),
(
  'library',
  'Resource Library',
  'Library',
  'Library',
  true,
  2,
  NULL
),
(
  'accountability',
  'Accountability Groups',
  'Accountability',
  'Users',
  false,
  3,
  '# Armored: Accountability Group Template

A framework for building authentic accountability with brothers and sisters in Christ.

### Getting Started

First, establish what you want accountability for. Is it for spiritual disciplines (like prayer or Bible reading), sin, or something else? Then, find friends who share that common goal. **Between 3 and 5 are ideal.** 8 or more warrants splitting for effectiveness. We also recommend finding a **mentor** over the group who everyone trusts and who has succeeded in the area where the group wants accountability.

### Initial Meeting

*   Make a group chat
*   Each member introduces themselves and shares why they want to join
*   Share what you hope to get out of it
*   For sin accountability: discuss the roots behind the sin
*   For spiritual disciplines: discuss obstacles in your way
*   Consider having each member write out personal struggles and goals

### Ongoing Structure

Schedule times to meet **at least once every two weeks** to deliberately discuss accountability, and another time to simply grow together as brothers/sisters in Christ and as friends.

#### Daily Reports (in group chat)

Each night, everyone reports the following:

```
Did you meet your accountability goal: Yes or No
What you read in the Bible today: (Chapters or Verses)
Key takeaways:
Prayer Requests:
Overall wellbeing rating (1-10):
  - Mentally/Emotionally:
  - Spiritually:
  - Physically:
Daily High:
Daily Low:
```

### For Sin Accountability Groups

*   **As soon as you sin, confess it to someone.** It does not have to be the same person every time.
*   This way no one person is overwhelmed pastorally.
*   Because of the daily reports, everyone stays on the same page about where you''re at in your accountability journey.

### Remember

*   The chat is always open for prayer requests
*   If tempted or in need of motivation, ask for help
*   Share encouragement and what God is doing
*   **Celebrate successes!**
*   Build relationships outside of confession and accountability'
),
(
  'bible-study',
  'Bible Study Guide',
  'Bible Study',
  'BookOpen',
  false,
  4,
  '# DIVE: Bible Study Template

A comprehensive guide for leading or participating in a Bible study.

### Holistic Logistics

Before you begin, establish the logistics of your Bible study:

*   **Target demographic:** Who is your Bible study for? Why are you doing it? (e.g., "new believers in Tarkington to introduce them to the Gospel")
*   **Scripture:** What part of scripture will you be studying? A book? A topic/theme?
*   **When & Where:** What day, time, and location?
*   **Timeline:** How regularly will you meet? How long will each meeting be?

### The DIVE Method

*   **D - What Does The Passage Say?** Make observations. What is happening? What is being said? Who are the characters? What words are repeated?
*   **I - What Does This Say For Then?** Interpretation. What was the author saying to the original audience at the time?
*   **V - What Does This Say For Forever?** What eternal truths can we learn about God, humanity, and life from this passage?
*   **E - What Does This Say For Now?** Application. How does this passage change or reinforce your perspective and apply to your life?

### Meeting Structure

1.  **Introductions & Prayer:** Welcome people, open in prayer, use a hook question to transition to the passage.
2.  **Read the Passage:** Read aloud together. Provide context (author, setting, book type).
3.  **Discussion (DIVE):** Work through observation, interpretation, eternal truths, and application questions.
4.  **Conclusion:** Pray to close, share announcements, find accountability for application.

### Remember

*   Don''t feel like you have to do this on your own! Consult peers, mentors, commentaries, teachings, and videos.
*   Make sure your study is a safe space for people to share what they''re drawing from the passage.
*   Don''t feel like you have to have all the answers. It''s in God''s hands; you can trust Him!'
),
(
  'evangelism',
  'Sharing the Gospel',
  'Evangelism',
  'MessageCircle',
  false,
  5,
  '# Introduction to Sharing the Gospel

Practical guidance for sharing your faith naturally and effectively.

### Your Story Matters

One of the most powerful ways to share the Gospel is through your personal testimony. Here''s a simple framework:

*   **Before Christ:** What was your life like before you knew Jesus? What were you living for?
*   **How You Met Christ:** How did you come to faith? What happened? Who was involved?
*   **After Christ:** How has your life changed? What difference has Jesus made?

### Conversation Starters

*   "Do you have any spiritual beliefs?" (Open-ended, non-threatening)
*   "I''ve been reading the Bible lately—have you ever read it?"
*   "What do you think happens after we die?"
*   "Can I share something that''s changed my life?"

### Remember

*   **Listen well.** People want to be heard before they''ll hear you.
*   **Be genuine.** Don''t use people as projects. Love them.
*   **Trust the Holy Spirit.** It''s His job to convict and convert—yours is to be faithful.
*   **Don''t be afraid of questions.** "I don''t know, but I''ll find out" is a great answer.'
),
(
  'parents',
  'For Parents',
  'Parents',
  'Home',
  false,
  6,
  '# For Parents

Resources to help your Boilermaker stay connected to faith during their college years.

### Connect Your Student

College is a critical time for faith development. Here''s how you can help your student find Christian community at Purdue:

*   Explore the [Ministries page](/ministries) together before they arrive.
*   Encourage them to attend a welcome week event.
*   Help them find a local church to attend regularly.
*   Pray with them before they leave and throughout the semester.

### How to Pray for Your Student

*   For godly friendships and Christian community.
*   For protection from temptation and wisdom in decisions.
*   For growth in their personal relationship with Jesus.
*   For boldness to share their faith.
*   For academic success and good time management.
*   For physical and mental health.'
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  short_name = EXCLUDED.short_name,
  icon_name = EXCLUDED.icon_name,
  content = EXCLUDED.content,
  is_system = EXCLUDED.is_system,
  order_index = EXCLUDED.order_index;
