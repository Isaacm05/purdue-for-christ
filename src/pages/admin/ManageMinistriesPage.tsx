import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Church, Save, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface Ministry {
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
  created_at: string;
}

export function ManageMinistriesPage() {
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Ministry>>({
    name: '',
    type: 'ministry',
    description: '',
    contact_email: '',
    contact_phone: '',
    website: '',
    meeting_time: '',
    meeting_location: '',
    filters: [],
  });

  useEffect(() => {
    loadMinistries();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        // Update existing ministry
        const { error } = await supabase
          .from('ministries')
          .update(formData)
          .eq('id', editingId);

        if (error) throw error;
        alert('Ministry updated successfully!');
      } else {
        // Create new ministry
        const { error } = await supabase
          .from('ministries')
          .insert([formData]);

        if (error) throw error;
        alert('Ministry created successfully!');
      }

      resetForm();
      await loadMinistries();
    } catch (error) {
      console.error('Error saving ministry:', error);
      alert('Failed to save ministry');
    }
  };

  const handleEdit = (ministry: Ministry) => {
    setFormData(ministry);
    setEditingId(ministry.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('ministries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      alert('Ministry deleted successfully!');
      await loadMinistries();
    } catch (error) {
      console.error('Error deleting ministry:', error);
      alert('Failed to delete ministry');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'ministry',
      description: '',
      contact_email: '',
      contact_phone: '',
      website: '',
      meeting_time: '',
      meeting_location: '',
      filters: [],
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold text-gray-900">Manage Ministries</h1>
            <p className="text-gray-600 mt-2">Add, edit, or remove ministries and churches</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Ministry
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-2xl font-bold text-gray-900">
                    {editingId ? 'Edit Ministry' : 'Add New Ministry'}
                  </h2>
                  <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Type <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'ministry' | 'church' })}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                    required
                  >
                    <option value="ministry">Ministry</option>
                    <option value="church">Church</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                    placeholder="Ministry or Church Name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Description <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                    placeholder="Brief description of the ministry/church"
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Contact Email</label>
                    <input
                      type="email"
                      value={formData.contact_email || ''}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                      placeholder="contact@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Contact Phone</label>
                    <input
                      type="tel"
                      value={formData.contact_phone || ''}
                      onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                      placeholder="(555) 123-4567"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Website</label>
                  <input
                    type="url"
                    value={formData.website || ''}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                    placeholder="https://example.com"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Meeting Time</label>
                    <input
                      type="text"
                      value={formData.meeting_time || ''}
                      onChange={(e) => setFormData({ ...formData, meeting_time: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                      placeholder="Sundays at 10:00 AM"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Meeting Location</label>
                    <input
                      type="text"
                      value={formData.meeting_location || ''}
                      onChange={(e) => setFormData({ ...formData, meeting_location: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                      placeholder="Building, Room Number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Filters (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.filters?.join(', ') || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      filters: e.target.value.split(',').map(f => f.trim()).filter(f => f)
                    })}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                    placeholder="Bible Study, Worship, Service"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Add tags to help students filter ministries (e.g., Bible Study, Worship, Service)
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors"
                  >
                    <Save className="w-5 h-5" />
                    {editingId ? 'Update Ministry' : 'Create Ministry'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Ministries List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="font-heading text-xl font-bold text-gray-900">
              All Ministries ({ministries.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading ministries...</p>
            </div>
          ) : ministries.length === 0 ? (
            <div className="p-8 text-center">
              <Church className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No ministries found</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 px-4 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors"
              >
                Add Your First Ministry
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {ministries.map((ministry) => (
                <div key={ministry.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Church className="w-5 h-5 text-gray-400" />
                        <h3 className="font-bold text-lg text-gray-900">{ministry.name}</h3>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded capitalize">
                          {ministry.type}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-3">{ministry.description}</p>

                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                        {ministry.contact_email && <span>📧 {ministry.contact_email}</span>}
                        {ministry.contact_phone && <span>📞 {ministry.contact_phone}</span>}
                        {ministry.meeting_time && <span>🕐 {ministry.meeting_time}</span>}
                        {ministry.meeting_location && <span>📍 {ministry.meeting_location}</span>}
                      </div>

                      {ministry.filters && ministry.filters.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {ministry.filters.map((filter, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                            >
                              {filter}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(ministry)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(ministry.id, ministry.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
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
      </div>
    </AdminLayout>
  );
}
