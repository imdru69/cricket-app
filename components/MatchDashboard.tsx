
import React from 'react';
import { Match, MatchStatus } from '../types';
import MatchCard from './MatchCard';

interface MatchDashboardProps {
  matches: Match[];
  loading: boolean;
  activeFilter: MatchStatus | 'ALL';
  setActiveFilter: (filter: MatchStatus | 'ALL') => void;
  onMatchClick: (match: Match) => void;
}

const MatchDashboard: React.FC<MatchDashboardProps> = ({ 
  matches, 
  loading, 
  activeFilter, 
  setActiveFilter, 
  onMatchClick 
}) => {
  const filteredMatches = matches.filter(m => activeFilter === 'ALL' || m.status === activeFilter);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-3xl font-outfit font-bold">Global Calendar</h2>
          <p className="text-slate-400 mt-1">International and domestic fixtures from across the globe.</p>
        </div>
        
        <div className="flex gap-1 bg-slate-800/50 p-1 rounded-xl w-fit overflow-x-auto">
          {(['ALL', 'LIVE', 'UPCOMING', 'FINISHED'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                activeFilter === filter 
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20' 
                : 'text-slate-400 hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 glass rounded-2xl"></div>
          ))}
        </div>
      ) : filteredMatches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map(match => (
            <MatchCard 
              key={match.id} 
              match={match} 
              onClick={onMatchClick}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-800 mb-4">
            <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold">No matches found</h3>
          <p className="text-slate-500">Try changing your filters or refreshing the feed.</p>
        </div>
      )}
    </div>
  );
};

export default MatchDashboard;
