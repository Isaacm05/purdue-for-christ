import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Book, Mail, Users, Church, Calendar, ArrowRight, UserPlus } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface Stats {
  bibleRequests: number;
  contactMessages: number;
  ambassadorApps: number;
  ministrySubmissions: number;
  upcomingEvents: number;
  parentReferrals: number;
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    bibleRequests: 0,
    contactMessages: 0,
    ambassadorApps: 0,
    ministrySubmissions: 0,
    upcomingEvents: 0,
    parentReferrals: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Get counts from each table
      const [bibleReqs, contacts, ambassadors, ministries, events, referrals] = await Promise.all([
        supabase.from('free_bible_requests').select('*', { count: 'exact', head: true }),
        supabase.from('contact_submissions').select('*', { count: 'exact', head: true }),
        supabase.from('ambassador_applications').select('*', { count: 'exact', head: true }),
        supabase.from('ministry_submissions').select('*', { count: 'exact', head: true }),
        supabase.from('events').select('*', { count: 'exact', head: true }),
        supabase.from('parent_referrals').select('*', { count: 'exact', head: true }),
      ]);

      setStats({
        bibleRequests: bibleReqs.count || 0,
        contactMessages: contacts.count || 0,
        ambassadorApps: ambassadors.count || 0,
        ministrySubmissions: ministries.count || 0,
        upcomingEvents: events.count || 0,
        parentReferrals: referrals.count || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      name: 'Bible Requests',
      value: stats.bibleRequests,
      icon: Book,
      href: '/admin/bible-requests',
      color: 'bg-blue-500',
    },
    {
      name: 'Contact Messages',
      value: stats.contactMessages,
      icon: Mail,
      href: '/admin/contact',
      color: 'bg-green-500',
    },
    {
      name: 'Ambassador Applications',
      value: stats.ambassadorApps,
      icon: Users,
      href: '/admin/ambassadors',
      color: 'bg-purple-500',
    },
    {
      name: 'Ministry Submissions',
      value: stats.ministrySubmissions,
      icon: Church,
      href: '/admin/ministries',
      color: 'bg-orange-500',
    },
    {
      name: 'Events',
      value: stats.upcomingEvents,
      icon: Calendar,
      href: '/admin/events',
      color: 'bg-pink-500',
    },
    {
      name: 'Parent Referrals',
      value: stats.parentReferrals,
      icon: UserPlus,
      href: '/admin/parents',
      color: 'bg-teal-500',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome to the P4C Admin Dashboard</p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.name}
                  to={stat.href}
                  className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gold transition-colors" />
                  </div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </Link>
              );
            })}
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/admin/ministries/manage"
              className="px-4 py-3 bg-gold hover:bg-gold/90 text-black font-medium rounded-lg transition-colors text-center"
            >
              Add Ministry
            </Link>
            <Link
              to="/admin/events"
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium rounded-lg transition-colors text-center"
            >
              Add Event
            </Link>
            <Link
              to="/admin/resources"
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium rounded-lg transition-colors text-center"
            >
              Manage Resources
            </Link>
            <Link
              to="/admin/inventory"
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium rounded-lg transition-colors text-center"
            >
              Update Inventory
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
