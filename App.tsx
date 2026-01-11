
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Area, 
  AreaChart 
} from 'recharts';
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  History, 
  User, 
  Flag,
  ChevronDown,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { F1_DRIVERS, METRICS } from './constants';
import { MetricType, DriverHistory, SeasonStat } from './types';
import { fetchDriverStats } from './geminiService';

const App: React.FC = () => {
  const [selectedDriverId, setSelectedDriverId] = useState<string>(F1_DRIVERS[0].id);
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('points');
  const [data, setData] = useState<DriverHistory | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const selectedDriver = useMemo(() => 
    F1_DRIVERS.find(d => d.id === selectedDriverId) || F1_DRIVERS[0], 
  [selectedDriverId]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchDriverStats(selectedDriver.name);
        // Sort stats by season ascending for chart
        result.stats.sort((a, b) => a.season - b.season);
        setData(result);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch driver performance data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [selectedDriver]);

  const bestSeason = useMemo(() => {
    if (!data) return null;
    return [...data.stats].sort((a, b) => (b[selectedMetric] || 0) - (a[selectedMetric] || 0))[0];
  }, [data, selectedMetric]);

  const totalStats = useMemo(() => {
    if (!data) return { wins: 0, points: 0, podiums: 0 };
    return data.stats.reduce((acc, curr) => ({
      wins: acc.wins + curr.wins,
      points: acc.points + curr.points,
      podiums: acc.podiums + curr.podiums,
    }), { wins: 0, points: 0, podiums: 0 });
  }, [data]);

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-white/10 px-4 py-4 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 p-2 rounded-lg shadow-lg shadow-red-600/20">
            <Trophy className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-racing text-xl md:text-2xl font-black tracking-tight uppercase italic">Driver Performance</h1>
            <p className="text-xs text-white/40 font-medium tracking-widest uppercase">Formula 1 Analytics</p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4 overflow-x-auto pb-1 md:pb-0">
          <div className="relative group">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
            <select 
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="bg-white/5 border border-white/10 text-sm font-medium rounded-xl pl-9 pr-10 py-2.5 outline-none hover:bg-white/10 transition-all appearance-none cursor-pointer min-w-[180px]"
            >
              {F1_DRIVERS.map(driver => (
                <option key={driver.id} value={driver.id}>{driver.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>

          <div className="relative group">
            <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
            <select 
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value as MetricType)}
              className="bg-white/5 border border-white/10 text-sm font-medium rounded-xl pl-9 pr-10 py-2.5 outline-none hover:bg-white/10 transition-all appearance-none cursor-pointer min-w-[140px]"
            >
              {METRICS.map(metric => (
                <option key={metric.value} value={metric.value}>{metric.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
            <p className="text-white/60 animate-pulse font-medium">Crunching historical F1 data with Gemini...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] glass-card rounded-3xl p-12 border-red-500/20">
            <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
            <p className="text-white/60 mb-6 text-center">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-full font-bold transition-colors"
            >
              Retry
            </button>
          </div>
        ) : data && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Top Row: Highlights and Career Summary */}
            <div className="lg:col-span-12 space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-4xl md:text-6xl font-black font-racing uppercase italic text-white mb-2">{selectedDriver.name}</h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider">{selectedDriver.nationality}</span>
                    <span className="px-3 py-1 bg-red-600/20 text-red-400 border border-red-500/30 rounded-full text-xs font-bold uppercase tracking-wider">{selectedDriver.currentTeam || 'Retired / Legend'}</span>
                    <span className="text-white/40 text-sm italic font-medium">Career: {data.stats[0].season} - {data.stats[data.stats.length - 1].season}</span>
                  </div>
                </div>
                <div className="w-full md:w-auto glass-card rounded-2xl p-4 md:p-6 border-white/5">
                  <p className="text-sm md:text-base text-white/80 leading-relaxed max-w-xl italic">
                    "{data.summary}"
                  </p>
                </div>
              </div>

              {/* Stats Overview Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <StatCard icon={<History />} label="Seasons" value={data.stats.length} color="text-blue-400" />
                <StatCard icon={<Trophy />} label="Wins" value={totalStats.wins} color="text-yellow-400" />
                <StatCard icon={<TrendingUp />} label="Podiums" value={totalStats.podiums} color="text-orange-400" />
                <StatCard icon={<Target />} label="Points" value={totalStats.points.toLocaleString()} color="text-green-400" />
              </div>
            </div>

            {/* Middle Row: Main Chart and Best Season Card */}
            <div className="lg:col-span-8 space-y-6">
              <div className="glass-card rounded-3xl p-6 border-white/5">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-racing text-lg font-bold uppercase tracking-wide flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-red-500" />
                    Career {METRICS.find(m => m.value === selectedMetric)?.label}
                  </h3>
                  <div className="flex items-center gap-4 text-xs font-bold text-white/40">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-600"></div>
                      <span>PERFORMANCE</span>
                    </div>
                  </div>
                </div>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.stats} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis 
                        dataKey="season" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }}
                        dx={-10}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area 
                        type="monotone" 
                        dataKey={selectedMetric} 
                        stroke="#dc2626" 
                        strokeWidth={4} 
                        fillOpacity={1} 
                        fill="url(#colorMetric)" 
                        animationDuration={1500}
                        activeDot={{ r: 8, fill: '#dc2626', stroke: '#fff', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Sidebar Column: Best Season Highlight */}
            <div className="lg:col-span-4 space-y-6">
              {bestSeason && (
                <div className="relative overflow-hidden group bg-gradient-to-br from-red-600 to-red-900 rounded-3xl p-8 shadow-2xl shadow-red-900/40">
                  {/* Decorative background number */}
                  <span className="absolute -bottom-8 -right-8 text-white/10 text-[180px] font-racing font-black pointer-events-none select-none -rotate-12 transition-transform group-hover:rotate-0 duration-700">
                    #{bestSeason.rank}
                  </span>
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2 text-white/70 font-bold uppercase tracking-[0.2em] text-xs">
                      <Trophy className="w-4 h-4" />
                      Highlight Season
                    </div>
                    <h3 className="text-6xl font-racing font-black italic mb-2">{bestSeason.season}</h3>
                    <div className="space-y-4 mt-6">
                      <div className="flex justify-between items-end border-b border-white/10 pb-2">
                        <span className="text-white/60 text-sm font-medium">Team</span>
                        <span className="text-white font-bold text-lg">{bestSeason.team}</span>
                      </div>
                      <div className="flex justify-between items-end border-b border-white/10 pb-2">
                        <span className="text-white/60 text-sm font-medium">Final Rank</span>
                        <span className="text-white font-black text-2xl italic">P{bestSeason.rank}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4">
                        <div className="bg-white/10 rounded-2xl p-4 text-center border border-white/5">
                          <div className="text-2xl font-black mb-1">{bestSeason.wins}</div>
                          <div className="text-[10px] uppercase font-black tracking-widest text-white/60">Wins</div>
                        </div>
                        <div className="bg-white/10 rounded-2xl p-4 text-center border border-white/5">
                          <div className="text-2xl font-black mb-1">{bestSeason.points}</div>
                          <div className="text-[10px] uppercase font-black tracking-widest text-white/60">Points</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="glass-card rounded-3xl p-6 border-white/5">
                <h4 className="text-white/60 text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Flag className="w-3 h-3" /> Quick Insight
                </h4>
                <p className="text-sm text-white/90 leading-relaxed">
                  {selectedDriver.name} averaged <span className="text-red-500 font-bold">{(totalStats[selectedMetric] / data.stats.length).toFixed(1)}</span> {selectedMetric} per season throughout their career.
                </p>
              </div>
            </div>

            {/* Bottom Row: Detailed Data Table */}
            <div className="lg:col-span-12">
              <div className="glass-card rounded-3xl overflow-hidden border-white/5">
                <div className="px-6 py-5 border-b border-white/5 bg-white/5">
                  <h3 className="font-racing text-lg font-bold uppercase tracking-wide flex items-center gap-2">
                    <History className="w-5 h-5 text-red-500" />
                    Career Table
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-white/5 text-white/40 font-bold uppercase tracking-widest text-[10px]">
                        <th className="px-6 py-4">Season</th>
                        <th className="px-6 py-4">Team</th>
                        <th className="px-6 py-4">Wins</th>
                        <th className="px-6 py-4">Podiums</th>
                        <th className="px-6 py-4">Points</th>
                        <th className="px-6 py-4">Rank</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {[...data.stats].reverse().map((row) => (
                        <tr key={row.season} className="hover:bg-white/5 transition-colors group">
                          <td className="px-6 py-4 font-racing font-bold text-white/90">{row.season}</td>
                          <td className="px-6 py-4 text-white/80 font-medium group-hover:text-red-400 transition-colors">{row.team}</td>
                          <td className="px-6 py-4">
                            <span className={`font-bold ${row.wins > 0 ? 'text-yellow-500' : 'text-white/40'}`}>{row.wins}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`font-bold ${row.podiums > 0 ? 'text-orange-400' : 'text-white/40'}`}>{row.podiums}</span>
                          </td>
                          <td className="px-6 py-4 font-bold text-white/90">{row.points}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                              row.rank === 1 ? 'bg-yellow-500 text-black' : 
                              row.rank <= 3 ? 'bg-white/20 text-white' : 'text-white/40'
                            }`}>
                              P{row.rank}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, color: string }> = ({ icon, label, value, color }) => (
  <div className="glass-card rounded-2xl p-4 border-white/5 flex items-center gap-4 hover:bg-white/10 transition-all cursor-default">
    <div className={`p-2.5 rounded-xl bg-white/5 ${color}`}>
      {React.cloneElement(icon as React.ReactElement, { size: 20 })}
    </div>
    <div>
      <div className="text-white/40 text-[10px] uppercase font-black tracking-widest leading-none mb-1">{label}</div>
      <div className="text-xl font-racing font-black text-white">{value}</div>
    </div>
  </div>
);

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as SeasonStat;
    return (
      <div className="bg-[#111] border border-white/20 rounded-2xl p-4 shadow-2xl backdrop-blur-xl">
        <div className="text-red-500 font-racing font-black text-lg mb-1">{label}</div>
        <div className="text-white font-bold text-sm mb-3 opacity-60 uppercase tracking-tighter">{data.team}</div>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center gap-8">
            <span className="text-white/40 text-[10px] font-bold uppercase">Points</span>
            <span className="text-white font-black">{data.points}</span>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-white/40 text-[10px] font-bold uppercase">Wins</span>
            <span className="text-white font-black">{data.wins}</span>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-white/40 text-[10px] font-bold uppercase">Rank</span>
            <span className="text-red-500 font-black italic">P{data.rank}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default App;
