import React, { useState, useEffect } from 'react';
import { Mail, Plus, Edit2, Save, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  description?: string;
  variables?: string[];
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
    variables: ['name', 'email']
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
    variables: ['name', 'email', 'subject', 'message']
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
    variables: ['ministry_name', 'type', 'contact_name', 'contact_email', 'description']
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
    variables: ['name', 'email', 'ministry', 'motivation']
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
    variables: ['event_name', 'ministry', 'date', 'time', 'location', 'description']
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
    variables: ['student_name', 'parent_name']
  }
];

export function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ subject: '', body: '' });
  const [saving, setSaving] = useState(false);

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
                        {template.variables && template.variables.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs text-gray-500">Available variables:</span>
                            {template.variables.map(v => (
                              <code key={v} className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                                {`{{${v}}}`}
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
                          <textarea
                            value={editForm.body}
                            onChange={(e) => setEditForm({ ...editForm, body: e.target.value })}
                            rows={12}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-gold font-mono text-sm"
                          />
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
