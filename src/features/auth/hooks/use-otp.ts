import { useState } from 'react';
import { supabase } from '@/shared/lib/supabase';

interface UseOtpReturn {
  phone: string;
  setPhone: (phone: string) => void;
  sendOtp: () => Promise<void>;
  verifyOtp: (token: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function useOtp(): UseOtpReturn {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendOtp = async () => {
    setLoading(true);
    setError(null);

    const { error: err } = await supabase.auth.signInWithOtp({ phone });

    setLoading(false);

    if (err) {
      setError(err.message);
      throw err;
    }
  };

  const verifyOtp = async (token: string) => {
    setLoading(true);
    setError(null);

    const { error: err } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });

    setLoading(false);

    if (err) {
      setError(err.message);
      throw err;
    }
  };

  return { phone, setPhone, sendOtp, verifyOtp, loading, error };
}
