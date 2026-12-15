'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Application {
  id: number;
  applicant: number;
  job: number;
  resume_url: string | null;
  status: string;
  applied_at: string;
}

export default function ApplicantApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkUserAndFetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/login');
        return;
      }

      if (session.user.user_metadata.role === 'employer') {
        router.push('/dashboard');
        return;
      }

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/`);
        const data: Application[] = await res.json();
        setApplications(data);
      } catch (err) {
        console.error("Failed to fetch applications:", err);
      } finally {
        setLoading(false);
      }
    };
    
    checkUserAndFetch();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center text-gray-500">
        Loading your applications...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10">
      <Link href="/dashboard" className="text-blue-600 hover:underline mb-6 inline-block font-medium">
        ← Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">My Applications</h1>
        <p className="text-gray-500 mt-1">Track the status of jobs you have applied for.</p>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-300">
          <p className="text-gray-500 text-lg mb-4">You haven&apos;t applied for any jobs yet.</p>
          <Link href="/" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {applications.map((app) => (
            <div key={app.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Application to Job #{app.job}</h2>
                <p className="text-sm text-gray-500 mt-1">Applied on: {new Date(app.applied_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                  app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                  app.status === 'REVIEWED' ? 'bg-blue-100 text-blue-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {app.status}
                </span>
                <Link href={`/jobs/${app.job}`} className="text-blue-600 font-semibold text-sm hover:underline">
                  View Job
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}