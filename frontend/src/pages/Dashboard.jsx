import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../config';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { 
  Activity, ShieldCheck, AlertTriangle, FileText, Search, Zap, Loader2, 
  TrendingUp, ArrowUpRight, Sprout
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// --- THEME CONFIG ---
const COLORS = {
  healthy: '#10b981', // Emerald
  warning: '#f59e0b', // Amber
  danger: '#ef4444',  // Red
  primary: '#6366f1', // Indigo
  slate: '#64748b',   // Slate
  grid: '#e2e8f0'     // Light Gray
};

export default function Dashboard() {
  const [data, setData] = useState({
    stats: { total_scans: 0, healthy_count: 0, disease_count: 0, recent_scans: [] },
    weeklyTrend: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const statsRes = await axios.get(`${API_URL}/stats`);
      const historyRes = await axios.get(`${API_URL}/history`);
      const realWeeklyTrend = processWeeklyTrends(historyRes.data);

      setData({
        stats: statsRes.data,
        weeklyTrend: realWeeklyTrend
      });

    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const processWeeklyTrends = (historyItems) => {
    const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
    }).reverse();

    const counts = historyItems.reduce((acc, item) => {
        const dateKey = new Date(item.timestamp).toISOString().split('T')[0];
        acc[dateKey] = (acc[dateKey] || 0) + 1;
        return acc;
    }, {});

    return last7Days.map(date => ({
        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: date,
        scans: counts[date] || 0
    }));
  };

  const healthScore = data.stats.total_scans > 0 
    ? Math.round((data.stats.healthy_count / data.stats.total_scans) * 100) 
    : 100;

  const pieData = [
    { name: 'Healthy', value: data.stats.healthy_count, color: COLORS.healthy },
    { name: 'Issues', value: data.stats.disease_count, color: COLORS.danger },
  ];

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center bg-slate-50/50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-500 animate-pulse">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      {/* 1. BRANDED HEADER (Clock Removed) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Sprout className="h-8 w-8 text-green-600" />
            Labagro Analytics
          </h1>
          <p className="text-slate-500 mt-1">Real-time surveillance & quality control.</p>
        </div>
        {/* Clock section removed from here */}
      </div>

      {/* 2. KPI GRID (Responsive) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Total Scans" 
          value={data.stats.total_scans} 
          icon={<Activity className="h-5 w-5 text-indigo-600" />} 
          trend="Lifetime Volume"
          trendColor="text-indigo-600"
        />
        <KPICard 
          title="Quality Score" 
          value={`${healthScore}%`} 
          icon={<ShieldCheck className="h-5 w-5 text-emerald-600" />} 
          trend="Health Index"
          trendColor="text-emerald-600"
        />
        <KPICard 
          title="Detected Issues" 
          value={data.stats.disease_count} 
          icon={<AlertTriangle className="h-5 w-5 text-red-600" />} 
          trend="Requires Action"
          trendColor="text-red-500"
        />
        <KPICard 
          title="System Status" 
          value="Online" 
          icon={<Zap className="h-5 w-5 text-amber-500" />} 
          trend="Operational"
          trendColor="text-amber-600"
        />
      </div>

      {/* 3. CHARTS GRID (Responsive) */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        
        {/* LEFT: Weekly Trends */}
        <Card className="col-span-1 lg:col-span-4 shadow-sm border-slate-200">
            <CardHeader>
                <CardTitle>Weekly Inspection Volume</CardTitle>
                <CardDescription>Scan frequency (Last 7 Days)</CardDescription>
            </CardHeader>
            <CardContent className="pl-0">
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.weeklyTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                            <XAxis 
                                dataKey="name" 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{fontSize: 12, fill: COLORS.slate}} 
                                dy={10}
                            />
                            <YAxis 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{fontSize: 12, fill: COLORS.slate}} 
                                allowDecimals={false}
                            />
                            <RechartsTooltip 
                                cursor={{fill: '#f8fafc'}} 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar 
                                dataKey="scans" 
                                name="Scans"
                                fill={COLORS.primary} 
                                radius={[6, 6, 0, 0]} 
                                barSize={40} 
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>

        {/* RIGHT: Quality Pie Chart */}
        <Card className="col-span-1 lg:col-span-3 shadow-sm border-slate-200">
            <CardHeader>
                <CardTitle>Crop Quality Ratio</CardTitle>
                <CardDescription>Healthy vs. Defective Distribution</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[250px] w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <RechartsTooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-3xl font-bold text-slate-900">{healthScore}%</span>
                        <span className="text-xs text-slate-500 font-medium uppercase">Score</span>
                    </div>
                </div>
                
                <div className="mt-2 flex justify-center gap-6">
                    {pieData.map((item) => (
                        <div key={item.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-slate-700">{item.name}</span>
                                <span className="text-xs text-slate-500">{item.value} Items</span>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      </div>

      {/* 4. ACTIVITY & STATUS (Responsive) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Recent Feed */}
          <Card className="col-span-1 lg:col-span-2 shadow-sm border-slate-200">
              <CardHeader>
                  <CardTitle>Detection Log</CardTitle>
                  <CardDescription>Recent system activity feed.</CardDescription>
              </CardHeader>
              <CardContent>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      {data.stats.recent_scans && data.stats.recent_scans.length > 0 ? (
                          data.stats.recent_scans.map((scan) => (
                              <div key={scan.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-white hover:shadow-sm transition-all gap-3">
                                  <div className="flex items-center gap-3">
                                      <div className={`p-2 rounded-full ${scan.is_healthy ? 'bg-emerald-100' : 'bg-red-100'}`}>
                                          {scan.is_healthy ? <ShieldCheck size={16} className="text-emerald-600"/> : <AlertTriangle size={16} className="text-red-600"/>}
                                      </div>
                                      <div>
                                          <p className="text-sm font-medium text-slate-900 line-clamp-1">
                                              {scan.is_healthy ? "Verified Healthy Crop" : `Issue: ${scan.disease_found}`}
                                          </p>
                                          <p className="text-xs text-slate-500">
                                              {new Date(scan.timestamp).toLocaleString()}
                                          </p>
                                      </div>
                                  </div>
                                  <Badge variant={scan.is_healthy ? "default" : "destructive"} className={`w-fit ${scan.is_healthy ? "bg-emerald-600" : ""}`}>
                                      {scan.is_healthy ? "PASS" : "FLAG"}
                                  </Badge>
                              </div>
                          ))
                      ) : (
                          <div className="text-center py-8 text-slate-400">No activity recorded today.</div>
                      )}
                  </div>
              </CardContent>
          </Card>

          {/* Diagnostics Panel (Dark Mode) */}
          <Card className="col-span-1 shadow-sm bg-slate-900 text-white border-slate-800">
              <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                      <Zap className="text-yellow-400 fill-yellow-400" size={18} /> Diagnostics
                  </CardTitle>
                  <CardDescription className="text-slate-400">Real-time status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <StatusRow label="AI Engine" value="ONLINE" color="text-emerald-400" />
                  <StatusRow label="Scheduling" value="READY" color="text-purple-400" />
                  <StatusRow label="State" value={data.stats.total_scans > 0 ? "ACTIVE" : "IDLE"} color="text-blue-400" />
                  <StatusRow label="Errors" value="NONE" color="text-slate-500" />
                  
                  <Separator className="bg-slate-700 my-4" />
                  
                  <div className="flex justify-between items-end">
                      <span className="text-sm text-slate-400 mb-1">Processed</span>
                      <span className="text-4xl font-mono font-bold text-white">{data.stats.total_scans}</span>
                  </div>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}

function KPICard({ title, value, icon, trend, trendColor }) {
  return (
    <Card className="shadow-sm hover:shadow-md transition-all border-slate-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <div className="flex items-center text-xs mt-1">
            <span className={`${trendColor} font-medium flex items-center mr-1`}>
                <TrendingUp size={12} className="mr-1"/> {trend}
            </span>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusRow({ label, value, color }) {
    return (
        <div className="flex justify-between items-center p-2 rounded hover:bg-white/5 transition-colors">
            <span className="text-sm font-medium text-slate-300">{label}</span>
            <span className={`text-sm font-bold font-mono ${color}`}>{value}</span>
        </div>
    )
}