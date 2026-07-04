import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchAuthSession } from 'aws-amplify/auth';
import { ArrowLeft, Trophy, Crown, Flame, Star, Sparkles } from 'lucide-react';

interface LeaderboardItem {
  rank: number;
  userId: string;
  name: string;
  avatar?: string;
  xp: number;
  level: number;
  streak: number;
}

export const Leaderboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const avatarsList = [
    { id: 'avatar-01', emoji: '💻', bg: 'bg-blue-600/20 border-blue-500 text-blue-400' },
    { id: 'avatar-02', emoji: '👩‍💻', bg: 'bg-pink-600/20 border-pink-500 text-pink-400' },
    { id: 'avatar-03', emoji: '🤖', bg: 'bg-purple-600/20 border-purple-500 text-purple-400' },
    { id: 'avatar-04', emoji: '🕵️', bg: 'bg-emerald-600/20 border-emerald-500 text-emerald-400' },
    { id: 'avatar-05', emoji: '🚀', bg: 'bg-orange-600/20 border-orange-500 text-orange-400' },
    { id: 'avatar-06', emoji: '🦊', bg: 'bg-yellow-600/20 border-yellow-500 text-yellow-400' },
    { id: 'avatar-07', emoji: '⚡', bg: 'bg-cyan-600/20 border-cyan-500 text-cyan-400' },
    { id: 'avatar-08', emoji: '🎓', bg: 'bg-teal-600/20 border-teal-500 text-teal-400' }
  ];

  const fetchLeaderboard = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;

    try {
      setLoading(true);
      setError(null);
      
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();

      const response = await fetch(`${apiUrl}/leaderboard`, {
        headers: {
          'Authorization': token || ''
        }
      });

      if (!response.ok) throw new Error('Không thể tải bảng xếp hạng');
      
      let data = await response.json();

      // Giải nén Non-Proxy response
      if (data && typeof data.body === 'string' && data.statusCode) {
        data = JSON.parse(data.body);
      }

      if (data && Array.isArray(data.leaderboard)) {
        setLeaderboard(data.leaderboard);
      } else {
        setLeaderboard([]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Phân chia Top 3
  const topThree = leaderboard.slice(0, 3);

  // Helper để lấy màu cup cho Top 3
  const getPodiumStyles = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          color: 'text-amber-400',
          bgColor: 'bg-amber-500/10',
          borderColor: 'border-amber-400/50',
          glow: 'shadow-amber-500/20',
          badgeSize: 'w-24 h-24 sm:w-28 sm:h-28 border-4 border-amber-400'
        };
      case 2:
        return {
          color: 'text-slate-300',
          bgColor: 'bg-slate-400/10',
          borderColor: 'border-slate-300/50',
          glow: 'shadow-slate-300/10',
          badgeSize: 'w-20 h-20 sm:w-24 sm:h-24 border-3 border-slate-300'
        };
      case 3:
        return {
          color: 'text-amber-700',
          bgColor: 'bg-amber-800/10',
          borderColor: 'border-amber-700/50',
          glow: 'shadow-amber-800/10',
          badgeSize: 'w-18 h-18 sm:w-22 sm:h-22 border-3 border-amber-700'
        };
      default:
        return {
          color: 'text-slate-400',
          bgColor: 'bg-slate-900',
          borderColor: 'border-slate-800',
          glow: '',
          badgeSize: 'w-16 h-16'
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Về Dashboard
          </button>
          <div className="flex items-center space-x-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span className="text-lg font-bold text-slate-200">Anh Hùng Bảng</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 text-sm">Đang tải bảng xếp hạng...</p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* PODIUM (TOP 3) DISPLAY */}
            {topThree.length > 0 && (
              <div className="flex flex-col sm:flex-row items-end justify-center space-y-6 sm:space-y-0 sm:space-x-6 pt-10 pb-6 relative">
                
                {/* HẠNG 2 */}
                {topThree[1] && (
                  <div className="flex flex-col items-center order-2 sm:order-1">
                    <div className="relative mb-3 flex items-center justify-center">
                      <div className={`rounded-full flex items-center justify-center overflow-hidden shadow-2xl relative text-2xl border-2 ${
                        avatarsList.find(a => a.id === topThree[1].avatar)?.bg || 'bg-slate-800 border-slate-700 text-slate-400'
                      } ${getPodiumStyles(2).badgeSize}`}>
                        {avatarsList.find(a => a.id === topThree[1].avatar)?.emoji || topThree[1].name[0].toUpperCase()}
                        
                        {/* Huy chương số 2 */}
                        <span className="absolute -bottom-1 -right-1 w-5.5 h-5.5 rounded-full bg-slate-400 text-dark-950 font-black text-[10px] flex items-center justify-center border-2 border-slate-950 shadow">
                          2
                        </span>
                      </div>
                      <Crown className="w-6 h-6 text-slate-300 absolute -top-4 rotate-[-15deg]" />
                    </div>
                    <span className="text-sm font-bold text-slate-200 text-center max-w-[120px] truncate">{topThree[1].name}</span>
                    <span className="text-xs text-indigo-400 font-semibold">LV {topThree[1].level}</span>
                    <div className="mt-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1 text-xs text-slate-300 font-bold flex items-center">
                      <Star className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                      {topThree[1].xp} XP
                    </div>
                  </div>
                )}

                {/* HẠNG 1 */}
                {topThree[0] && (
                  <div className="flex flex-col items-center order-1 sm:order-2 z-10 scale-105 sm:scale-110">
                    <div className="relative mb-3 flex items-center justify-center">
                      <div className={`rounded-full flex items-center justify-center overflow-hidden shadow-2xl relative text-3xl border-2 ${
                        avatarsList.find(a => a.id === topThree[0].avatar)?.bg || 'bg-amber-500/15 border-amber-400 text-amber-350'
                      } ${getPodiumStyles(1).badgeSize}`}>
                        {avatarsList.find(a => a.id === topThree[0].avatar)?.emoji || topThree[0].name[0].toUpperCase()}

                        {/* Huy chương số 1 */}
                        <span className="absolute -bottom-1 -right-1 w-6.5 h-6.5 rounded-full bg-amber-450 text-dark-950 font-black text-xs flex items-center justify-center border-2 border-slate-950 shadow">
                          1
                        </span>
                      </div>
                      <Crown className="w-8 h-8 text-amber-400 absolute -top-6 rotate-[0deg] drop-shadow-[0_0_10px_rgba(251,191,36,0.3)]" />
                      <Sparkles className="w-4 h-4 text-amber-300 absolute -right-2 top-0 animate-bounce" />
                    </div>
                    <span className="text-base font-extrabold text-amber-300 text-center max-w-[140px] truncate">{topThree[0].name}</span>
                    <span className="text-xs text-amber-400 font-bold">LV {topThree[0].level}</span>
                    <div className="mt-2 bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-1 text-xs text-amber-400 font-extrabold flex items-center">
                      <Star className="w-3.5 h-3.5 mr-1 text-amber-400" />
                      {topThree[0].xp} XP
                    </div>
                  </div>
                )}

                {/* HẠNG 3 */}
                {topThree[2] && (
                  <div className="flex flex-col items-center order-3">
                    <div className="relative mb-3 flex items-center justify-center">
                      <div className={`rounded-full flex items-center justify-center overflow-hidden shadow-2xl relative text-xl border-2 ${
                        avatarsList.find(a => a.id === topThree[2].avatar)?.bg || 'bg-slate-800 border-slate-700 text-slate-400'
                      } ${getPodiumStyles(3).badgeSize}`}>
                        {avatarsList.find(a => a.id === topThree[2].avatar)?.emoji || topThree[2].name[0].toUpperCase()}

                        {/* Huy chương số 3 */}
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-700 text-slate-100 font-bold text-[9px] flex items-center justify-center border-2 border-slate-950 shadow">
                          3
                        </span>
                      </div>
                      <Crown className="w-5 h-5 text-amber-700 absolute -top-3.5 rotate-[15deg]" />
                    </div>
                    <span className="text-sm font-bold text-slate-300 text-center max-w-[120px] truncate">{topThree[2].name}</span>
                    <span className="text-xs text-indigo-400 font-semibold">LV {topThree[2].level}</span>
                    <div className="mt-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1 text-xs text-slate-400 font-bold flex items-center">
                      <Star className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                      {topThree[2].xp} XP
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* BẢNG XẾP HẠNG (HẠNG 4 TRỞ ĐI) */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-md">
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Anh Hùng Luyện Tập</span>
                <span className="text-xs font-bold text-indigo-400">Cập nhật liên tục</span>
              </div>

              {leaderboard.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  Chưa có dữ liệu xếp hạng. Hãy là người đầu tiên luyện tập!
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  
                  {/* TOP 3 HÀNG BẢNG CHÂN THỰC */}
                  {leaderboard.map((item) => {
                    const isCurrentUser = item.userId === user?.userId;
                    const podium = getPodiumStyles(item.rank);
                    return (
                      <div
                        key={item.userId}
                        className={`flex items-center justify-between px-6 py-4 transition-colors ${
                          isCurrentUser 
                            ? 'bg-indigo-600/10 border-l-4 border-l-indigo-500' 
                            : 'hover:bg-slate-800/20'
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          {/* HẠNG */}
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                            item.rank <= 3 ? podium.bgColor + ' ' + podium.color : 'text-slate-500 bg-slate-900 border border-slate-800'
                          }`}>
                            {item.rank}
                          </div>
                          
                          {/* AVATAR TRÒN */}
                          <div className={`w-8.5 h-8.5 rounded-full border flex items-center justify-center text-sm font-bold shadow-md shrink-0 ${
                            avatarsList.find(a => a.id === item.avatar)?.bg || 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}>
                            {avatarsList.find(a => a.id === item.avatar)?.emoji || item.name[0].toUpperCase()}
                          </div>
                          
                          {/* TÊN & LEVEL */}
                          <div>
                            <span className={`text-sm font-bold block ${
                              isCurrentUser ? 'text-indigo-300' : 'text-slate-200'
                            }`}>
                              {item.name} {isCurrentUser && <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-650 text-white font-bold ml-1">Bạn</span>}
                            </span>
                            <span className="text-xs text-slate-400">Level {item.level}</span>
                          </div>
                        </div>

                        {/* XP & STREAK */}
                        <div className="flex items-center space-x-6">
                          {item.streak > 0 && (
                            <div className="flex items-center text-xs text-orange-400 font-bold bg-orange-950/20 border border-orange-900/30 px-2 py-1 rounded-lg">
                              <Flame className="w-3.5 h-3.5 mr-1 fill-orange-500 text-orange-500" />
                              {item.streak} ngày
                            </div>
                          )}
                          <div className="text-right">
                            <span className="text-sm font-extrabold text-slate-200 block">{item.xp}</span>
                            <span className="text-[10px] text-slate-500">XP Tích lũy</span>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                  
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
