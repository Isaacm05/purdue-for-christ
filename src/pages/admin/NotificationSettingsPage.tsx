import React, { useEffect, useState } from 'react';
import { Bell, Plus, Trash2, Mail, FileText, ArrowRight } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';
import { Link } from 'react-router-dom';

interface Recipient {
  id: string;
  form_type: string;
  email: string;
}

const FORM_TYPES = [
  { id: 'parent_referral', label: 'Parent Referrals' },
  { id: 'contact_submission', label: 'Contact Form' },
  { id: 'ministry_submission', label: 'Ministry Submissions' },
  { id: 'ambassador_application', label: 'Ambassador Applications' },
  { id: 'free_bible_request', label: 'Free Bible Requests' },
];

export function NotificationSettingsPage() {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [selectedType, setSelectedType] = useState(FORM_TYPES[0].id);

  useEffect(() => {
    loadRecipients();
  }, []);

  const loadRecipients = async () => {
    try {
      const { data, error } = await supabase
        .from('notification_recipients')
        .select('*')
        .order('created_at');

      if (error) throw error;
      setRecipients(data || []);
    } catch (error) {
      console.error('Error loading recipients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail) return;

    try {
      const { data, error } = await supabase
        .from('notification_recipients')
        .insert([{ form_type: selectedType, email: newEmail }])
        .select()
        .single();

      if (error) throw error;
      setRecipients([...recipients, data]);
      setNewEmail('');
    } catch (error: any) {
      console.error('Error adding recipient:', error);
      alert('Failed to add recipient');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this email from notifications?')) return;

    try {
      const { error } = await supabase
        .from('notification_recipients')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setRecipients(recipients.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error deleting recipient:', error);
      alert('Failed to delete recipient');
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Notification Settings</h1>
          <p className="text-gray-600 mt-2">Manage who receives email notifications for form submissions</p>
        </div>

        {/* Email Templates Link */}
        <Link
          to="/admin/email-templates"
          className="block bg-gradient-to-r from-gold/10 to-yellow-50 border-2 border-gold/30 rounded-xl p-6 hover:border-gold/50 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gold/20 rounded-lg">
                <FileText className="w-6 h-6 text-gold" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Customize Email Templates</h3>
                <p className="text-sm text-gray-600">
                  Edit the email messages sent to users and admins for each form type
                </p>
              </div>
            </div>
            <ArrowRight className="w-6 h-6 text-gold group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Add New Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm h-fit">
            <h2 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-gold" />
              Add Recipient
            </h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Form Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-gold"
                >
                  {FORM_TYPES.map(type => (
                    <option key={type.id} value={type.id}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-gold"
                  placeholder="admin@example.com"
                  required
                />
              </div>
              <button type="submit" className="w-full py-2 bg-gold text-black font-bold rounded-lg hover:bg-gold/90 transition-colors">
                Add Recipient
              </button>
            </form>
          </div>

          {/* List */}
          <div className="space-y-6">
            {FORM_TYPES.map(type => {
              const typeRecipients = recipients.filter(r => r.form_type === type.id);
              return (
                <div key={type.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
                    <h3 className="font-bold text-gray-900">{type.label}</h3>
                  </div>
                  <div className="divide-y divide-gray-200">
                    {typeRecipients.length === 0 ? (
                      <div className="p-4 text-sm text-gray-500 italic">No recipients configured</div>
                    ) : (
                      typeRecipients.map(recipient => (
                        <div key={recipient.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                          <div className="flex items-center gap-3">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-700">{recipient.email}</span>
                          </div>
                          <button
                            onClick={() => handleDelete(recipient.id)}
                            className="text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}