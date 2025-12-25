import React, { useEffect, useState } from 'react';
import { Users, Mail, CheckCircle, XCircle, Trash2, Search, MessageSquare } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface ParentReferral {
  id: string;
  parent_name: string;
  student_name: string;
  student_email: string;
  message: string | null;
  email_sent: boolean;
  created_at: string;
}

export function ParentReferralsPage() {
  const [referrals, setReferrals] = useState<ParentReferral[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadReferrals();
  }, []);

  const loadReferrals = async () => {
    try {
      const { data, error } = await supabase
        .from('parent_referrals')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReferrals(data || []);
    } catch (error) {
      console.error('Error loading referrals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this referral?')) return;

    try {
      const { error } = await supabase
        .from('parent_referrals')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setReferrals(referrals.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error deleting referral:', error);
      alert('Failed to delete referral');
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm('⚠️ Are you ABSOLUTELY SURE you want to delete ALL referrals? This cannot be undone!')) {
      return;
    }

    if (!confirm('This will permanently delete ALL referrals from the database.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('parent_referrals')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all rows

      if (error) throw error;
      alert('All referrals deleted successfully!');
      await loadReferrals();
    } catch (error: any) {
      console.error('Error deleting all referrals:', error);
      alert(`Failed to delete all referrals: ${error.message || error.toString()}`);
    }
  };

  const filteredReferrals = referrals.filter(r =>
    r.parent_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.student_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold text-gray-900">Parent Referrals</h1>
            <p className="text-gray-600 mt-2">Manage student referrals submitted by parents</p>
          </div>
          {referrals.length > 0 && (
            <button
              onClick={handleDeleteAll}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
            >
              <Trash2 className="w-5 h-5" />
              Delete All
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-sm font-medium text-gray-600">Total Referrals</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{referrals.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-sm font-medium text-gray-600">Emails Sent</p>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {referrals.filter(r => r.email_sent).length}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by parent, student, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
          />
        </div>

        {/* List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading referrals...</div>
          ) : filteredReferrals.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No referrals found</div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredReferrals.map((referral) => (
                <div key={referral.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg text-gray-900">{referral.student_name}</span>
                        <span className="text-gray-500 text-sm">referred by {referral.parent_name}</span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {referral.student_email}</span>
                        <span className={`flex items-center gap-1 ${referral.email_sent ? 'text-green-600' : 'text-yellow-600'}`}>
                          {referral.email_sent ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          {referral.email_sent ? 'Email Sent' : 'Pending'}
                        </span>
                        <span className="text-gray-400">{new Date(referral.created_at).toLocaleDateString()}</span>
                      </div>

                      {referral.message && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm text-gray-700 flex gap-2">
                          <MessageSquare className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                          <p>{referral.message}</p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleDelete(referral.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Referral"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}