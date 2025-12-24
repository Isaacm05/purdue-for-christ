import React, { useEffect, useState } from 'react';
import { Check, X, Eye, Church, Mail, Phone, ExternalLink, RotateCcw } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface MinistrySubmission {
  id: string;
  name: string;
  type: 'ministry' | 'church';
  description: string;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  meeting_time?: string;
  meeting_location?: string;
  filters?: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export function MinistrySubmissionsPage() {
  const [submissions, setSubmissions] = useState<MinistrySubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedSubmission, setSelectedSubmission] = useState<MinistrySubmission | null>(null);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('ministry_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (error) {
      console.error('Error loading submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: 'pending' | 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('ministry_submissions')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      setSubmissions(submissions.map(sub =>
        sub.id === id ? { ...sub, status } : sub
      ));

      // If approved, add to ministries table
      if (status === 'approved') {
        const submission = submissions.find(s => s.id === id);
        if (submission) {
          await addToMinistries(submission);
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const addToMinistries = async (submission: MinistrySubmission) => {
    try {
      const { error } = await supabase
        .from('ministries')
        .insert({
          name: submission.name,
          type: submission.type,
          description: submission.description,
          contact_email: submission.contact_email,
          contact_phone: submission.contact_phone,
          website: submission.website,
          meeting_time: submission.meeting_time,
          meeting_location: submission.meeting_location,
          filters: submission.filters,
        });

      if (error) throw error;
      alert(`${submission.name} has been added to the public ministries list!`);
    } catch (error) {
      console.error('Error adding to ministries:', error);
      alert('Approved but failed to add to ministries list');
    }
  };

  const filteredSubmissions = submissions.filter(sub => {
    if (filter === 'all') return true;
    return sub.status === filter;
  });

  const stats = {
    total: submissions.length,
    pending: submissions.filter(s => s.status === 'pending').length,
    approved: submissions.filter(s => s.status === 'approved').length,
    rejected: submissions.filter(s => s.status === 'rejected').length,
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Ministry Submissions</h1>
          <p className="text-gray-600 mt-2">Review and approve ministry/church submissions</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-sm font-medium text-gray-600">Total Submissions</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-sm font-medium text-gray-600">Pending</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-sm font-medium text-gray-600">Approved</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{stats.approved}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-sm font-medium text-gray-600">Rejected</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{stats.rejected}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all' ? 'bg-gold text-black' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All ({stats.total})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'pending' ? 'bg-gold text-black' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Pending ({stats.pending})
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'approved' ? 'bg-gold text-black' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Approved ({stats.approved})
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'rejected' ? 'bg-gold text-black' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Rejected ({stats.rejected})
          </button>
        </div>

        {/* Submissions List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading submissions...</p>
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-600">No submissions found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredSubmissions.map((submission) => (
                <div key={submission.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Church className="w-5 h-5 text-gray-400" />
                        <h3 className="font-bold text-lg text-gray-900">{submission.name}</h3>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                          {submission.type}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            submission.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : submission.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {submission.status}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{submission.description}</p>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        {submission.contact_email && (
                          <a
                            href={`mailto:${submission.contact_email}`}
                            className="flex items-center gap-1 hover:text-blue-600"
                          >
                            <Mail className="w-4 h-4" />
                            {submission.contact_email}
                          </a>
                        )}
                        {submission.contact_phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {submission.contact_phone}
                          </span>
                        )}
                        {submission.website && (
                          <a
                            href={submission.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 hover:text-blue-600"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Website
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedSubmission(submission)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View details"
                      >
                        <Eye className="w-5 h-5" />
                      </button>

                      {submission.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateStatus(submission.id, 'approved')}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Approve"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => updateStatus(submission.id, 'rejected')}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Reject"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </>
                      )}

                      {submission.status !== 'pending' && (
                        <button
                          onClick={() => updateStatus(submission.id, 'pending')}
                          className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          title="Reset to pending"
                        >
                          <RotateCcw className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Modal */}
        {selectedSubmission && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-2xl font-bold text-gray-900">
                    {selectedSubmission.name}
                  </h2>
                  <button
                    onClick={() => setSelectedSubmission(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Type</label>
                  <p className="text-gray-900 capitalize">{selectedSubmission.type}</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                  <p className="text-gray-900 whitespace-pre-wrap">{selectedSubmission.description}</p>
                </div>

                {selectedSubmission.contact_email && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                    <a href={`mailto:${selectedSubmission.contact_email}`} className="text-blue-600 hover:underline">
                      {selectedSubmission.contact_email}
                    </a>
                  </div>
                )}

                {selectedSubmission.contact_phone && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Phone</label>
                    <p className="text-gray-900">{selectedSubmission.contact_phone}</p>
                  </div>
                )}

                {selectedSubmission.website && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Website</label>
                    <a
                      href={selectedSubmission.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {selectedSubmission.website}
                    </a>
                  </div>
                )}

                {selectedSubmission.meeting_time && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Meeting Time</label>
                    <p className="text-gray-900">{selectedSubmission.meeting_time}</p>
                  </div>
                )}

                {selectedSubmission.meeting_location && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Meeting Location</label>
                    <p className="text-gray-900">{selectedSubmission.meeting_location}</p>
                  </div>
                )}

                {selectedSubmission.filters && selectedSubmission.filters.length > 0 && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Filters</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedSubmission.filters.map((filter, index) => (
                        <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                          {filter}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Submitted</label>
                  <p className="text-gray-900">{new Date(selectedSubmission.created_at).toLocaleString()}</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Status</label>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      selectedSubmission.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : selectedSubmission.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}
                  >
                    {selectedSubmission.status}
                  </span>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex gap-3">
                {selectedSubmission.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        updateStatus(selectedSubmission.id, 'approved');
                        setSelectedSubmission(null);
                      }}
                      className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors"
                    >
                      Approve & Add to Ministries
                    </button>
                    <button
                      onClick={() => {
                        updateStatus(selectedSubmission.id, 'rejected');
                        setSelectedSubmission(null);
                      }}
                      className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
