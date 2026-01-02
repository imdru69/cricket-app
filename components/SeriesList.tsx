
import React, { useState } from 'react';
import { Series, Match } from '../types';
import { fetchSeriesInfo } from '../services/geminiService';

interface SeriesListProps {
  series: Series[];
  loading: boolean;
  onSearch: (query: string) => void;
  onMatchClick: (match: Match) => void;
}

const SeriesList: React.FC<SeriesListProps> = ({ series, loading, onSearch, onMatchClick }) => {
  const [query, setQuery] = useState('');
  const [selectedSeriesId, setSelectedSeriesId] = useState<string | null>(null);
  const [seriesMatches, setSeriesMatches] = useState<Match[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  const viewSeriesMatches = async (id: string) => {
    setSelectedSeriesId(id);
    setLoadingMatches(true);
    const matches = await fetchSeriesInfo(id);
    setSeriesMatches(matches);
    setLoadingMatches(false);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-outfit font-bold text-white">Tournaments & Series</h2>
          <p className="text-slate-400 mt-1">Global series list and detailed schedules.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 w-full md:max-w-md">
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search series (e.g. IPL, Ashes...)"
            className="w-full glass rounded-2xl py-3.5 px-6 text-sm font-semibold border border-white/5 outline-none focus:border-violet-500/50"
          />
          <button type="submit" className="bg-violet-600 hover:bg-violet-500 text-white font-bold px-8 rounded-2xl active:scale-95 shadow-xl shadow-violet-500/20 transition-all">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-56 glass rounded-3xl"></div>)}
        </div>
      ) : series.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {series.map((s) => (
            <div key={s.id} className="glass rounded-[2rem] p-7 hover:border-white/20 transition-all border border-white/5 flex flex-col justify-between group">
              <div>
                <div className="flex justify-between items-start mb-5">
                  <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest bg-violet-400/10 px-2.5 py-1 rounded">
                    {s.matches} Matches
                  </span>
                  <button 
                    onClick={() => viewSeriesMatches(s.id)}
                    className="text-[10px] font-bold text-white/40 hover:text-white transition-colors"
                  >
                    SQUAD & SCHEDULE →
                  </button>
                </div>
                
                <h3 className="text-xl font-outfit font-bold text-white mb-2 line-clamp-2 leading-tight">
                  {s.name}
                </h3>
                
                <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-6">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{s.startDate} — {s.endDate}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/5 rounded-2xl p-3.5 text-center group-hover:bg-violet-500/5 transition-colors">
                  <div className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">TEST</div>
                  <div className="text-xl font-bold text-white">{s.test}</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-3.5 text-center group-hover:bg-violet-500/5 transition-colors">
                  <div className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">ODI</div>
                  <div className="text-xl font-bold text-white">{s.odi}</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-3.5 text-center group-hover:bg-violet-500/5 transition-colors">
                  <div className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">T20</div>
                  <div className="text-xl font-bold text-white">{s.t20}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[3rem]">
          <p className="text-slate-500 font-medium">No series found.</p>
        </div>
      )}

      {/* Series Matches Modal */}
      {selectedSeriesId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setSelectedSeriesId(null)}></div>
          <div className="relative glass w-full max-w-2xl max-h-[80vh] flex flex-col rounded-[3rem] border-white/10 shadow-2xl">
            <div className="p-8 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-xl font-outfit font-bold text-white">Series Schedule</h2>
              <button onClick={() => setSelectedSeriesId(null)} className="p-2 text-slate-500 hover:text-white transition-colors">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 no-scrollbar">
              {loadingMatches ? (
                <div className="space-y-4">
                  {[1,2,3,4].map(i => <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse"></div>)}
                </div>
              ) : seriesMatches.map(m => (
                <div 
                  key={m.id} 
                  onClick={() => { setSelectedSeriesId(null); onMatchClick(m); }}
                  className="bg-white/5 p-5 rounded-3xl border border-transparent hover:border-violet-500/30 transition-all cursor-pointer flex justify-between items-center group"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <h4 className="text-sm font-bold text-white truncate">{m.name}</h4>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mt-1">{m.venue}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-bold text-violet-400 bg-violet-400/10 px-2 py-1 rounded">{m.format}</span>
                    <svg className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeriesList;
