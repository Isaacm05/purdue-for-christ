import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Book,
  Mail,
  Users,
  Church,
  Calendar,
  FileText,
  BookOpen,
  LogOut,
  Menu,
  X,
  UserPlus,
  Bell,
  Shield,
  Lock
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const baseNavigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Bible Requests', href: '/admin/bible-requests', icon: Book },
  { name: 'Contact Messages', href: '/admin/contact', icon: Mail },
  { name: 'Ambassador Apps', href: '/admin/ambassadors', icon: Users },
  { name: 'Ministries', href: '/admin/ministries', icon: Church },
  { name: 'Events', href: '/admin/events', icon: Calendar },
  { name: 'Parent Referrals', href: '/admin/parents', icon: UserPlus },
  { name: 'Bible Inventory', href: '/admin/inventory', icon: BookOpen },
  { name: 'Email Templates', href: '/admin/email-templates', icon: Mail },
  { name: 'Resources', href: '/admin/resources', icon: FileText },
  { name: 'Notifications', href: '/admin/notifications', icon: Bell },
  { name: 'Change Password', href: '/admin/change-password', icon: Lock },
];

const masterAdminNavigation = [
  { name: 'Manage Admins', href: '/admin/admins', icon: Shield },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userRole, setUserRole] = useState<'master_admin' | 'admin' | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserEmail(user.email || '');

      const { data: adminUser } = await supabase
        .from('admin_users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (adminUser) {
        setUserRole(adminUser.role);
      }
    } catch (error) {
      console.error('Error checking user role:', error);
    }
  };

  // Combine navigation based on role
  const navigation = userRole === 'master_admin'
    ? [...baseNavigation, ...masterAdminNavigation]
    : baseNavigation;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <Link to="/admin/dashboard" className="flex items-center">
              <span className="font-heading font-bold text-lg">
                P4C <span className="text-gold">Admin</span>
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive
                      ? 'bg-gold text-black'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg font-medium transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
            <Link
              to="/"
              className="flex items-center justify-center mt-2 text-sm text-gray-500 hover:text-gold transition-colors"
            >
              ← Back to Website
            </Link>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-4 lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1 lg:flex-none">
            <h1 className="font-heading font-bold text-xl text-gray-900 lg:hidden">
              P4C Admin
            </h1>
          </div>

          {/* User Info */}
          {userEmail && (
            <div className="hidden lg:flex items-center gap-2 text-sm">
              <div className="text-right">
                <p className="font-medium text-gray-900">{userEmail}</p>
                {userRole && (
                  <p className="text-xs text-gray-500">
                    {userRole === 'master_admin' ? 'Master Admin' : 'Admin'}
                  </p>
                )}
              </div>
            </div>
          )}
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
