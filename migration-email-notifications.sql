-- Migration: Add new email templates for notification system
-- Run this in your Supabase SQL Editor to update your existing database

-- Insert new email templates (these will skip if they already exist)
INSERT INTO email_templates (name, subject, body, description, variables)
VALUES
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
