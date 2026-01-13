import React, { useState, useEffect } from 'react';
import { Mail, Plus, Edit2, Save, X, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  description?: string;
  variables?: Record<string, string>;
}

const DEFAULT_TEMPLATES = [
  {
    name: 'bible_request_confirmation',
    subject: 'Your Free Bible Request - P4C',
    description: 'Sent to users who request a free Bible',
    body: `Hi {{name}},

Thank you for requesting a free Bible through Purdue for Christ! We're excited to get God's Word into your hands.

Someone from our team will reach out to you at {{email}} within the next few days to coordinate a time to meet on campus and hand you a Bible.

In the meantime, if you have any questions, feel free to reply to this email or contact us at purdueforchrist@gmail.com.

Looking forward to connecting with you!

Blessings,
The P4C Team`,
    variables: { name: 'Requester Name', email: 'Requester Email' }
  },
  {
    name: 'contact_form_notification',
    subject: 'New Contact Form Submission - P4C Admin',
    description: 'Sent to admins when someone submits the contact form',
    body: `New contact form submission from {{name}} ({{email}}):

Subject: {{subject}}

Message:
{{message}}

Reply to this person at: {{email}}`,
    variables: { name: 'Sender Name', email: 'Sender Email', subject: 'Subject', message: 'Message Content' }
  },
  {
    name: 'ministry_submission_notification',
    subject: 'New Ministry Submission - P4C Admin',
    description: 'Sent to admins when someone submits a ministry',
    body: `New ministry submission:

Ministry Name: {{ministry_name}}
Type: {{type}}
Contact: {{contact_name}} ({{contact_email}})

Description:
{{description}}

Review this submission in the admin dashboard.`,
    variables: { ministry_name: 'Ministry Name', type: 'Type', contact_name: 'Contact Person', contact_email: 'Contact Email', description: 'Description' }
  },
  {
    name: 'ambassador_application_notification',
    subject: 'New Ambassador Application - P4C Admin',
    description: 'Sent to admins when someone applies to be an ambassador',
    body: `New ambassador application:

Name: {{name}}
Email: {{email}}
Ministry: {{ministry}}

Why they want to be an ambassador:
{{motivation}}

Review this application in the admin dashboard.`,
    variables: { name: 'Applicant Name', email: 'Applicant Email', ministry: 'Ministry Name', motivation: 'Motivation text' }
  },
  {
    name: 'event_submission_notification',
    subject: 'New Event Submission - P4C Admin',
    description: 'Sent to admins when someone submits an event',
    body: `New event submission:

Event: {{event_name}}
Ministry: {{ministry}}
Date: {{date}} at {{time}}
Location: {{location}}

Description:
{{description}}

Review this event in the admin dashboard.`,
    variables: { event_name: 'Event Name', ministry: 'Ministry', date: 'Date', time: 'Time', location: 'Location', description: 'Description' }
  },
  {
    name: 'parent_referral_student',
    subject: 'Your Parent Wants You to Explore Christian Community at Purdue!',
    description: 'Sent to students when their parent submits a referral',
    body: `Hi {{student_name}},

Your parent, {{parent_name}}, wanted to make sure you knew about the Christian community available at Purdue!

At Purdue for Christ (P4C), we help connect students like you with Christian ministries and churches on and around campus. Whether you're looking for worship, Bible study, service opportunities, or just a community to belong to, there's a place for you here.

Check out our website to explore ministries that fit your interests:
https://purdueforchrist.com/ministries

Or take our quick interest form to get personalized recommendations:
https://purdueforchrist.com/interest-form

We'd also love to meet you! If you have any questions or just want to chat, feel free to reply to this email or reach out to us at purdueforchrist@gmail.com.

Looking forward to connecting with you!

Blessings,
The P4C Team

P.S. We're students too, and we genuinely care about helping you find community at Purdue. No pressure – just here to help!`,
    variables: { student_name: 'Student Name', parent_name: 'Parent Name' }
  },
  {
    name: 'ambassador_accepted',
    subject: 'Welcome to the P4C Ambassador Team!',
    description: 'Email sent when ambassador application is accepted',
    body: `<h2>Congratulations, {{name}}!</h2><p>We're excited to let you know that your application to become a P4C Ambassador has been <strong>accepted</strong>!</p><p><strong>Your Ministry:</strong> {{ministry}}</p><p>As an ambassador, you'll help represent {{ministry}} and connect students with opportunities to grow in faith on campus.</p><p><strong>Next Steps:</strong></p><ol><li>We'll be in touch soon with more details about your role</li><li>Join our ambassador community group</li><li>Start spreading the word about {{ministry}}!</li></ol><p>Thank you for your heart to serve and share the gospel!</p><p>Blessings,<br/>The P4C Team</p>`,
    variables: { name: 'Applicant Name', email: 'Applicant Email', ministry: 'Ministry Name' }
  },
  {
    name: 'ministry_ambassador_interest',
    subject: 'Thanks for Your Interest in Being a P4C Ambassador!',
    description: 'Email sent when someone submits a ministry and checks ambassador interest',
    body: `<h2>Hi {{name}}!</h2><p>Thank you for submitting <strong>{{ministry}}</strong> to our ministry directory and for your interest in becoming a P4C Ambassador!</p><p>We've received your application and our team will review it soon. Being an ambassador is a great way to help connect students with opportunities to grow in their faith at Purdue.</p><p><strong>What happens next?</strong></p><ul><li>Our team will review your ministry submission</li><li>We'll review your ambassador application</li><li>You'll hear from us via email with next steps</li></ul><p>In the meantime, feel free to explore our <a href="https://purdueforchrist.org/ministries">ministry directory</a> and <a href="https://purdueforchrist.org/events">upcoming events</a>.</p><p>Grace and peace,<br/>The P4C Team</p>`,
    variables: { name: 'Submitter Name', email: 'Submitter Email', ministry: 'Ministry Name' }
  },
  {
    name: 'admin_invitation',
    subject: 'You\'ve been invited to join Purdue for Christ Admin',
    description: 'Email sent when a master admin creates an invitation for a new admin user',
    body: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="margin: 0; color: #000; font-size: 28px; font-weight: bold;">Purdue for Christ</h1>
    <p style="margin: 10px 0 0 0; color: #000; font-size: 16px;">Admin Invitation</p>
  </div>

  <div style="background: #ffffff; padding: 40px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 8px 8px;">
    <h2 style="margin: 0 0 20px 0; color: #333; font-size: 24px;">You've been invited!</h2>

    <p style="margin: 0 0 20px 0; font-size: 16px;">
      You've been invited to join the Purdue for Christ admin team as a <strong>{{role}}</strong>.
    </p>

    <p style="margin: 0 0 30px 0; font-size: 16px;">
      Click the button below to accept your invitation and create your account:
    </p>

    <div style="text-align: center; margin: 30px 0;">
      <a href="{{invitation_url}}" style="display: inline-block; background: linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%); color: #000; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-weight: bold; font-size: 16px;">
        Accept Invitation
      </a>
    </div>

    <p style="margin: 30px 0 0 0; font-size: 14px; color: #666; border-top: 1px solid #e5e5e5; padding-top: 20px;">
      Or copy and paste this link into your browser:<br>
      <a href="{{invitation_url}}" style="color: #D4AF37; word-break: break-all;">{{invitation_url}}</a>
    </p>

    <p style="margin: 20px 0 0 0; font-size: 14px; color: #666;">
      This invitation will expire on <strong>{{expires_at}}</strong>.
    </p>

    <p style="margin: 20px 0 0 0; font-size: 12px; color: #999;">
      If you didn't expect this invitation, you can safely ignore this email.
    </p>
  </div>

  <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
    <p>Purdue for Christ Admin System</p>
  </div>
</body>
</html>`,
    variables: {
      role: 'Admin role (Admin or Master Admin)',
      invitation_url: 'Unique invitation link',
      expires_at: 'Expiration date'
    }
  }
];

export function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ subject: '', body: '' });
  const [saving, setSaving] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .order('name');

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const initializeDefaults = async () => {
    try {
      setSaving(true);
      const { error } = await supabase
        .from('email_templates')
        .upsert(DEFAULT_TEMPLATES.map(t => ({
          name: t.name,
          subject: t.subject,
          body: t.body,
          description: t.description,
          variables: t.variables
        })), { onConflict: 'name' });

      if (error) throw error;
      await loadTemplates();
      alert('Default templates initialized!');
    } catch (error) {
      console.error('Error initializing templates:', error);
      alert('Failed to initialize templates');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (template: EmailTemplate) => {
    setEditingId(template.id);
    setEditForm({ subject: template.subject, body: template.body });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ subject: '', body: '' });
  };

  const saveTemplate = async (id: string) => {
    try {
      setSaving(true);
      const { error } = await supabase
        .from('email_templates')
        .update({
          subject: editForm.subject,
          body: editForm.body,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;
      await loadTemplates();
      setEditingId(null);
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">
              Email Templates
            </h1>
            <p className="text-gray-600">
              Customize automated email messages sent to users and admins
            </p>
          </div>
          {templates.length === 0 && !loading && (
            <button
              onClick={initializeDefaults}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-bold rounded-lg hover:bg-gold/90 transition-colors disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Initialize Templates
            </button>
          )}
        </div>

        {/* Guide Section */}
        <div className="mb-8">
          <button
            onClick={() => setShowGuide(!showGuide)}
            className="w-full bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-gold" />
              <div className="text-left">
                <h2 className="text-xl font-bold text-gray-900">How to Write Email Templates</h2>
                <p className="text-sm text-gray-600">Click to view the complete guide</p>
              </div>
            </div>
            {showGuide ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </button>

          {showGuide && (
            <div className="bg-white rounded-xl shadow-sm p-8 mt-4 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">📧 Template Variables</h3>
                <p className="text-gray-700 mb-3">
                  Variables allow you to insert dynamic content into your emails. Use the double curly brace syntax:
                </p>
                <code className="block bg-gray-100 px-4 py-2 rounded font-mono text-sm mb-3">
                  {'Hi {{name}}, welcome to {{ministry_name}}!'}
                </code>
                <p className="text-gray-700">
                  When the email is sent, <code className="bg-gray-100 px-2 py-1 rounded text-sm">{'{{name}}'}</code> and{' '}
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm">{'{{ministry_name}}'}</code> will be replaced with actual values.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">📝 Available Variables by Template</h3>
                <p className="text-gray-700 mb-3">
                  Each template has specific variables available (shown below each template name). Only use the variables listed for that template.
                </p>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                  <p className="text-sm text-blue-900">
                    <strong>Tip:</strong> If you use a variable that doesn't exist, it will appear as empty text in the email.
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">🎨 HTML Formatting</h3>
                <p className="text-gray-700 mb-3">
                  You can use HTML tags to format your emails. Common examples:
                </p>
                <div className="space-y-2 mb-3">
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded">
                    <code className="text-sm">{'<strong>Bold text</strong>'}</code>
                    <span className="text-gray-700"><strong>Bold text</strong></span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded">
                    <code className="text-sm">{'<em>Italic text</em>'}</code>
                    <span className="text-gray-700"><em>Italic text</em></span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded">
                    <code className="text-sm">{'<br/>'}</code>
                    <span className="text-gray-700">Line break</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded">
                    <code className="text-sm">{'<a href="https://...">Link</a>'}</code>
                    <span className="text-gray-700"><a href="#" className="text-gold underline">Link</a></span>
                  </div>
                </div>
                <p className="text-gray-700">
                  For simple emails, plain text works great. Use HTML only when you need special formatting.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">✍️ Writing Tips</h3>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span><strong>Keep it personal:</strong> Use variables like {'{{name}}'} to make emails feel personal</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span><strong>Be clear and concise:</strong> Get to the point quickly, especially for notification emails</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span><strong>Include next steps:</strong> Tell recipients what to do next or what to expect</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span><strong>Maintain tone:</strong> Keep emails friendly and welcoming, reflecting P4C's mission</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span><strong>Test your changes:</strong> After editing, trigger a test email to see how it looks</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">🔧 Example Template</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm">
                  <div className="text-gray-400 mb-2">Subject:</div>
                  <div className="mb-4">Welcome to {'{{ministry_name}}'}, {'{{student_name}}'}!</div>

                  <div className="text-gray-400 mb-2">Body:</div>
                  <pre className="whitespace-pre-wrap">
{`Hi {{student_name}},

We're so excited to have you join <strong>{{ministry_name}}</strong>!

Here's what you can expect:
• Weekly meetings on {{meeting_day}} at {{meeting_time}}
• A welcoming community of students
• Opportunities to grow in faith

Feel free to reach out if you have any questions at {{contact_email}}.

Looking forward to seeing you!

Blessings,
The {{ministry_name}} Team`}
                  </pre>
                </div>
              </div>

              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                <h4 className="font-bold text-amber-900 mb-2">⚠️ Important Notes</h4>
                <ul className="space-y-1 text-sm text-amber-900">
                  <li>• Changes take effect immediately - edited templates will be used for all new emails</li>
                  <li>• Test your templates by triggering the corresponding form submission</li>
                  <li>• Make sure all variables are spelled exactly as shown in the "Available variables" section</li>
                  <li>• Keep backup copies of templates before making major changes</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading templates...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No email templates yet</h3>
            <p className="text-gray-600 mb-6">
              Initialize the default email templates to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {templates.map(template => {
              const isEditing = editingId === template.id;

              return (
                <div key={template.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">
                          {template.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </h3>
                        {template.description && (
                          <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                        )}
                        {template.variables && Object.keys(template.variables).length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs text-gray-500">Available variables:</span>
                            {Object.entries(template.variables).map(([key, desc]) => (
                              <code key={key} className="text-xs bg-gray-100 px-2 py-1 rounded font-mono border border-gray-200" title={desc}>
                                {`{{${key}}}`}
                              </code>
                            ))}
                          </div>
                        )}
                      </div>
                      {!isEditing && (
                        <button
                          onClick={() => startEdit(template)}
                          className="ml-4 p-2 text-gray-600 hover:text-gold transition-colors"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-6 bg-gray-50">
                    {isEditing ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
                          <input
                            type="text"
                            value={editForm.subject}
                            onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-gold"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Body</label>
                          <div className="border border-gray-300 rounded-lg overflow-hidden">
                            <ReactQuill
                              theme="snow"
                              value={editForm.body}
                              onChange={(value) => setEditForm({ ...editForm, body: value })}
                              modules={{
                                toolbar: [
                                  [{ 'header': [1, 2, 3, false] }],
                                  ['bold', 'italic', 'underline'],
                                  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                                  ['link'],
                                  [{ 'color': [] }, { 'background': [] }],
                                  [{ 'align': [] }],
                                  ['clean']
                                ]
                              }}
                              style={{ minHeight: '300px' }}
                            />
                          </div>
                          <p className="mt-2 text-xs text-gray-500">
                            Use <code className="bg-gray-100 px-1 py-0.5 rounded">{'{{'}</code> and <code className="bg-gray-100 px-1 py-0.5 rounded">{'}}'}</code> for variables (e.g., {'{{name}}'})
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => saveTemplate(template.id)}
                            disabled={saving}
                            className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-bold rounded-lg hover:bg-gold/90 transition-colors disabled:opacity-50"
                          >
                            <Save className="w-4 h-4" />
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button
                            onClick={cancelEdit}
                            disabled={saving}
                            className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                          >
                            <X className="w-4 h-4" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">Subject</p>
                          <p className="text-gray-900">{template.subject}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">Body</p>
                          <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono bg-white p-4 rounded border border-gray-200">
                            {template.body}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
