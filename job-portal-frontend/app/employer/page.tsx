'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../supabase';

export default function EmployerPage() {
  const router = useRouter();

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || session.user.user_metadata.role !== 'employer') {
        router.push('/login');
      } else {
        router.push('/employer/post-job');
      }
    };
    check();
  }, [router]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center text-gray-500">
      Redirecting to Employer tools...
    </div>
  );
}