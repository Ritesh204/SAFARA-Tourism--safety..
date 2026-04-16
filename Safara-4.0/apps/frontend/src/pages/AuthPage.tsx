import { useState } from 'react';
import { loginEmail, signup, requestOtp, verifyOtp } from '@/lib/auth';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { Sparkles, ArrowLeft } from 'lucide-react';

type AuthMode = 'login' | 'signup';
type Step = 'choose' | 'phone' | 'otp';

interface AuthPageProps {
  initialMode?: AuthMode;
  onLogin: (id: string, accessToken?: string) => void;
  onGuestMode: () => void;
  onBack: () => void;
}

export default function AuthPage({ initialMode = 'login', onLogin, onGuestMode, onBack }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [step, setStep] = useState<Step>('choose');

  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [otp, setOtp] = useState('');
  const [reqId, setReqId] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const reset = () => { setError(''); setSuccess(''); };

  const handleEmailAuth = async () => {
    reset(); 
    if (mode === 'signup' && pass !== confirmPass) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const u = mode === 'signup' 
        ? await signup(email, pass, phone || undefined) 
        : await loginEmail(email, pass);
      onLogin(u.email || u.phone || email);
    } catch (e: any) { 
      setError(e.message || 'Authentication failed.'); 
    }
    finally { setLoading(false); }
  };

  const handleSendOtp = async () => {
    reset();
    if (phone.length !== 10) { setError('Enter a valid 10-digit mobile number.'); return; }
    setLoading(true);
    try {
      const { requestId } = await requestOtp(phone);
      setReqId(requestId); setStep('otp'); setSuccess(`OTP sent to +91 ${phone}`);
    } catch (e: any) { setError(e.message || 'Failed to send OTP.'); }
    finally { setLoading(false); }
  };

  const handleVerifyOtp = async () => {
    reset();
    if (otp.length !== 6) { setError('Enter the 6-digit OTP.'); return; }
    setLoading(true);
    try {
      const u = await verifyOtp(reqId, otp);
      onLogin(u.phone || u.email || phone);
    } catch (e: any) { setError(e.message || 'Invalid OTP.'); }
    finally { setLoading(false); }
  };

  const handleGoogleSuccess = (credentialResponse: any) => {
    if (!credentialResponse.credential) {
      setError('Google sign in failed (no credential)');
      return;
    }
    try {
      const decoded: any = jwtDecode(credentialResponse.credential);
      const email = decoded.email;
      if (email) {
        onLogin(email);
      } else {
        setError('Could not retrieve email from Google');
      }
    } catch (e) {
      setError('Google sign-in error. ' + (e as Error).message);
    }
  };

  const isMockGoogle = !import.meta.env.VITE_GOOGLE_CLIENT_ID || import.meta.env.VITE_GOOGLE_CLIENT_ID === 'your_google_client_id_here';

  const handleMockGoogleLogin = () => {
    // Simulate successful Google login for dev/testing when no real Client ID is provided
    setTimeout(() => {
      onLogin('tourist.google@example.com');
    }, 800);
  };

  return (
    <div className="min-h-screen grid items-center justify-center p-4 bg-[#0a1128] font-sans">
      <div className="w-[420px] max-w-full flex flex-col gap-4">
        
        {/* Header / Back */}
        <div className="flex items-center justify-between px-2">
           <button onClick={onBack} className="text-[#8496b0] hover:text-white transition-colors flex items-center gap-2 text-sm font-semibold">
              <ArrowLeft className="w-4 h-4" /> Back
           </button>
           <button onClick={onGuestMode} className="text-[#8496b0] hover:text-white transition-colors text-sm font-semibold">
              Guest
           </button>
        </div>

        {/* Card */}
        <div className="bg-[#121a30] rounded-[20px] shadow-2xl p-6 sm:p-8 border border-[#1e2a44]">
          {step === 'choose' && (
            <>
              {/* Tabs */}
              <div className="bg-[#1a233a] p-1.5 flex rounded-xl mb-6 shadow-inner">
                <button 
                  className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${mode === 'login' ? 'bg-gradient-to-r from-[#29b8a8] to-[#1e3b70] text-white shadow-lg' : 'text-[#7a8ba8] hover:text-white'}`}
                  onClick={() => { setMode('login'); reset(); }}
                >
                  Login
                </button>
                <button 
                  className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${mode === 'signup' ? 'bg-gradient-to-r from-[#29b8a8] to-[#1e3b70] text-white shadow-lg' : 'text-[#7a8ba8] hover:text-white'}`}
                  onClick={() => { setMode('signup'); reset(); }}
                >
                  Sign Up
                </button>
              </div>

              {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg text-sm mb-6">⚠ {error}</div>}

              {/* Optional Login warning context */}
              {mode === 'login' && (
                <div className="space-y-4 mb-6">
                   <div className="flex flex-col gap-1">
                     <label className="text-[#8496b0] text-sm font-semibold tracking-wide">Email address</label>
                     <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)}
                       className="w-full bg-[#18233a] border border-[#2b3b5e] text-white placeholder-[#526a8f] px-4 py-3 rounded-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
                   </div>
                   <div className="flex flex-col gap-1">
                     <label className="text-[#8496b0] text-sm font-semibold tracking-wide">Password</label>
                     <input type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && handleEmailAuth()}
                       className="w-full bg-[#18233a] border border-[#2b3b5e] text-white placeholder-[#526a8f] px-4 py-3 rounded-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
                   </div>
                   <button className="w-full mt-2 py-3.5 bg-gradient-to-r from-[#29b8a8] to-[#1e3b70] hover:opacity-90 text-white text-base font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                     onClick={handleEmailAuth} disabled={!email || !pass || loading}>
                     {loading ? 'Please wait...' : 'Login securely'}
                   </button>
                </div>
              )}

              {/* Sign Up Fields exactly matching screenshot */}
              {mode === 'signup' && (
                <div className="space-y-4 mb-6">
                  <div className="flex flex-col gap-1.5">
                     <label className="text-[#a4b8d2] text-sm font-bold tracking-wide">Full name</label>
                     <input type="text" placeholder="Name" value={fullName} onChange={e => setFullName(e.target.value)}
                       className="w-full bg-[#1e2a42] border border-[#263553] text-[#e0e7ff] placeholder-[#526a8f] px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                     <label className="text-[#a4b8d2] text-sm font-bold tracking-wide">Age</label>
                     <input type="number" placeholder="22" value={age} onChange={e => setAge(e.target.value)}
                       className="w-full bg-[#1e2a42] border border-[#263553] text-[#e0e7ff] placeholder-[#526a8f] px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                     <label className="text-[#a4b8d2] text-sm font-bold tracking-wide">Contact number</label>
                     <div className="flex">
                       <div className="bg-[#1c273e] border border-[#263553] border-r-0 text-[#a4b8d2] px-4 py-3 rounded-l-xl flex items-center font-medium">+91</div>
                       <input type="tel" placeholder="Mobile Number" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                         className="flex-1 bg-[#1e2a42] border border-[#263553] text-[#e0e7ff] placeholder-[#526a8f] px-3.5 py-3 rounded-r-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
                     </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                     <label className="text-[#a4b8d2] text-sm font-bold tracking-wide">Email address</label>
                     <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)}
                       className="w-full bg-[#e8f0fe] border border-[#d2ddee] text-[#1e293b] placeholder-[#94a3b8] px-3.5 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#29b8a8] transition-all" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                     <label className="text-[#a4b8d2] text-sm font-bold tracking-wide">Create password (min 6 chars)</label>
                     <input type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)}
                       className="w-full bg-[#e8f0fe] border border-[#d2ddee] text-[#1e293b] placeholder-[#94a3b8] px-3.5 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#29b8a8] transition-all" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                     <label className="text-[#a4b8d2] text-sm font-bold tracking-wide">Confirm password</label>
                     <input type="password" placeholder="••••••••" value={confirmPass} onChange={e => setConfirmPass(e.target.value)}
                       className="w-full bg-[#1e2a42] border border-[#263553] text-[#e0e7ff] placeholder-[#526a8f] px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
                  </div>
                  
                  <button className="w-full mt-4 py-3.5 bg-gradient-to-r from-[#29b8a8] to-[#1e3b70] hover:opacity-90 text-white text-[15px] font-bold rounded-xl shadow-[0_4px_14px_rgba(41,184,168,0.3)] transition-all flex items-center justify-center gap-2"
                     onClick={handleEmailAuth} disabled={!email || pass.length < 6 || loading}>
                     <Sparkles className="w-4 h-4 text-[#f0eebc] fill-current" />
                     {loading ? 'Please wait...' : 'Create Account'}
                  </button>
                </div>
              )}

              {/* OR Divider */}
              <div className="flex items-center gap-3 mb-6">
                 <div className="h-px bg-[#263553] flex-1"></div>
                 <span className="text-[#526a8f] text-xs font-bold uppercase tracking-wider">OR</span>
                 <div className="h-px bg-[#263553] flex-1"></div>
              </div>

              {/* Methods */}
              <div className="space-y-3">
                <div className="flex justify-center bg-[#18233a] rounded-xl p-1 border border-[#263553]">
                   {isMockGoogle ? (
                     <button className="w-full py-2 bg-white text-black text-sm font-bold flex items-center justify-center gap-2 rounded-lg" onClick={handleMockGoogleLogin}>
                       <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                       Sign in with Google (Mock)
                     </button>
                   ) : (
                     <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError('Google Login Failed')} useOneTap theme="filled_black" shape="rectangular" />
                   )}
                </div>
                <button className="w-full py-3 bg-[#18233a] border border-[#263553] hover:border-[#405680] text-[#a4b8d2] text-sm font-bold rounded-xl transition-all"
                  onClick={() => { setStep('phone'); reset(); }}>
                  📱 Continue with Phone OTP
                </button>
              </div>
            </>
          )}

          {step === 'phone' && (
            <div className="space-y-5">
              <div className="text-center">
                <h2 className="text-[#e0e7ff] text-xl font-bold mb-1">Phone Sign-In</h2>
                <p className="text-[#a4b8d2] text-sm">We'll send a 6-digit OTP to your number</p>
              </div>
              {error && <div className="bg-red-500/10 text-red-400 px-4 py-2 rounded-lg text-sm">⚠ {error}</div>}
              
              <div className="flex flex-col gap-1.5">
                 <label className="text-[#a4b8d2] text-sm font-bold tracking-wide">Mobile number</label>
                 <div className="flex">
                   <div className="bg-[#1c273e] border border-[#263553] border-r-0 text-[#a4b8d2] px-4 py-3 rounded-l-xl flex items-center font-medium">+91</div>
                   <input type="tel" placeholder="9876543210" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                         onKeyDown={e => e.key === 'Enter' && handleSendOtp()}
                     className="flex-1 bg-[#1e2a42] border border-[#263553] text-[#e0e7ff] placeholder-[#526a8f] px-3.5 py-3 rounded-r-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
                 </div>
              </div>

              <button className="w-full py-3.5 bg-gradient-to-r from-[#29b8a8] to-[#1e3b70] text-white text-sm font-bold rounded-xl"
                  onClick={handleSendOtp} disabled={phone.length !== 10 || loading}>
                  {loading ? 'Sending...' : 'Send OTP'}
              </button>
              <button className="w-full py-2 text-[#526a8f] hover:text-white text-sm font-bold transition-all"
                  onClick={() => { setStep('choose'); reset(); }}>
                  Cancel
              </button>
            </div>
          )}

          {step === 'otp' && (
            <div className="space-y-5">
              <div className="text-center">
                <h2 className="text-[#e0e7ff] text-xl font-bold mb-1">Enter OTP</h2>
                <p className="text-[#a4b8d2] text-sm">Code sent to +91 {phone}</p>
              </div>
              {error && <div className="bg-red-500/10 text-red-400 px-4 py-2 rounded-lg text-sm">⚠ {error}</div>}
              {success && <div className="bg-green-500/10 text-green-400 px-4 py-2 rounded-lg text-sm">✓ {success}</div>}
              
              <div className="flex flex-col gap-1.5">
                 <input type="text" inputMode="numeric" placeholder="1 2 3 4 5 6" value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  onKeyDown={e => e.key === 'Enter' && handleVerifyOtp()}
                  className="w-full bg-[#1e2a42] border border-[#263553] text-white text-center tracking-[0.5em] text-xl px-3.5 py-4 rounded-xl focus:outline-none focus:border-[#29b8a8] transition-colors" />
              </div>

              <button className="w-full py-3.5 bg-gradient-to-r from-[#29b8a8] to-[#1e3b70] text-white text-sm font-bold rounded-xl"
                  onClick={handleVerifyOtp} disabled={otp.length !== 6 || loading}>
                  {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>
              <button className="w-full py-2 text-[#526a8f] hover:text-white text-sm font-bold transition-all"
                  onClick={() => { setStep('phone'); reset(); }}>
                  Change number
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
