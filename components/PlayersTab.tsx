
import React, { useState } from 'react';
import { Player, PlayerDetail } from '../types';
import { searchPlayers, fetchPlayerDetail } from '../services/geminiService';

const PlayersTab: React.FC = () => {
  const [query, setQuery] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerDetail | null>(null);
  const [fetchingDetail, setFetchingDetail] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const results = await searchPlayers(query);
    setPlayers(results);
    setLoading(false);
  };

  const showPlayerInfo = async (id: string) => {
    setFetchingDetail(true);
    const detail = await fetchPlayerDetail(id);
    setSelectedPlayer(detail);
    setFetchingDetail(false);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto py-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h2 className="text-3xl font-outfit font-bold text-white">Player Database</h2>
          <p className="text-slate-400 mt-1">Search through thousands of professional cricketers.</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:max-w-md">
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search players (e.g. Virat, Stokes...)"
            className="flex-1 glass rounded-2xl py-3.5 px-6 text-sm font-semibold outline-none focus:border-violet-500/50 transition-all border border-white/5"
          />
          <button className="bg-violet-600 hover:bg-violet-500 text-white font-bold px-8 rounded-2xl transition-all shadow-xl shadow-violet-500/20 active:scale-95">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-32 glass rounded-3xl"></div>)}
        </div>
      ) : players.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {players.map(p => (
            <div 
              key={p.id} 
              onClick={() => showPlayerInfo(p.id)}
              className="glass rounded-3xl p-6 hover:bg-white/5 cursor-pointer transition-all border border-white/5 flex items-center gap-5 group"
            >
              <div className="w-12 h-12 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400 font-bold text-xl group-hover:bg-violet-500 group-hover:text-white transition-all">
                {p.name[0]}
              </div>
              <div>
                <h3 className="font-bold text-white group-hover:text-violet-400 transition-colors">{p.name}</h3>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter mt-1">{p.country}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[3rem]">
          <p className="text-slate-600 font-medium">No results. Try searching for a cricketer's name.</p>
        </div>
      )}

      {/* Player Detail Modal */}
      {selectedPlayer && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setSelectedPlayer(null)}></div>
          <div className="relative glass w-full max-w-lg rounded-[3rem] p-8 border-white/10 shadow-2xl">
            <div className="flex justify-between items-start mb-10">
               <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-full bg-violet-600 flex items-center justify-center text-3xl font-bold text-white shadow-2xl shadow-violet-500/40">
                    {selectedPlayer.name[0]}
                  </div>
                  <div>
                    <h2 className="text-2xl font-outfit font-bold text-white">{selectedPlayer.name}</h2>
                    <span className="text-violet-400 font-bold text-sm tracking-widest uppercase">{selectedPlayer.country}</span>
                  </div>
               </div>
               <button onClick={() => setSelectedPlayer(null)} className="p-2 text-slate-500 hover:text-white transition-colors">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
               {[
                 { label: 'Role', value: selectedPlayer.role },
                 { label: 'Batting', value: selectedPlayer.battingStyle },
                 { label: 'Bowling', value: selectedPlayer.bowlingStyle || 'N/A' },
                 { label: 'Born', value: selectedPlayer.dateOfBirth.split('T')[0] },
                 { label: 'Birthplace', value: selectedPlayer.placeOfBirth, colSpan: 'col-span-2' }
               ].map((item, i) => (
                 <div key={i} className={`bg-white/5 rounded-2xl p-4 border border-white/5 ${item.colSpan || ''}`}>
                   <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">{item.label}</span>
                   <p className="text-sm font-bold text-slate-200">{item.value}</p>
                 </div>
               ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayersTab;
