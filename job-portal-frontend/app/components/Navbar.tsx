'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { User } from '@supabase/supabase-js';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">J</div>
        <Link href="/" className="text-2xl font-bold text-gray-900 tracking-tight">JobConnect</Link>
      </div>
      <div className="flex gap-6 items-center">
        <Link href="/" className="text-gray-600 hover:text-blue-600 font-medium transition-colors hidden md:block">Find Jobs</Link>
        <Link href="/employer/post-job" className="text-gray-600 hover:text-blue-600 font-medium transition-colors hidden md:block">Post a Job</Link>
        
        <div className="h-6 w-px bg-gray-300 hidden md:block"></div>
        
        {user ? (
          <Link href="/dashboard" className="bg-blue-50 text-blue-700 px-5 py-2 rounded-md font-semibold hover:bg-blue-100 transition-colors">
            My Dashboard
          </Link>
        ) : (
          <>
            <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-800 transition-colors">Sign In</Link>
            <Link href="/register" className="bg-blue-600 text-white px-5 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}