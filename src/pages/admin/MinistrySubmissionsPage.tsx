import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface MinistrySubmission {
  id: string;
  ministry_name: string;
  type: 'ministry' | 'church';
  description: string;
  meeting_time: string;
  meeting_location: string;
  website?: string;
  instagram?: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  campus_groups?: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export function MinistrySubmissionsPage() {
  const [submissions, setSubmissions] = useState<MinistrySubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<MinistrySubmission | null>(null);
  const [filters, setFilters] = useState('');
  const [processing, setProcessing] = useState(false);
  const [existingCategories, setExistingCategories] = useState<string[]>([]);

  useEffect(() => {
    loadSubmissions();
    loadExistingCategories();
  }, []);

  const loadSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('ministry_submissions')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (error) {
      console.error('Error loading submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadExistingCategories = async () => {
    const { data } = await supabase.from('ministries').select('filters');
    if (data) {
      const allFilters = data.flatMap(m => m.filters || []);
      const uniqueFilters = Array.from(new Set(allFilters)).sort();
      setExistingCategories(uniqueFilters);
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm('Are you sure you want to reject this submission?')) return;

    try {
      const { error } = await supabase
        .from('ministry_submissions')
        .update({ status: 'rejected' })
        .eq('id', id);

      if (error) throw error;
      setSubmissions(submissions.filter(s => s.id !== id));
    } catch (error) {
      console.error('Error rejecting submission:', error);
      alert('Failed to reject submission');
    }
  };

  const handleApproveClick = (submission: MinistrySubmission) => {
    setSelectedSubmission(submission);
    setFilters('');
  };

  const addFilter = (category: string) => {
    const currentFilters = filters.split(',').map(f => f.trim()).filter(f => f);
    if (!currentFilters.includes(category)) {
      const newFilters = [...currentFilters, category];
      setFilters(newFilters.join(', '));
    }
  };

  const confirmApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;
    
    if (!filters.trim()) {
      alert('Please add at least one category/filter before approving.');
      return;
    }

    setProcessing(true);
    try {
      // 1. Create the ministry
      const filterArray = filters.split(',').map(f => f.trim()).filter(f => f);
      
      const { error: createError } = await supabase
        .from('ministries')
        .insert([{
          name: selectedSubmission.ministry_name,
          type: selectedSubmission.type,
          description: selectedSubmission.description,
          meeting_time: selectedSubmission.meeting_time,
          meeting_location: selectedSubmission.meeting_location,
          website: selectedSubmission.website,
          instagram: selectedSubmission.instagram,
          contact_email: selectedSubmission.contact_email,
          contact_phone: selectedSubmission.contact_phone,
          contact_person: selectedSubmission.contact_name,
          campus_groups: selectedSubmission.campus_groups,
          filters: filterArray,
          approved: true
        }]);

      if (createError) throw createError;

      // 2. Update submission status
      const { error: updateError } = await supabase
        .from('ministry_submissions')
        .update({ status: 'approved' })
        .eq('id', selectedSubmission.id);

      if (updateError) throw updateError;

      // Success
      alert('Ministry approved and created successfully!');
      setSubmissions(submissions.filter(s => s.id !== selectedSubmission.id));
      setSelectedSubmission(null);
    } catch (error: any) {
      console.error('Error approving submission:', error);
      alert(`Failed to approve: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Ministry Submissions</h1>
          <p className="text-gray-600 mt-2">Review and approve new ministry submissions</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading submissions...</p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <p className="text-gray-600">No pending submissions.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {submissions.map((submission) => (
              <div key={submission.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-xl text-gray-900">{submission.ministry_name}</h3>
                      <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded uppercase mt-1">
                        {submission.type}
                      </span>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      Submitted {new Date(submission.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs font-bold text-gray-500 uppercase block">Description</span>
                        <p className="text-gray-700">{submission.description}</p>
                      </div>
                      <div>
                        <span className="text-xs font-bold text-gray-500 uppercase block">Meeting Info</span>
                        <p className="text-gray-700">{submission.meeting_time} at {submission.meeting_location}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs font-bold text-gray-500 uppercase block">Contact</span>
                        <p className="text-gray-700">{submission.contact_name}</p>
                        <p className="text-gray-700">{submission.contact_email}</p>
                        {submission.contact_phone && <p className="text-gray-700">{submission.contact_phone}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-gray-100">
                    <button onClick={() => handleApproveClick(submission)} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Approve</button>
                    <button onClick={() => handleReject(submission.id)} className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"><X className="w-4 h-4" /> Reject</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedSubmission && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h3 className="font-bold text-xl text-gray-900 mb-4">Approve Ministry</h3>
              <p className="text-gray-600 mb-4">Please assign categories/filters for <strong>{selectedSubmission.ministry_name}</strong> before approving.</p>
              <form onSubmit={confirmApprove}>
                <div className="mb-6">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Categories (Required)</label>
                  <input type="text" value={filters} onChange={(e) => setFilters(e.target.value)} className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none" placeholder="e.g. Bible Study, Worship, Service" required />
                  <p className="text-xs text-gray-500 mt-1">Comma-separated values</p>
                  
                  {existingCategories.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-bold text-gray-500 mb-2">Quick Add:</p>
                      <div className="flex flex-wrap gap-2">
                        {existingCategories.map(cat => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => addFilter(cat)}
                            className="px-2 py-1 bg-gray-100 hover:bg-gold/20 text-xs rounded-full transition-colors border border-gray-200"
                          >
                            + {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-3"><button type="button" onClick={() => setSelectedSubmission(null)} className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors">Cancel</button><button type="submit" disabled={processing} className="flex-1 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors">{processing ? 'Approving...' : 'Confirm Approval'}</button></div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}