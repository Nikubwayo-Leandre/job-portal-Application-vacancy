'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../supabase';

interface Job {
  id: number;
  title: string;
  company_name: string;
  location: string;
  description: string;
  job_type: string;
  salary_range?: string;
}

interface ApplicationCheck {
  id: number;
  job: number;
}

export default function JobDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    if (!params.id) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/jobs/${params.id}/`)
      .then((res) => {
        if (!res.ok) throw new Error('Job not found');
        return res.json();
      })
      .then((data: Job) => {
        setJob(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });

    const checkApplication = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session && params.id) {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/`);
          const apps: ApplicationCheck[] = await res.json();
          const exists = apps.some((a) => a.job === Number(params.id));
          setHasApplied(exists);
        } catch (e) {
          console.error(e);
        }
      }
    };
    checkApplication();
  }, [params.id]);

  const handleApply = async () => {
    setApplying(true);
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      alert("Please login or register to apply for this job.");
      router.push('/login');
      setApplying(false);
      return;
    }

    if (session.user.user_metadata.role === 'employer') {
      alert("Employers cannot apply for jobs.");
      setApplying(false);
      return;
    }

    const resumeFromProfile = session.user.user_metadata.resume_url || 'https://example.com/cv.pdf';

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicant_email: session.user.email, // REAL EMAIL SENT TO DJANGO
          job: job?.id,
          status: 'PENDING',
          resume_url: resumeFromProfile,
        }),
      });

      if (res.ok) {
        alert("Application submitted successfully! The employer will review it soon.");
        setHasApplied(true);
      } else {
        alert("Failed to submit application.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred.");
    }
    setApplying(false);
  };

  if (loading) {
    return <div className="p-10 text-center text-gray-500">Loading job details...</div>;
  }

  if (!job) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold text-red-500 mb-4">Job not found!</h1>
        <Link href="/" className="text-blue-600 hover:underline">Return to Homepage</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 min-h-screen">
      <Link href="/" className="text-blue-600 hover:underline mb-6 inline-block font-medium">
        ← Back to Jobs
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
        <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">{job.title}</h1>
            <p className="text-xl text-blue-600 font-semibold mt-2">{job.company_name}</p>
          </div>
          <span className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full font-semibold border border-blue-100">
            {job.job_type ? job.job_type.replace('_', ' ') : 'Full Time'}
          </span>
        </div>

        <div className="flex flex-wrap gap-6 text-gray-600 mb-8 border-b border-gray-100 pb-6">
          <div className="flex items-center font-medium">
            <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {job.location}
          </div>
          {job.salary_range && (
            <div className="flex items-center font-medium">
              <span className="text-gray-400 mr-2">💰</span>
              {job.salary_range}
            </div>
          )}
        </div>

        <h2 className="text-xl font-bold text-gray-900 mb-4">Job Description</h2>
        <div className="text-gray-700 whitespace-pre-line mb-10 leading-relaxed">
          {job.description}
        </div>

        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Ready to apply?</h3>
          <p className="text-gray-500 mb-4 text-sm">
            Make sure your profile is complete before applying.
          </p>
          <button
            onClick={handleApply}
            disabled={applying || hasApplied}
            className={`w-full py-3 rounded-xl font-bold text-lg transition-colors ${
              hasApplied
                ? 'bg-green-100 text-green-700 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400'
            }`}
          >
            {hasApplied ? '✓ Application Submitted' : applying ? 'Submitting...' : 'Apply Now'}
          </button>
        </div>
      </div>
    </div>
  );
}