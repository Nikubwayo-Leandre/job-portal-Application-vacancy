'use client';

import { useState, useEffect } from 'react';
import JobCard from './components/JobCard';
import { supabase } from './supabase';
import Link from 'next/link';
import { User } from '@supabase/supabase-js';

interface Job {
  id: number;
  title: string;
  company_name: string;
  location: string;
  description: string;
  job_type: string;
}

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/jobs/`)
      .then((res) => res.json())
      .then((data: Job[]) => {
        setJobs(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching jobs:", err);
        setLoading(false);
      });
  }, []);

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    job.company_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const role = user?.user_metadata?.role || 'applicant';

  return (
    <div className="flex flex-col items-center bg-slate-50 min-h-screen">
      <section className="w-full bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 py-24 px-6 flex flex-col items-center text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight max-w-4xl">
          Find Your Next <span className="text-blue-300">Career</span> Move Today
        </h1>
        
        {role === 'employer' ? (
          <div className="mt-4">
            <p className="text-blue-100 text-lg mb-6">Looking to hire? Post a job and find the best talent.</p>
            <Link href="/employer/post-job" className="bg-blue-500 text-white px-10 py-4 rounded-xl font-bold text-xl hover:bg-blue-400 transition-colors shadow-lg">
              + Post a New Job
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-3xl bg-white p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2 mt-8">
            <div className="flex-1 flex items-center bg-gray-50 rounded-xl px-4 py-3">
              <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Job title, keyword, or company"
                className="w-full bg-transparent outline-none text-gray-700"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">
              Search
            </button>
          </div>
        )}
      </section>

      <section className="w-full max-w-7xl py-16 px-6">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Recent Job Openings</h2>
            <p className="text-gray-500 mt-2">Find the job that fits your skills and experience.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading jobs...</div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">No jobs found matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}