import React, { useEffect, useState } from 'react';
import { UserPlus, Trash2, Mail, Calendar, Shield, Crown, AlertCircle, Clock, Send, XCircle, ArrowUp, ArrowDown } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase, supabaseUrl, supabaseAnonKey } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface AdminUser {
  id: string;
  email: string;
  role: 'master_admin' | 'admin';
  created_at: string;
  last_sign_in_at?: string;
}

interface AdminInvitation {
  id: string;
  email: string;
  role: 'master_admin' | 'admin';
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  expires_at: string;
  created_at: string;
}

export function ManageAdminsPage() {
  const navigate = useNavigate();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [invitations, setInvitations] = useState<AdminInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: '', role: 'admin' as 'admin' | 'master_admin' });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<'master_admin' | 'admin' | null>(null);

  useEffect(() => {
    checkUserRole();
    loadAdmins();
    loadInvitations();
  }, []);

  const checkUserRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/admin/login');
        return;
      }

      const { data: adminUser, error } = await supabase
        .from('admin_users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error || !adminUser) {
        setError('You do not have admin access.');
        return;
      }

      setCurrentUserRole(adminUser.role);

      if (adminUser.role !== 'master_admin') {
        setError('Only master admins can manage other admins.');
      }
    } catch (error: any) {
      console.error('Error checking user role:', error);
      setError('Failed to verify admin permissions.');
    }
  };

  const loadAdmins = async () => {
    try {
      // Get all admin users from the admin_users table
      const { data: adminUsers, error: adminError } = await supabase
        .from('admin_users')
        .select('*')
        .order('created_at', { ascending: false });

      if (adminError) throw adminError;

      if (!adminUsers) {
        setAdmins([]);
        return;
      }

      // Map to the expected format - now includes last_sign_in_at from database
      const admins = adminUsers.map((adminUser: any) => ({
        id: adminUser.id,
        email: adminUser.email,
        role: adminUser.role as 'master_admin' | 'admin',
        created_at: adminUser.created_at,
        last_sign_in_at: adminUser.last_sign_in_at,
      }));

      setAdmins(admins);
    } catch (error: any) {
      console.error('Error loading admins:', error);
      setError('Failed to load admin users.');
    } finally {
      setLoading(false);
    }
  };

  const loadInvitations = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_invitations')
        .select('*')
        .in('status', ['pending', 'expired'])
        .order('created_at', { ascending: false });

      if (error) throw error;

      setInvitations(data || []);
    } catch (error: any) {
      console.error('Error loading invitations:', error);
    }
  };

  const createAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setSuccess(null);

    try {
      // Call the edge function using Supabase client (handles auth automatically)
      const { data, error } = await supabase.functions.invoke('create-admin-invitation-no-email', {
        body: {
          email: newAdmin.email,
          role: newAdmin.role,
        },
      });

      if (error) {
        throw error;
      }

      const result = data;

      // Check if invitation URL was returned (email service not configured)
      if (result.invitation?.invitation_url) {
        setSuccess(
          `Invitation created! Copy this link and send it to ${newAdmin.email}:\n\n${result.invitation.invitation_url}\n\n(Email service not configured - you need to send this link manually)`
        );
      } else {
        setSuccess(`Invitation sent to ${newAdmin.email}! They will receive an email with instructions to create their account.`);
      }

      setNewAdmin({ email: '', role: 'admin' });
      await loadInvitations();
    } catch (error: any) {
      console.error('Error sending invitation:', error);
      setError(error.message || 'Failed to send invitation');
    } finally {
      setCreating(false);
    }
  };

  const revokeInvitation = async (invitationId: string, email: string) => {
    if (!confirm(`Revoke invitation for ${email}?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('admin_invitations')
        .update({ status: 'revoked' })
        .eq('id', invitationId);

      if (error) throw error;

      setSuccess(`Invitation for ${email} has been revoked.`);
      await loadInvitations();
    } catch (error: any) {
      console.error('Error revoking invitation:', error);
      setError(error.message || 'Failed to revoke invitation');
    }
  };

  const changeAdminRole = async (userId: string, email: string, currentRole: string) => {
    const newRole = currentRole === 'master_admin' ? 'admin' : 'master_admin';
    const action = newRole === 'master_admin' ? 'promote' : 'demote';

    if (!confirm(`Are you sure you want to ${action} ${email} to ${newRole === 'master_admin' ? 'Master Admin' : 'Admin'}?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('admin_users')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;

      setSuccess(`${email} has been ${action}d to ${newRole === 'master_admin' ? 'Master Admin' : 'Admin'}.`);
      await loadAdmins();
    } catch (error: any) {
      console.error('Error changing admin role:', error);
      setError(error.message || 'Failed to change admin role');
    }
  };

  const deleteAdmin = async (userId: string, email: string) => {
    if (!confirm(`⚠️ PERMANENT DELETION ⚠️\n\nAre you sure you want to PERMANENTLY delete ${email}?\n\nThis will:\n- Remove admin access\n- Delete their authentication account\n- They will NOT be able to log in anymore\n\nThis action CANNOT be undone!`)) {
      return;
    }

    try {
      // Call edge function to delete from both admin_users and auth.users
      const { data, error } = await supabase.functions.invoke('delete-admin-user', {
        body: { userId },
      });

      if (error) throw error;

      if (data.partial) {
        setSuccess(`⚠️ ${email} removed from admin list, but auth account deletion failed. They may still be able to log in but won't have admin access.`);
      } else {
        setSuccess(`✅ ${email} has been completely deleted from the system.`);
      }

      await loadAdmins();
    } catch (error: any) {
      console.error('Error deleting admin:', error);
      setError(error.message || 'Failed to delete admin user');
    }
  };

  // Don't render if not master admin
  if (currentUserRole && currentUserRole !== 'master_admin') {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h2 className="font-heading text-2xl font-bold text-red-900 mb-2">Access Denied</h2>
            <p className="text-red-800">Only master admins can manage other admin users.</p>
            <a
              href="/admin/dashboard"
              className="inline-block mt-4 px-6 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors"
            >
              Return to Dashboard
            </a>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Manage Admins</h1>
          <p className="text-gray-600 mt-2">Add or remove admin users</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {/* Create New Admin */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="font-heading text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <UserPlus className="w-6 h-6 text-gold" />
            Add New Admin
          </h2>

          <form onSubmit={createAdmin} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                  placeholder="admin@purdue.edu"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Role
                </label>
                <select
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value as 'admin' | 'master_admin' })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="master_admin">Master Admin</option>
                </select>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Invitation System:</strong> An invitation email will be sent to the admin's email address.
                They will have 7 days to click the link and create their account with their own password.
              </p>
              <p className="text-sm text-blue-800 mt-2">
                <strong>Admin</strong> can manage all content but cannot add/remove other admins.<br/>
                <strong>Master Admin</strong> has full access including managing other admins.
              </p>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="flex items-center gap-2 px-6 py-3 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
              {creating ? 'Sending Invitation...' : 'Send Invitation'}
            </button>
          </form>
        </div>

        {/* Pending Invitations */}
        {invitations.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="font-heading text-xl font-bold text-gray-900 flex items-center gap-2">
                <Clock className="w-6 h-6 text-gold" />
                Pending Invitations ({invitations.filter(i => i.status === 'pending').length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expires
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {invitations.map((invitation) => (
                    <tr key={invitation.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900">{invitation.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {invitation.role === 'master_admin' ? (
                            <>
                              <Crown className="w-4 h-4 text-gold" />
                              <span className="text-sm font-bold text-gold">Master Admin</span>
                            </>
                          ) : (
                            <>
                              <Shield className="w-4 h-4 text-gray-500" />
                              <span className="text-sm text-gray-600">Admin</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                          invitation.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : invitation.status === 'expired'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {invitation.status.charAt(0).toUpperCase() + invitation.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {new Date(invitation.expires_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {invitation.status === 'pending' && (
                          <button
                            onClick={() => revokeInvitation(invitation.id, invitation.email)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Revoke invitation"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Admin Users List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="font-heading text-xl font-bold text-gray-900 flex items-center gap-2">
              <Shield className="w-6 h-6 text-gold" />
              Admin Users ({admins.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading admin users...</p>
            </div>
          ) : admins.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-600">No admin users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Sign In
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {admins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900">{admin.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {admin.role === 'master_admin' ? (
                            <>
                              <Crown className="w-4 h-4 text-gold" />
                              <span className="text-sm font-bold text-gold">Master Admin</span>
                            </>
                          ) : (
                            <>
                              <Shield className="w-4 h-4 text-gray-500" />
                              <span className="text-sm text-gray-600">Admin</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          {new Date(admin.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {admin.last_sign_in_at
                            ? new Date(admin.last_sign_in_at).toLocaleDateString()
                            : 'Never'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {/* Promote/Demote Button */}
                          <button
                            onClick={() => changeAdminRole(admin.id, admin.email, admin.role)}
                            className={`p-2 rounded-lg transition-colors ${
                              admin.role === 'master_admin'
                                ? 'text-gray-600 hover:bg-gray-100'
                                : 'text-gold hover:bg-gold/10'
                            }`}
                            title={admin.role === 'master_admin' ? 'Demote to Admin' : 'Promote to Master Admin'}
                          >
                            {admin.role === 'master_admin' ? (
                              <ArrowDown className="w-5 h-5" />
                            ) : (
                              <ArrowUp className="w-5 h-5" />
                            )}
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => deleteAdmin(admin.id, admin.email)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove admin access"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Warning */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            <strong>Important:</strong> Admin users created here will have full access to the admin dashboard.
            Only create admin accounts for trusted team members. Be careful when removing admin access - this action cannot be undone.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
