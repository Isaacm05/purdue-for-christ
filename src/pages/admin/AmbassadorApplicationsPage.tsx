import React, { useEffect, useState } from 'react';
import { Check, X, Eye, Mail, Phone } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';
import { sendTemplatedEmail } from '../../utils/emailService';

interface AmbassadorApp {
  id: string;
  name: string;
  email: string;
  phone?: string;
  ministry: string;
  involvement: string;
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export function AmbassadorApplicationsPage() {
  const [applications, setApplications] = useState<AmbassadorApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<AmbassadorApp | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('ambassador_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: 'pending' | 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('ambassador_applications')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      // If approved, automatically create ministry entry and send email
      if (status === 'approved') {
        const app = applications.find(a => a.id === id);
        if (app) {
          // Send acceptance email to applicant
          try {
            await sendTemplatedEmail('ambassador_accepted', app.email, {
              name: app.name,
              email: app.email,
              ministry: app.ministry,
            });
          } catch (emailError) {
            console.error('Failed to send acceptance email:', emailError);
          }

          // Check if ministry already exists
          const { data: existingMinistry } = await supabase
            .from('ministries')
            .select('id')
            .eq('name', app.ministry)
            .single();

          // Only create if it doesn't exist
          if (!existingMinistry) {
            const { error: ministryError } = await supabase
              .from('ministries')
              .insert([{
                name: app.ministry,
                type: 'ministry',
                description: `Led by ${app.name}. ${app.motivation}`,
                meeting_time: 'TBA',
                meeting_location: 'TBA',
                contact_email: app.email,
                contact_person: app.name,
                filters: ['Student-Led'],
                approved: true,
              }]);

            if (ministryError) {
              console.error('Error creating ministry:', ministryError);
              alert('Ambassador approved, but failed to create ministry entry. Please create it manually.');
            } else {
              alert('Ambassador approved and ministry created successfully!');
            }
          } else {
            alert('Ambassador approved! Ministry already exists in the database.');
          }
        }
      }

      setApplications(applications.map(app =>
        app.id === id ? { ...app, status } : app
      ));

      if (selectedApp?.id === id) {
        setSelectedApp({ ...selectedApp, status });
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const filteredApps = applications.filter(app => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Ambassador Applications</h1>
          <p className="text-gray-600 mt-2">Review and approve ambassador applications</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-sm font-medium text-gray-600">Total Applications</p>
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
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                filter === status ? 'bg-gold text-black' : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {status} ({stats[status as keyof typeof stats]})
            </button>
          ))}
        </div>

        {/* Applications Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading applications...</p>
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-600">No applications found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ministry</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{app.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{app.ministry}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <a href={`mailto:${app.email}`} className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800">
                            <Mail className="w-4 h-4" />
                            {app.email}
                          </a>
                          {app.phone && (
                            <a href={`tel:${app.phone}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800">
                              <Phone className="w-4 h-4" />
                              {app.phone}
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(app.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          app.status === 'approved' ? 'bg-green-100 text-green-800' :
                          app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-orange-100 text-orange-800'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gold hover:bg-gold/10 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Application Modal */}
        {selectedApp && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="font-heading text-2xl font-bold text-gray-900">{selectedApp.name}</h2>
                    <p className="text-sm text-gray-500 mt-1">{selectedApp.ministry}</p>
                  </div>
                  <button onClick={() => setSelectedApp(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6 mb-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
                    <div className="space-y-1">
                      <a href={`mailto:${selectedApp.email}`} className="flex items-center gap-2 text-blue-600 hover:text-blue-800">
                        <Mail className="w-4 h-4" />
                        {selectedApp.email}
                      </a>
                      {selectedApp.phone && (
                        <a href={`tel:${selectedApp.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
                          <Phone className="w-4 h-4" />
                          {selectedApp.phone}
                        </a>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Involvement</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedApp.involvement}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Motivation</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedApp.motivation}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Current Status</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      selectedApp.status === 'approved' ? 'bg-green-100 text-green-800' :
                      selectedApp.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      {selectedApp.status}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  {selectedApp.status !== 'approved' && (
                    <button
                      onClick={() => updateStatus(selectedApp.id, 'approved')}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                    >
                      <Check className="w-5 h-5" />
                      Approve
                    </button>
                  )}
                  {selectedApp.status !== 'rejected' && (
                    <button
                      onClick={() => updateStatus(selectedApp.id, 'rejected')}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                      Reject
                    </button>
                  )}
                  {selectedApp.status !== 'pending' && (
                    <button
                      onClick={() => updateStatus(selectedApp.id, 'pending')}
                      className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                    >
                      Reset to Pending
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
