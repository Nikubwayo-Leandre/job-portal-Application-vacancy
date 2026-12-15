'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Application {
  id: number;
  applicant_email: string;
  job: number;
  resume_url: string | null;
  status: string;
  applied_at: string;
}

export default function EmployerApplicationsPage() {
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

      if (session.user.user_metadata.role !== 'employer') {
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

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setApplications((apps) =>
          apps.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
        );
        alert(`Application marked as ${newStatus}. Email notification sent to applicant!`);
      } else {
        alert('Failed to update status.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center text-gray-500">
        Loading applications...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-10">
      <Link href="/dashboard" className="text-blue-600 hover:underline mb-6 inline-block font-medium">
        ← Back to Dashboard
      </Link>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Review Applications</h1>
          <p className="text-gray-500 mt-1">Manage candidates and update their application status.</p>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-300">
          <p className="text-gray-500 text-lg">No applications received yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="p-4 font-semibold text-gray-600 text-sm">Applicant Email</th>
                  <th className="p-4 font-semibold text-gray-600 text-sm">Job ID</th>
                  <th className="p-4 font-semibold text-gray-600 text-sm">Resume</th>
                  <th className="p-4 font-semibold text-gray-600 text-sm">Status</th>
                  <th className="p-4 font-semibold text-gray-600 text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-gray-900">{app.applicant_email}</td>
                    <td className="p-4 text-gray-600">Job #{app.job}</td>
                    <td className="p-4">
                      {app.resume_url ? (
                        <a href={app.resume_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm">
                          View CV
                        </a>
                      ) : (
                        <span className="text-gray-400 text-sm">No CV</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                        app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        app.status === 'REVIEWED' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => updateStatus(app.id, 'REVIEWED')}
                          className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 text-xs font-semibold transition-colors"
                        >
                          Review
                        </button>
                        <button
                          onClick={() => updateStatus(app.id, 'SHORTLISTED')}
                          className="bg-green-50 text-green-600 px-3 py-1.5 rounded-lg border border-green-200 hover:bg-green-100 text-xs font-semibold transition-colors"
                        >
                          Shortlist
                        </button>
                        <button
                          onClick={() => updateStatus(app.id, 'REJECTED')}
                          className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-100 text-xs font-semibold transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}