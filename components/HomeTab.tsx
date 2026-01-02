
import React, { useState, useMemo } from 'react';
import { Match } from '../types';

interface HomeTabProps {
  matches: Match[];
  loading: boolean;
  onMatchClick: (match: Match) => void;
}

const HomeTab: React.FC<HomeTabProps> = ({ matches, loading, onMatchClick }) => {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showAllMatches, setShowAllMatches] = useState(false);
  const [currentDate] = useState(new Date());

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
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
  }, [currentDate]);

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const yearName = currentDate.getFullYear();

  const getMatchesForDay = (dayNum: number) => {
    const searchMonth = currentDate.toLocaleString('default', { month: 'short' }).toLowerCase();
    return matches.filter(m => {
      const matchTime = m.startTime.toLowerCase();
      const dayStr = dayNum.toString();
      return (matchTime.includes(searchMonth) && matchTime.includes(dayStr)) || 
             (m.status === 'LIVE' && dayNum === new Date().getDate());
    });
  };

  const activeMatches = selectedDay ? getMatchesForDay(selectedDay) : [];
  const displayMatches = showAllMatches ? activeMatches : activeMatches.slice(0, 2);

  const handleDayClick = (day: number) => {
    if (selectedDay === day) {
      setSelectedDay(null);
      setShowAllMatches(false);
    } else {
      setSelectedDay(day);
      setShowAllMatches(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row items-start justify-center py-10 gap-10 lg:gap-16 px-4 max-w-6xl mx-auto">
      {/* Calendar Section */}
      <div className="calendar-container w-full max-w-[440px] rounded-[3rem] p-10 relative">
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold font-outfit text-white">
              {monthName} <span className="text-slate-600 font-medium ml-1">{yearName}</span>
            </h2>
          </div>
          <div className="flex flex-col items-end">
             <span className="text-[9px] font-bold text-slate-700 uppercase tracking-[0.2em] mb-1">Status</span>
             <div className="bg-[#1a1333] px-3 py-1 rounded-full border border-white/5 flex items-center gap-2">
                <span className="text-[11px] font-bold text-white">98%</span>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-6">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
            <div key={day} className="text-[11px] font-bold text-slate-700 text-center tracking-widest">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 gap-x-1">
          {daysInMonth.map((item, idx) => {
            const dayMatches = item.current ? getMatchesForDay(item.day) : [];
            const isSelected = selectedDay === item.day && item.current;
            const isToday = item.current && item.day === new Date().getDate();
            
            return (
              <div 
                key={idx}
                onClick={() => item.current && handleDayClick(item.day)}
                className={`
                  relative h-14 flex flex-col items-center justify-center rounded-2xl cursor-pointer day-node transition-all
                  ${!item.current ? 'text-slate-800 pointer-events-none opacity-20' : 'text-slate-400'}
                  ${isSelected ? 'bg-violet-500/20 text-white border border-violet-500/20' : ''}
                  ${isToday && !isSelected ? 'border border-white/10' : ''}
                `}
              >
                <span className={`text-sm font-bold font-outfit ${isToday ? 'text-violet-400' : ''}`}>{item.day}</span>
                {item.current && dayMatches.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-0.5 mt-2 max-w-[20px]">
                    {dayMatches.slice(0, 4).map((_, mi) => (
                      <div key={mi} className={`dot-accent ${mi % 3 === 0 ? 'bg-violet-500' : mi % 3 === 1 ? 'bg-indigo-500' : 'bg-fuchsia-400'}`}></div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* HIGH FIDELITY MATCH POPOUT CARD */}
        {selectedDay && activeMatches.length > 0 && (
          <div className="popout-card absolute -left-12 bottom-4 z-50 w-[280px] bg-[#111111] rounded-[2.5rem] p-3 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.9)] border border-white/10 pointer-events-auto flex flex-col gap-3">
             <div className="bg-[#1c1c1c] rounded-full px-5 py-2.5 flex justify-between items-center">
                <span className="text-sm font-bold text-white/90">
                  {selectedDay === new Date().getDate() ? 'Today' : `${monthName.slice(0,3)} ${selectedDay}`}
                </span>
                <span className="w-6 h-6 rounded-full bg-violet-400/10 flex items-center justify-center text-[11px] font-bold text-violet-400/80">
                  {activeMatches.length}
                </span>
             </div>

             <div className="space-y-2 px-1">
               {displayMatches.map((m, idx) => {
                 const isHighlighted = idx === 0 || m.status === 'LIVE';
                 return (
                   <div 
                     key={m.id} 
                     onClick={() => onMatchClick(m)}
                     className={`
                       relative rounded-[2rem] p-5 cursor-pointer transition-all hover:scale-[1.02] flex items-center justify-between
                       ${isHighlighted ? 'bg-[#988ef1] text-black' : 'bg-[#1c1c1c] text-white'}
                     `}
                   >
                     <div className="flex-1 min-w-0 pr-2">
                       <h4 className="text-sm font-bold truncate tracking-tight">{m.teams.home}</h4>
                       <p className={`text-[10px] mt-0.5 font-bold uppercase ${isHighlighted ? 'text-black/60' : 'text-slate-500'}`}>
                         {m.startTime.includes(',') ? m.startTime.split(',')[1].trim() : m.startTime}
                       </p>
                     </div>
                     <div className="flex items-center -space-x-2">
                       {m.teams.homeFlag ? (
                         <img src={m.teams.homeFlag} className={`w-7 h-7 rounded-full border-2 ${isHighlighted ? 'border-[#988ef1]' : 'border-[#1c1c1c]'} object-cover bg-slate-800`} alt="Home" />
                       ) : (
                         <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${isHighlighted ? 'bg-black/10 border-[#988ef1] text-black' : 'bg-slate-800 border-[#1c1c1c] text-slate-400'}`}>
                           {m.teams.home[0]}
                         </div>
                       )}
                       {m.teams.awayFlag ? (
                         <img src={m.teams.awayFlag} className={`w-7 h-7 rounded-full border-2 ${isHighlighted ? 'border-[#988ef1]' : 'border-[#1c1c1c]'} object-cover bg-slate-800`} alt="Away" />
                       ) : (
                         <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${isHighlighted ? 'bg-black/10 border-[#988ef1] text-black' : 'bg-slate-800 border-[#1c1c1c] text-slate-400'}`}>
                           {m.teams.away[0]}
                         </div>
                       )}
                     </div>
                   </div>
                 );
               })}
             </div>

             {activeMatches.length > 2 && (
               <div className="flex justify-center py-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setShowAllMatches(!showAllMatches); }}
                    className="p-1 text-violet-400/80 hover:text-white transition-all transform hover:scale-110"
                  >
                    <svg className={`w-6 h-6 transition-transform ${showAllMatches ? 'rotate-45' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
               </div>
             )}
          </div>
        )}
      </div>

      {/* Sidebar Metrics */}
      <div className="w-full max-w-[340px] flex flex-col gap-10">
         <div className="glass rounded-[2.5rem] p-8 flex flex-col gap-6 border-white/5">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white tracking-wide">Market Pulse</h3>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold text-white">70%</span>
                <span className="text-[10px] font-bold text-violet-400">+10%</span>
              </div>
            </div>
            <div className="flex items-end justify-between h-24 gap-3 px-1">
              {[35, 60, 45, 85, 30, 95, 40].map((h, i) => (
                <div key={i} className="flex-1 bg-slate-800/50 rounded-full relative overflow-hidden h-full">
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
              <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-[0.2em]">Reminders</h3>
            </div>
            <div className="space-y-3">
              {[
                { time: '02:50 PM', title: 'Live Match Updates', status: 'Ongoing', color: 'bg-violet-500' },
                { time: '03:30 PM', title: 'Session Analysis', status: 'Upcoming', color: 'bg-indigo-700' }
              ].map((r, i) => (
                <div key={i} className="glass rounded-3xl p-5 flex justify-between items-center border-white/5 hover:bg-white/5 transition-all cursor-pointer group">
                  <div className="flex items-center gap-5">
                    <span className="text-sm font-bold text-white w-16">{r.time.split(' ')[0]}</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">{r.title}</h4>
                      <span className="text-[9px] font-bold text-slate-600 mt-1 block uppercase tracking-tighter">Sync complete</span>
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
