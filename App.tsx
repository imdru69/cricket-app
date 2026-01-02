
import React, { useState, useEffect, useCallback } from 'react';
import { Match, MatchStatus, MatchDetails, GroundingSource, Series } from './types';
import { fetchLiveMatches, analyzeMatch, fetchSeriesList } from './services/geminiService';
import HomeTab from './components/HomeTab';
import MatchDashboard from './components/MatchDashboard';
import SeriesList from './components/SeriesList';
import PlayersTab from './components/PlayersTab';

type TabID = 'HOME' | 'CALENDAR' | 'SERIES' | 'PLAYERS';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabID>('HOME');
  const [matches, setMatches] = useState<Match[]>([]);
  const [series, setSeries] = useState<Series[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingSeries, setLoadingSeries] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [analysis, setAnalysis] = useState<MatchDetails | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<MatchStatus | 'ALL'>('ALL');
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [seriesQuery, setSeriesQuery] = useState('');

  // Hash-based Routing (Web Compatibility)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toUpperCase() as TabID;
      const validTabs: TabID[] = ['HOME', 'CALENDAR', 'SERIES', 'PLAYERS'];
      if (validTabs.includes(hash)) {
        setActiveTab(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Initial load

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const updateTab = (tab: TabID) => {
    setActiveTab(tab);
    window.location.hash = tab.toLowerCase();
  };

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (selectedMatch) setSelectedMatch(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedMatch]);

  const loadMatches = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await fetchLiveMatches();
      setMatches(data.matches);
      setSources(data.sources);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  const loadSeries = useCallback(async (query: string = '') => {
    setLoadingSeries(true);
    try {
      const data = await fetchSeriesList(query);
      setSeries(data);
    } catch (err) { console.error(err); }
    finally { setLoadingSeries(false); }
  }, []);

  useEffect(() => { loadMatches(); }, [loadMatches]);
  useEffect(() => { if (activeTab === 'SERIES') loadSeries(seriesQuery); }, [activeTab, loadSeries, seriesQuery]);

  const handleMatchClick = async (match: Match) => {
    window.history.pushState({ modalOpen: true }, '');
    setSelectedMatch(match);
    setAnalysis(null);
    setAnalyzing(true);
    try {
      const data = await analyzeMatch(match);
      setAnalysis(data);
    } catch (err) { console.error(err); }
    finally { setAnalyzing(false); }
  };

  const closeModal = () => {
    if (window.history.state?.modalOpen) window.history.back();
    setSelectedMatch(null);
  };

  return (
    <div className="min-h-screen bg-[#080112] pb-44 selection:bg-violet-500/30">
      <nav className="sticky top-0 z-50 glass border-b border-white/5 px-8 py-5 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => updateTab('HOME')}>
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center font-bold text-white shadow-lg shadow-violet-600/20">D</div>
          <h1 className="font-outfit text-2xl font-bold tracking-tight text-white select-none">TheD</h1>
        </div>
        
        <button 
          onClick={() => activeTab === 'SERIES' ? loadSeries(seriesQuery) : loadMatches(true)}
          disabled={refreshing || loadingSeries}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 transition-all active:scale-90"
          aria-label="Refresh data"
        >
          <svg className={`w-5 h-5 text-violet-400 ${refreshing || loadingSeries ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {activeTab === 'HOME' && <HomeTab matches={matches} loading={loading} onMatchClick={handleMatchClick} />}
        {activeTab === 'CALENDAR' && <MatchDashboard matches={matches} loading={loading} activeFilter={activeFilter} setActiveFilter={setActiveFilter} onMatchClick={handleMatchClick} />}
        {activeTab === 'SERIES' && <SeriesList series={series} loading={loadingSeries} onSearch={setSeriesQuery} onMatchClick={handleMatchClick} />}
        {activeTab === 'PLAYERS' && <PlayersTab />}
      </main>

      {/* Modern Floating Web Navigation */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[90] flex items-center justify-center w-full px-4">
        <div className="glass rounded-[3rem] p-2 flex items-center gap-2 shadow-[0_40px_100px_-20px_rgba(0,0,0,1)] border border-white/10 backdrop-blur-3xl px-6 py-2.5">
          {[
            { id: 'HOME', icon: 'M12 2L14.5 8.5L21 11L14.5 13.5L12 20L9.5 13.5L3 11L9.5 8.5L12 2Z' },
            { id: 'CALENDAR', icon: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z' },
            { id: 'SERIES', icon: 'M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z' },
            { id: 'PLAYERS', icon: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => updateTab(tab.id as TabID)}
              className={`relative flex items-center justify-center w-12 h-12 transition-all duration-500 rounded-full ${activeTab === tab.id ? 'bg-white shadow-xl shadow-white/20' : 'hover:bg-white/5 opacity-50'}`}
            >
              <svg className={`relative w-6 h-6 ${activeTab === tab.id ? 'text-black' : 'text-white'}`} viewBox="0 0 24 24" fill="currentColor">
                <path d={tab.icon} />
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* Match Detail Pop-over */}
      {selectedMatch && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={closeModal}></div>
          <div className="relative glass w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[3.5rem] shadow-2xl border border-white/10 no-scrollbar popout-card">
            <div className="sticky top-0 z-10 p-8 bg-[#0f0a1a]/80 backdrop-blur-xl border-b border-white/5 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-outfit font-bold text-white tracking-tight">{selectedMatch.teams.home} vs {selectedMatch.teams.away}</h3>
                <p className="text-xs font-bold text-violet-400 uppercase tracking-[0.2em] mt-1">{selectedMatch.tournament}</p>
              </div>
              <button onClick={closeModal} className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-slate-500 transition-all active:scale-90"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>

            <div className="p-8 space-y-12">
              {analysis?.rawMatchInfo?.score && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.rawMatchInfo.score.map((inn: any, i: number) => (
                    <div key={i} className="bg-white/5 rounded-[2.5rem] p-6 border border-white/5">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{inn.inning}</span>
                        <span className="text-xs font-bold text-violet-400">{inn.o} Overs</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-outfit font-bold text-white">{inn.r}</span>
                        <span className="text-xl font-bold text-slate-500">/ {inn.w}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {analyzing ? (
                <div className="flex flex-col items-center py-10 gap-6">
                   <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent animate-spin rounded-full"></div>
                   <div className="text-center">
                     <p className="text-white font-bold tracking-tight">Syncing Neural Insights...</p>
                     <p className="text-slate-500 text-xs mt-2 uppercase tracking-widest">Aggregating Global Match Metadata</p>
                   </div>
                </div>
              ) : analysis && (
                <div className="space-y-12 animate-in fade-in duration-500">
                  <section>
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-600 mb-6">AI Tactical Summary</h4>
                    <div className="p-8 bg-violet-600/5 rounded-[2.5rem] border border-violet-500/10">
                      <p className="text-slate-200 leading-relaxed font-medium whitespace-pre-wrap">{analysis.historicalContext}</p>
                    </div>
                  </section>
                  
                  {analysis.groundingSources.length > 0 && (
                    <section>
                      <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-600 mb-6">Verified Coverage</h4>
                      <div className="flex flex-wrap gap-3">
                        {analysis.groundingSources.map((s, idx) => (
                          <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="px-5 py-3 glass rounded-full text-xs font-bold text-slate-400 hover:text-white hover:border-violet-500/50 transition-all">{s.title}</a>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
