
import React from 'react';
import { Match } from '../types';

interface MatchCardProps {
  match: Match;
  onClick: (match: Match) => void;
}

const MatchCard: React.FC<MatchCardProps> = ({ match, onClick }) => {
  const isLive = match.status === 'LIVE';

  const TeamIcon = ({ name, flag }: { name: string, flag?: string }) => (
    <div className="flex items-center gap-3">
      {flag ? (
        <img src={flag} alt={name} className="w-8 h-6 object-cover rounded shadow-sm border border-white/5" />
      ) : (
        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-sm">
          {name[0]}
        </div>
      )}
      <span className="font-outfit font-semibold text-lg truncate max-w-[120px]">{name}</span>
    </div>
  );

  return (
    <div 
      onClick={() => onClick(match)}
      className={`glass rounded-2xl p-5 hover:scale-[1.02] transition-all cursor-pointer border-l-4 ${
        isLive ? 'border-l-violet-500' : 'border-l-slate-600'
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs font-bold uppercase tracking-widest text-violet-400 bg-violet-400/10 px-2 py-1 rounded truncate max-w-[70%]">
          {match.tournament}
        </span>
        <span className={`text-xs font-bold px-2 py-1 rounded ${
          isLive ? 'bg-red-500/20 text-red-500 animate-pulse' : 'bg-slate-700 text-slate-300'
        }`}>
          {match.status}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <TeamIcon name={match.teams.home} flag={match.teams.homeFlag} />
          <span className="text-xl font-bold text-violet-400">{match.score?.home || '--'}</span>
        </div>

        <div className="flex justify-between items-center">
          <TeamIcon name={match.teams.away} flag={match.teams.awayFlag} />
          <span className="text-xl font-bold text-violet-400">{match.score?.away || '--'}</span>
        </div>
      </div>

      {match.score?.summary && (
        <div className="mt-4 pt-4 border-t border-slate-700">
          <p className="text-sm text-slate-400 italic">"{match.score.summary}"</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 uppercase tracking-wider font-bold">
        <div className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          <span className="truncate max-w-[100px]">{match.venue}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{match.startTime}</span>
        </div>
      </div>
    </div>
  );
};

export default MatchCard;
