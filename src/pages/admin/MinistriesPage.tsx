import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Church, Save, X, Search, Check, AlertCircle } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface Ministry {
  id: string;
  name: string;
  type: 'ministry' | 'church';
  description: string;
  contact_email?: string;
  contact_phone?: string;
  contact_person?: string;
  website?: string;
  instagram?: string;
  meeting_time?: string;
  meeting_location?: string;
  campus_groups?: string[];
  filters?: string[];
  approved?: boolean;
  created_at: string;
}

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

type TabType = 'ministries' | 'submissions';

export function MinistriesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('ministries');
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [submissions, setSubmissions] = useState<MinistrySubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<MinistrySubmission | null>(null);
  const [filters, setFilters] = useState('');
  const [processing, setProcessing] = useState(false);
  const [existingCategories, setExistingCategories] = useState<string[]>([]);

  const [formData, setFormData] = useState<Partial<Ministry>>({
    name: '',
    type: 'ministry',
    description: '',
    contact_email: '',
    contact_phone: '',
    contact_person: '',
    website: '',
    instagram: '',
    meeting_time: '',
    meeting_location: '',
    campus_groups: [],
    filters: [],
    approved: true,
  });

  useEffect(() => {
    loadMinistries();
    loadSubmissions();
    loadExistingCategories();
  }, []);

  const loadMinistries = async () => {
    try {
      const { data, error } = await supabase
        .from('ministries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMinistries(data || []);
    } catch (error) {
      console.error('Error loading ministries:', error);
    } finally {
      setLoading(false);
    }
  };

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
    }
  };

  const loadExistingCategories = async () => {
    const { data } = await supabase.from('ministries').select('filters');
    if (data) {
      const allFilters = data.flatMap((m: any) => m.filters || []);
      const uniqueFilters = Array.from(new Set(allFilters)).sort();
      setExistingCategories(uniqueFilters as string[]);
    }
  };

  const saveMinistry = async () => {
    try {
      if (editingId) {
        const { error } = await supabase
          .from('ministries')
          .update(formData)
          .eq('id', editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('ministries')
          .insert([formData]);

        if (error) throw error;
      }

      await loadMinistries();
      resetForm();
    } catch (error) {
      console.error('Error saving ministry:', error);
      alert('Failed to save ministry');
    }
  };

  const deleteMinistry = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ministry?')) return;

    try {
      const { error } = await supabase
        .from('ministries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadMinistries();
    } catch (error) {
      console.error('Error deleting ministry:', error);
      alert('Failed to delete ministry');
    }
  };

  const editMinistry = (ministry: Ministry) => {
    setFormData(ministry);
    setEditingId(ministry.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'ministry',
      description: '',
      contact_email: '',
      contact_phone: '',
      contact_person: '',
      website: '',
      instagram: '',
      meeting_time: '',
      meeting_location: '',
      campus_groups: [],
      filters: [],
      approved: true,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleRejectSubmission = async (id: string) => {
    if (!confirm('Are you sure you want to reject this submission?')) return;

    try {
      const { error } = await supabase
        .from('ministry_submissions')
        .update({ status: 'rejected' })
        .eq('id', id);

      if (error) throw error;
      await loadSubmissions();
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
      const filtersArray = filters.split(',').map(f => f.trim()).filter(f => f);

      const { error: insertError } = await supabase
        .from('ministries')
        .insert([{
          name: selectedSubmission.ministry_name,
          type: selectedSubmission.type,
          description: selectedSubmission.description,
          meeting_time: selectedSubmission.meeting_time,
          meeting_location: selectedSubmission.meeting_location,
          website: selectedSubmission.website,
          instagram: selectedSubmission.instagram,
          contact_person: selectedSubmission.contact_name,
          contact_email: selectedSubmission.contact_email,
          contact_phone: selectedSubmission.contact_phone,
          campus_groups: selectedSubmission.campus_groups,
          filters: filtersArray,
          approved: true,
        }]);

      if (insertError) throw insertError;

      const { error: updateError } = await supabase
        .from('ministry_submissions')
        .update({ status: 'approved' })
        .eq('id', selectedSubmission.id);

      if (updateError) throw updateError;

      await loadMinistries();
      await loadSubmissions();
      await loadExistingCategories();
      setSelectedSubmission(null);
      setFilters('');
    } catch (error) {
      console.error('Error approving submission:', error);
      alert('Failed to approve submission');
    } finally {
      setProcessing(false);
    }
  };

  const filteredMinistries = ministries.filter(ministry =>
    ministry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ministry.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Ministries</h1>
          <p className="text-gray-600 mt-2">Manage ministries and review submissions</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('ministries')}
                className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === 'ministries'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Church className="w-5 h-5" />
                  <span>All Ministries ({ministries.length})</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('submissions')}
                className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors relative ${
                  activeTab === 'submissions'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  <span>Pending Submissions ({submissions.length})</span>
                  {submissions.length > 0 && (
                    <span className="ml-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                      {submissions.length}
                    </span>
                  )}
                </div>
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'ministries' && (
              <div className="space-y-6">
                {/* Search and Add Button */}
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search ministries..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Add Ministry
                  </button>
                </div>

                {/* Ministry Form */}
                {showForm && (
                  <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6">
                    <h3 className="font-bold text-lg mb-4">
                      {editingId ? 'Edit Ministry' : 'Add New Ministry'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Name</label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Type</label>
                        <select
                          value={formData.type}
                          onChange={(e) => setFormData({ ...formData, type: e.target.value as 'ministry' | 'church' })}
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                        >
                          <option value="ministry">Ministry</option>
                          <option value="church">Church</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                        <textarea
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          rows={4}
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Meeting Time</label>
                        <input
                          type="text"
                          value={formData.meeting_time}
                          onChange={(e) => setFormData({ ...formData, meeting_time: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Meeting Location</label>
                        <input
                          type="text"
                          value={formData.meeting_location}
                          onChange={(e) => setFormData({ ...formData, meeting_location: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={saveMinistry}
                        className="flex items-center gap-2 px-4 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors"
                      >
                        <Save className="w-5 h-5" />
                        Save
                      </button>
                      <button
                        onClick={resetForm}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-lg transition-colors"
                      >
                        <X className="w-5 h-5" />
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Ministries List */}
                {loading ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading ministries...</p>
                  </div>
                ) : filteredMinistries.length === 0 ? (
                  <div className="text-center py-8">
                    <Church className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No ministries found</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredMinistries.map((ministry) => (
                      <div key={ministry.id} className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-gold transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-900">{ministry.name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{ministry.description}</p>
                            <div className="flex gap-4 mt-2 text-sm text-gray-500">
                              {ministry.meeting_time && <span>⏰ {ministry.meeting_time}</span>}
                              {ministry.meeting_location && <span>📍 {ministry.meeting_location}</span>}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => editMinistry(ministry)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => deleteMinistry(ministry.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'submissions' && (
              <div className="space-y-6">
                {submissions.length === 0 ? (
                  <div className="text-center py-12">
                    <Check className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg">No pending submissions</p>
                    <p className="text-gray-500 text-sm mt-2">All caught up!</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {submissions.map((submission) => (
                      <div key={submission.id} className="bg-white border-2 border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-xl text-gray-900">{submission.ministry_name}</h3>
                            <p className="text-sm text-gray-500 mt-1">
                              Submitted {new Date(submission.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-bold rounded-full">
                            {submission.type}
                          </span>
                        </div>

                        <div className="space-y-2 text-sm">
                          <p><strong>Description:</strong> {submission.description}</p>
                          <p><strong>Meeting Time:</strong> {submission.meeting_time}</p>
                          <p><strong>Location:</strong> {submission.meeting_location}</p>
                          <p><strong>Contact:</strong> {submission.contact_name} ({submission.contact_email})</p>
                          {submission.website && <p><strong>Website:</strong> {submission.website}</p>}
                        </div>

                        <div className="flex gap-2 mt-4">
                          <button
                            onClick={() => handleApproveClick(submission)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors"
                          >
                            <Check className="w-5 h-5" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectSubmission(submission.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                          >
                            <X className="w-5 h-5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Approval Modal */}
                {selectedSubmission && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                      <h2 className="font-heading text-2xl font-bold mb-4">Approve Ministry Submission</h2>

                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <h3 className="font-bold text-lg mb-2">{selectedSubmission.ministry_name}</h3>
                        <p className="text-sm text-gray-600">{selectedSubmission.description}</p>
                      </div>

                      <form onSubmit={confirmApprove} className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">
                            Categories/Filters (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={filters}
                            onChange={(e) => setFilters(e.target.value)}
                            placeholder="e.g., Bible Study, Prayer, Outreach"
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                            required
                          />
                        </div>

                        {existingCategories.length > 0 && (
                          <div>
                            <p className="text-sm font-bold text-gray-700 mb-2">Quick Add:</p>
                            <div className="flex flex-wrap gap-2">
                              {existingCategories.map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => addFilter(cat)}
                                  className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm rounded-full transition-colors"
                                >
                                  + {cat}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 pt-4">
                          <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50"
                          >
                            {processing ? 'Approving...' : 'Confirm Approval'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedSubmission(null)}
                            disabled={processing}
                            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
