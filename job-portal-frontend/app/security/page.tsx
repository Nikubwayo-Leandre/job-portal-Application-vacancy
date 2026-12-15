'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { useRouter } from 'next/navigation';
import { User } from '@supabase/supabase-js';

export default function SecurityPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [verifying, setVerifying] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        setLoading(false);
      }
    };
    checkUser();
  }, [router]);

  const enroll2FA = async () => {
    setError('');
    setMessage('');
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'JobConnect Authenticator'
    });

    if (error) {
      setError(error.message);
    } else {
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setFactorId(data.id);
    }
  };

  const verify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setError('');

    if (!factorId) return;

    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId: factorId,
      code: code,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage('2FA successfully enabled! Your account is now more secure.');
      setQrCode(null);
      setSecret(null);
    }
    setVerifying(false);
  };

  if (loading) {
    return <div className="min-h-[80vh] flex items-center justify-center text-gray-500">Loading security settings...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 md:p-10">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Account Security</h1>
        <p className="text-gray-500 mb-8">Protect your account with Two-Factor Authentication (2FA).</p>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm border border-red-100">{error}</div>}
        {message && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm border border-green-200">{message}</div>}

        {!qrCode ? (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Use an authenticator app like Google Authenticator, Authy, or Microsoft Authenticator to scan a QR code.
            </p>
            <button
              onClick={enroll2FA}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors"
            >
              Enable 2FA
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="font-semibold text-gray-700 mb-2">1. Scan this QR code with your app:</p>
              <img src={qrCode} alt="QR Code" className="w-48 h-48 border rounded-lg" />
            </div>
            <div>
              <p className="font-semibold text-gray-700 mb-2">Or enter this secret manually:</p>
              <code className="bg-gray-100 px-3 py-2 rounded text-sm break-all">{secret}</code>
            </div>
            <form onSubmit={verify2FA} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">2. Enter the 6-digit code from your app</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={verifying}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                {verifying ? 'Verifying...' : 'Verify & Enable'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}