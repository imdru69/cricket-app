
import React, { useState, useMemo } from 'react';
import { Match } from '../types';

interface HomeTabProps {
  matches: Match[];
  loading: boolean;
  onMatchClick: (match: Match) => void;
}

const HomeTab: React.FC<HomeTabProps> = ({ matches, loading, onMatchClick }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());
  const [showAllMatches, setShowAllMatches] = useState(false);

  const daysInMonth = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const padding = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      padding.push({ day: prevMonthLastDay - i, current: false });
    }
    
    const current = [];
    for (let i = 1; i <= totalDays; i++) {
      current.push({ day: i, current: true });
    }
    
    const nextMonthPadding = 42 - (padding.length + current.length);
    const after = [];
    for (let i = 1; i <= nextMonthPadding; i++) {
      after.push({ day: i, current: false });
    }
    
    return [...padding, ...current, ...after];
  }, [viewDate]);

  const monthName = viewDate.toLocaleString('default', { month: 'long' });
  const yearName = viewDate.getFullYear();

  const getMatchesForDay = (dayNum: number) => {
    const searchMonth = viewDate.toLocaleString('default', { month: 'short' }).toLowerCase();
    return matches.filter(m => {
      const matchTime = m.startTime.toLowerCase();
      const dayStr = dayNum.toString();
      const isToday = dayNum === new Date().getDate() && 
                      viewDate.getMonth() === new Date().getMonth() && 
                      viewDate.getFullYear() === new Date().getFullYear();

      return (matchTime.includes(searchMonth) && matchTime.includes(dayStr)) || 
             (m.status === 'LIVE' && isToday);
    });
  };

  const activeMatches = selectedDay ? getMatchesForDay(selectedDay) : [];
  const displayMatches = showAllMatches ? activeMatches : activeMatches.slice(0, 3);

  const handleDayClick = (day: number) => {
    setSelectedDay(selectedDay === day ? null : day);
    setShowAllMatches(false);
  };

  const changeMonth = (offset: number) => {
    const next = new Date(viewDate);
    next.setMonth(next.getMonth() + offset);
    setViewDate(next);
    setSelectedDay(null);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && 
           viewDate.getMonth() === today.getMonth() && 
           viewDate.getFullYear() === today.getFullYear();
  };

  return (
    <div className="flex flex-col lg:flex-row items-start justify-center py-6 lg:py-10 gap-8 lg:gap-16 px-4 max-w-6xl mx-auto page-transition">
      {/* Calendar Section */}
      <div className="calendar-container w-full max-w-[440px] rounded-[3rem] p-8 lg:p-10 relative">
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold font-outfit text-white">
              {monthName} <span className="text-slate-600 font-medium ml-1">{yearName}</span>
            </h2>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => changeMonth(-1)}
              className="p-2.5 rounded-full glass hover:bg-white/10 transition-all text-slate-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button 
              onClick={() => changeMonth(1)}
              className="p-2.5 rounded-full glass hover:bg-white/10 transition-all text-slate-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-6">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
            <div key={day} className="text-[10px] font-bold text-slate-700 text-center tracking-widest">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 gap-x-1">
          {daysInMonth.map((item, idx) => {
            const dayMatches = item.current ? getMatchesForDay(item.day) : [];
            const isSel = selectedDay === item.day && item.current;
            const isTod = item.current && isToday(item.day);
            
            return (
              <div 
                key={idx}
                onClick={() => item.current && handleDayClick(item.day)}
                className={`
                  relative h-14 flex flex-col items-center justify-center rounded-2xl cursor-pointer day-node
                  ${!item.current ? 'text-slate-800 pointer-events-none opacity-10' : 'text-slate-400'}
                  ${isSel ? 'bg-violet-500/20 text-white border border-violet-500/20 shadow-lg shadow-violet-500/5' : ''}
                  ${isTod && !isSel ? 'border border-white/10' : ''}
                  hover:bg-white/5
                `}
              >
                <span className={`text-sm font-bold font-outfit ${isTod ? 'text-violet-400' : ''}`}>{item.day}</span>
                {item.current && dayMatches.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-0.5 mt-2 max-w-[24px]">
                    {dayMatches.slice(0, 4).map((_, mi) => (
                      <div key={mi} className={`dot-accent ${mi % 3 === 0 ? 'bg-violet-500' : mi % 3 === 1 ? 'bg-indigo-500' : 'bg-fuchsia-400'}`}></div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* CALENDAR MATCH POPOUT CARD */}
        {selectedDay && activeMatches.length > 0 && (
          <div className="popout-card absolute -left-4 lg:-left-12 -bottom-20 lg:bottom-4 z-50 w-[300px] bg-[#111111] rounded-[2.5rem] p-4 border border-white/10 flex flex-col gap-3 shadow-[0_40px_80px_-10px_rgba(0,0,0,1)]">
             <div className="bg-[#1c1c1c] rounded-full px-5 py-2.5 flex justify-between items-center">
                <span className="text-sm font-bold text-white/90">
                  {isToday(selectedDay) ? 'Today' : `${monthName.slice(0,3)} ${selectedDay}`}
                </span>
                <span className="bg-violet-500/10 px-3 py-1 rounded-full text-[11px] font-bold text-violet-400">
                  {activeMatches.length} Matches
                </span>
             </div>

             <div className="space-y-2.5 max-h-[300px] overflow-y-auto no-scrollbar">
               {displayMatches.map((m) => {
                 const isLive = m.status === 'LIVE';
                 return (
                   <div 
                     key={m.id} 
                     onClick={() => onMatchClick(m)}
                     className={`
                       relative rounded-[1.8rem] p-4 cursor-pointer transition-all hover:scale-[1.03] flex items-center justify-between
                       ${isLive ? 'bg-violet-600 text-white' : 'bg-[#1c1c1c] text-white hover:bg-[#222]'}
                     `}
                   >
                     <div className="flex-1 min-w-0 pr-2">
                       <h4 className="text-xs font-bold truncate tracking-tight uppercase">{m.teams.home}</h4>
                       <p className={`text-[10px] mt-1 font-bold ${isLive ? 'text-white/70' : 'text-slate-500'}`}>
                         {m.startTime.includes(',') ? m.startTime.split(',')[1].trim() : m.startTime}
                       </p>
                     </div>
                     <div className="flex items-center -space-x-2.5">
                       {m.teams.homeFlag ? (
                         <img src={m.teams.homeFlag} className={`w-8 h-8 rounded-full border-2 ${isLive ? 'border-violet-600' : 'border-[#1c1c1c]'} object-cover bg-slate-800`} alt="Home" />
                       ) : (
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${isLive ? 'bg-black/20 border-violet-600' : 'bg-slate-800 border-[#1c1c1c] text-slate-400'}`}>{m.teams.home[0]}</div>
                       )}
                       {m.teams.awayFlag ? (
                         <img src={m.teams.awayFlag} className={`w-8 h-8 rounded-full border-2 ${isLive ? 'border-violet-600' : 'border-[#1c1c1c]'} object-cover bg-slate-800`} alt="Away" />
                       ) : (
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${isLive ? 'bg-black/20 border-violet-600' : 'bg-slate-800 border-[#1c1c1c] text-slate-400'}`}>{m.teams.away[0]}</div>
                       )}
                     </div>
                   </div>
                 );
               })}
             </div>

             {activeMatches.length > 3 && (
               <button 
                  onClick={(e) => { e.stopPropagation(); setShowAllMatches(!showAllMatches); }}
                  className="w-full py-2.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:text-white transition-all"
               >
                 {showAllMatches ? 'Show Less' : `View ${activeMatches.length - 3} More`}
               </button>
             )}
          </div>
        )}
      </div>

      {/* Sidebar Metrics */}
      <div className="w-full max-w-[340px] flex flex-col gap-8 lg:gap-10">
         <div className="glass rounded-[2.5rem] p-8 flex flex-col gap-6 border-white/5 shadow-xl">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white tracking-wide font-outfit">Engagement Pulse</h3>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold text-white">84%</span>
                <span className="text-[10px] font-bold text-violet-400">+12%</span>
              </div>
            </div>
            <div className="flex items-end justify-between h-24 gap-3 px-1">
              {[45, 75, 55, 95, 40, 100, 60].map((h, i) => (
                <div key={i} className="flex-1 bg-slate-800/30 rounded-full relative overflow-hidden h-full">
                  <div 
                    className={`absolute bottom-0 w-full rounded-full transition-all duration-1000 ${i === 5 ? 'bg-violet-400' : 'bg-slate-700'}`} 
                    style={{ height: `${h}%` }}
                  ></div>
                </div>
              ))}
            </div>
         </div>

         <div className="space-y-6">
            <div className="flex justify-between items-center ml-2">
              <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-[0.2em]">Global Feed</h3>
            </div>
            <div className="space-y-3">
              {[
                { time: 'Live Now', title: 'Real-time Telemetry', status: 'Ongoing', color: 'bg-violet-500' },
                { time: '10m ago', title: 'Stats Engine Sync', status: 'Idle', color: 'bg-slate-700' }
              ].map((r, i) => (
                <div key={i} className="glass rounded-3xl p-5 flex justify-between items-center border-white/5 hover:bg-white/5 transition-all cursor-pointer group">
                  <div className="flex items-center gap-5">
                    <span className="text-[10px] font-bold text-slate-500 w-14 uppercase">{r.time}</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">{r.title}</h4>
                      <span className="text-[9px] font-bold text-slate-600 mt-1 block uppercase tracking-tighter">Network Active</span>
                    </div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${r.color} ${r.status === 'Ongoing' ? 'animate-pulse' : ''}`}></div>
                </div>
              ))}
            </div>
         </div>
      </div>
    </div>
  );
};

export default HomeTab;
