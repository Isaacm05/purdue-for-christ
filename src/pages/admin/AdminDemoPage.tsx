import React from 'react';
import { Link } from 'react-router-dom';
import { Book, Mail, Users, Church, Calendar, ArrowRight, Lock } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';

// Mock data for demo
const mockStats = {
  bibleRequests: 12,
  contactMessages: 8,
  ambassadorApps: 5,
  ministrySubmissions: 3,
  upcomingEvents: 15,
};

export function AdminDemoPage() {
  const statCards = [
    {
      name: 'Bible Requests',
      value: mockStats.bibleRequests,
      icon: Book,
      href: '#',
      color: 'bg-blue-500',
    },
    {
      name: 'Contact Messages',
      value: mockStats.contactMessages,
      icon: Mail,
      href: '#',
      color: 'bg-green-500',
    },
    {
      name: 'Ambassador Applications',
      value: mockStats.ambassadorApps,
      icon: Users,
      href: '#',
      color: 'bg-purple-500',
    },
    {
      name: 'Ministry Submissions',
      value: mockStats.ministrySubmissions,
      icon: Church,
      href: '#',
      color: 'bg-orange-500',
    },
    {
      name: 'Events',
      value: mockStats.upcomingEvents,
      icon: Calendar,
      href: '#',
      color: 'bg-pink-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Demo Warning Banner */}
      <div className="bg-yellow-500 text-black py-3 px-4 text-center font-bold">
        <Lock className="w-5 h-5 inline-block mr-2" />
        DEMO MODE - This is a preview with mock data. Set up Supabase to access the real admin dashboard.
      </div>

      <div className="max-w-7xl mx-auto p-4 lg:p-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h1 className="font-heading text-3xl font-bold text-gray-900">Admin Dashboard Preview</h1>
            <p className="text-gray-600 mt-2">This is what your admin dashboard will look like once you set up Supabase.</p>
            <div className="mt-4 flex gap-4">
              <Link
                to="/"
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                ← Back to Website
              </Link>
              <a
                href="https://github.com/yourusername/p4c-unified-website/blob/main/ADMIN_SETUP_GUIDE.md"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors"
              >
                View Setup Guide
              </a>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.name}
                  className="bg-white rounded-xl shadow-sm p-6 opacity-75 cursor-not-allowed"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <Lock className="w-5 h-5 text-gray-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
              );
            })}
          </div>

          {/* Features Preview */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">Available Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border-2 border-gray-200 rounded-lg p-4 opacity-75">
                <div className="flex items-center gap-3 mb-2">
                  <Book className="w-6 h-6 text-blue-600" />
                  <h3 className="font-bold text-gray-900">Bible Requests</h3>
                </div>
                <p className="text-sm text-gray-600">Manage free Bible requests, mark as fulfilled, contact students</p>
              </div>

              <div className="border-2 border-gray-200 rounded-lg p-4 opacity-75">
                <div className="flex items-center gap-3 mb-2">
                  <Mail className="w-6 h-6 text-green-600" />
                  <h3 className="font-bold text-gray-900">Contact Messages</h3>
                </div>
                <p className="text-sm text-gray-600">View and respond to contact form submissions</p>
              </div>

              <div className="border-2 border-gray-200 rounded-lg p-4 opacity-75">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-6 h-6 text-purple-600" />
                  <h3 className="font-bold text-gray-900">Ambassador Apps</h3>
                </div>
                <p className="text-sm text-gray-600">Review and approve ambassador applications</p>
              </div>

              <div className="border-2 border-gray-200 rounded-lg p-4 opacity-75">
                <div className="flex items-center gap-3 mb-2">
                  <Book className="w-6 h-6 text-orange-600" />
                  <h3 className="font-bold text-gray-900">Bible Inventory</h3>
                </div>
                <p className="text-sm text-gray-600">Track Bible stock, available count, and distributions</p>
              </div>
            </div>
          </div>

          {/* Setup CTA */}
          <div className="bg-gold rounded-xl shadow-lg p-8 text-center">
            <Lock className="w-16 h-16 mx-auto mb-4 text-black" />
            <h2 className="font-heading text-2xl font-bold text-black mb-2">
              Ready to Get Started?
            </h2>
            <p className="text-black/80 mb-6 max-w-2xl mx-auto">
              Follow the setup guide to create your Supabase account, configure the database, and start managing your P4C website.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/ADMIN_SETUP_GUIDE.md"
                download
                className="px-6 py-3 bg-black hover:bg-gray-800 text-white font-bold rounded-lg transition-colors"
              >
                Download Setup Guide
              </a>
              <Link
                to="/"
                className="px-6 py-3 bg-white hover:bg-gray-100 text-black font-bold rounded-lg transition-colors"
              >
                Back to Website
              </Link>
            </div>
          </div>

          {/* Quick Setup Steps */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">Quick Setup Steps</h2>
            <ol className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gold text-black rounded-full flex items-center justify-center text-sm font-bold">1</span>
                <div>
                  <strong>Create Supabase account</strong>
                  <p className="text-sm text-gray-600">Sign up at supabase.com and create a new project</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gold text-black rounded-full flex items-center justify-center text-sm font-bold">2</span>
                <div>
                  <strong>Run database schema</strong>
                  <p className="text-sm text-gray-600">Copy and run the SQL from supabase-schema.sql</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gold text-black rounded-full flex items-center justify-center text-sm font-bold">3</span>
                <div>
                  <strong>Add environment variables</strong>
                  <p className="text-sm text-gray-600">Add your Supabase URL and anon key to Vercel</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gold text-black rounded-full flex items-center justify-center text-sm font-bold">4</span>
                <div>
                  <strong>Create admin user</strong>
                  <p className="text-sm text-gray-600">Add your first admin in Supabase Authentication</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gold text-black rounded-full flex items-center justify-center text-sm font-bold">5</span>
                <div>
                  <strong>Login and start managing!</strong>
                  <p className="text-sm text-gray-600">Access /admin/login and sign in</p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
