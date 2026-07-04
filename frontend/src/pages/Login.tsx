import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, KeyRound, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type FormMode = 'LOGIN' | 'REGISTER' | 'CONFIRM_OTP';

export const Login: React.FC = () => {
  const { login, register, confirmRegister } = useAuth();
  const navigate = useNavigate();
  
  const [mode, setMode] = useState<FormMode>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === 'LOGIN') {
        await login(email, password);
        navigate('/');
      } else if (mode === 'REGISTER') {
        await register(email, password, name);
        setMessage('Đăng ký thành công! Hãy kiểm tra mã xác thực (OTP) được gửi tới email của bạn.');
        setMode('CONFIRM_OTP');
      } else if (mode === 'CONFIRM_OTP') {
        await confirmRegister(email, otpCode);
        setMessage('Xác thực tài khoản thành công! Bây giờ bạn có thể đăng nhập.');
        setMode('LOGIN');
        setPassword(''); // Reset password để nhập lại
      }
    } catch (err: any) {
      console.error(err);
      if (err.message === 'CONFIRM_SIGN_UP_REQUIRED') {
        setMessage('Tài khoản chưa được xác thực. Hãy nhập mã OTP.');
        setMode('CONFIRM_OTP');
      } else {
        setError(err.message || 'Đã có lỗi xảy ra. Vui lòng kiểm tra lại thông tin.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-dark-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(124,58,237,0.15),rgba(255,255,255,0))] p-4">
      {/* Box Glassmorphism */}
      <div className="w-full max-w-md bg-dark-900/60 backdrop-blur-xl border border-dark-800 rounded-3xl p-8 shadow-2xl shadow-brand-900/10 transition-all duration-300 hover:border-brand-600/30">
        
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-purple-400 text-white shadow-lg shadow-brand-500/20 mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent my-1">
            ITCoach
          </h1>
          <p className="text-sm text-gray-400">
            {mode === 'LOGIN' && 'Nền tảng luyện phỏng vấn thông minh ứng dụng AI'}
            {mode === 'REGISTER' && 'Tạo tài khoản để bắt đầu luyện tập phỏng vấn'}
            {mode === 'CONFIRM_OTP' && 'Nhập mã xác thực gửi qua Email'}
          </p>
        </div>

        {/* Message / Error alerts */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-200 text-xs text-center">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-200 text-xs text-center">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'REGISTER' && (
            <div className="relative">
              <label className="text-xs font-semibold text-gray-400 block mb-1">Họ và Tên</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <User className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-all"
                />
              </div>
            </div>
          )}

          {mode !== 'CONFIRM_OTP' ? (
            <>
              <div className="relative">
                <label className="text-xs font-semibold text-gray-400 block mb-1">Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Mail className="w-5 h-5" />
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div className="relative">
                <label className="text-xs font-semibold text-gray-400 block mb-1">Mật khẩu</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Lock className="w-5 h-5" />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="relative">
              <label className="text-xs font-semibold text-gray-400 block mb-1">Mã OTP Xác Thực</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <KeyRound className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="123456"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white text-center tracking-widest placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-all font-mono text-lg"
                />
              </div>
            </div>
          )}

          {/* Button Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-700 hover:to-purple-700 disabled:opacity-50 text-white font-semibold rounded-xl py-3 px-4 shadow-lg shadow-brand-600/20 transition-all duration-300 hover:shadow-brand-600/35 cursor-pointer mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                {mode === 'LOGIN' && 'Đăng Nhập'}
                {mode === 'REGISTER' && 'Đăng Ký'}
                {mode === 'CONFIRM_OTP' && 'Xác Thực OTP'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer toggles */}
        <div className="mt-8 pt-6 border-t border-dark-800 text-center text-sm text-gray-400">
          {mode === 'LOGIN' && (
            <p>
              Chưa có tài khoản?{' '}
              <button
                onClick={() => { setMode('REGISTER'); setError(null); setMessage(null); }}
                className="text-brand-500 hover:text-brand-600 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
              >
                Đăng ký ngay
              </button>
            </p>
          )}
          {mode === 'REGISTER' && (
            <p>
              Đã có tài khoản?{' '}
              <button
                onClick={() => { setMode('LOGIN'); setError(null); setMessage(null); }}
                className="text-brand-500 hover:text-brand-600 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
              >
                Đăng nhập
              </button>
            </p>
          )}
          {mode === 'CONFIRM_OTP' && (
            <p>
              Nhập sai Email?{' '}
              <button
                onClick={() => { setMode('REGISTER'); setError(null); setMessage(null); }}
                className="text-brand-500 hover:text-brand-600 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
              >
                Đăng ký lại
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
};
