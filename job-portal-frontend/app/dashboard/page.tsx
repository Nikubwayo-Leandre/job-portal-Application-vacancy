'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User } from '@supabase/supabase-js';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/login');
      } else if (!session.user.email_confirmed_at) {
        await supabase.auth.signOut();
        router.push('/login');
      } else {
        setUser(session.user);
        setLoading(false);
      }
    };
    checkUser();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center text-gray-500">
        Loading your dashboard...
      </div>
    );
  }

  const role = user?.user_metadata?.role || 'applicant';
  const fullName = user?.user_metadata?.full_name || 'User';

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header Card */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome, {fullName}!</h1>
            <p className="text-gray-500 mt-1">
              Role: <span className="font-bold text-blue-600 capitalize">{role}</span>
            </p>
            <p className="text-sm text-gray-400 mt-1">{user?.email}</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/security"
              className="bg-blue-50 text-blue-600 px-5 py-2 rounded-lg font-semibold hover:bg-blue-100 transition-colors"
            >
              Security (2FA)
            </Link>
            <button
              onClick={handleLogout}
              className="bg-red-50 text-red-600 px-5 py-2 rounded-lg font-semibold hover:bg-red-100 transition-colors"
            >
              Log Out
            </button>
          </div>
        </div>

        {/* Conditional Dashboard based on Role */}
        {role === 'employer' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-2">Manage Jobs</h2>
              <p className="text-gray-500 text-sm mb-4">
                Post new vacancies or edit existing job listings.
              </p>
              <Link
                href="/employer/post-job"
                className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Post a New Job
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-2">Review Applications</h2>
              <p className="text-gray-500 text-sm mb-4">
                Check who applied to your jobs and shortlist candidates.
              </p>
              <Link
                href="/employer/applications"
                className="block w-full text-center bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
              >
                View Applications
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-2">My Profile</h2>
              <p className="text-gray-500 text-sm mb-4">
                Update your CV, skills, and personal information.
              </p>
              <Link
                href="/profile"
                className="block w-full text-center bg-blue-50 text-blue-600 py-2 rounded-lg font-semibold hover:bg-blue-100 transition-colors"
              >
                Update Profile
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-2">My Applications</h2>
              <p className="text-gray-500 text-sm mb-4">
                Track the status of jobs you have applied for.
              </p>
              <Link
                href="/applications"
                className="block w-full text-center bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
              >
                View My Applications
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}