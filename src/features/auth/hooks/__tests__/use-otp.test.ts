import { act, renderHook } from '@testing-library/react-native';
import { useOtp } from '../use-otp';

jest.mock('@/shared/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithOtp: jest.fn(),
      verifyOtp: jest.fn(),
    },
  },
}));

import { supabase } from '@/shared/lib/supabase';

const mockSignInWithOtp = supabase.auth.signInWithOtp as jest.Mock;
const mockVerifyOtp = supabase.auth.verifyOtp as jest.Mock;

describe('useOtp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sends OTP and clears error on success', async () => {
    mockSignInWithOtp.mockResolvedValue({ error: null });

    const { result } = renderHook(() => useOtp());

    act(() => result.current.setPhone('+639123456789'));

    await act(() => result.current.sendOtp());

    expect(mockSignInWithOtp).toHaveBeenCalledWith({ phone: '+639123456789' });
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('sets error when sendOtp fails', async () => {
    mockSignInWithOtp.mockResolvedValue({ error: { message: 'Invalid phone number' } });

    const { result } = renderHook(() => useOtp());

    act(() => result.current.setPhone('+639000000000'));

    await expect(act(() => result.current.sendOtp())).rejects.toBeTruthy();

    expect(result.current.error).toBe('Invalid phone number');
  });

  it('verifies OTP and clears error on success', async () => {
    mockVerifyOtp.mockResolvedValue({ error: null });

    const { result } = renderHook(() => useOtp());

    act(() => result.current.setPhone('+639123456789'));

    await act(() => result.current.verifyOtp('123456'));

    expect(mockVerifyOtp).toHaveBeenCalledWith({
      phone: '+639123456789',
      token: '123456',
      type: 'sms',
    });
    expect(result.current.error).toBeNull();
  });

  it('sets error when verifyOtp fails', async () => {
    mockVerifyOtp.mockResolvedValue({ error: { message: 'Token has expired' } });

    const { result } = renderHook(() => useOtp());

    await expect(act(() => result.current.verifyOtp('000000'))).rejects.toBeTruthy();

    expect(result.current.error).toBe('Token has expired');
  });
});
