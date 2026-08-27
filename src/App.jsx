import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Plus, UserCircle, Activity } from 'lucide-react';
import MetricCard from './components/MetricCard';
import ReferralsChart from './components/ReferralsChart';
import PageViewsChart from './components/PageViewsChart';
import { supabase, hasValidSupabaseEnv } from './lib/supabase';

function App() {
  const [loading, setLoading] = useState(hasValidSupabaseEnv);
  const [metrics, setMetrics] = useState({
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    referrals: undefined,
    pageViews: undefined,
  });

  useEffect(() => {
    async function fetchData() {
      if (!hasValidSupabaseEnv) return;
      
      try {
        setLoading(true);
        // Replace with actual site ID logic later
        // Fetch real data from Supabase page_views table
        // This is a simplified aggregate fetch logic
        
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

        // Count for Today
        const { count: todayCount } = await supabase
          .from('page_views')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfDay);

        // Count for Week
        const { count: weekCount } = await supabase
          .from('page_views')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfWeek);

        // Count for Month
        const { count: monthCount } = await supabase
          .from('page_views')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfMonth);

        // Fetch all recent for charts (limit 1000 for demo)
        const { data: views } = await supabase
          .from('page_views')
          .select('pathname, referrer')
          .order('created_at', { ascending: false })
          .limit(1000);

        if (views) {
          // Process referrals
          const refs = {};
          views.forEach(v => {
            let refName = 'Direct';
            if (v.referrer) {
              try {
                const hostname = new URL(v.referrer).hostname;
                if (hostname.includes('google')) refName = 'Google';
                else if (hostname.includes('twitter') || hostname.includes('t.co')) refName = 'Twitter/X';
                else if (hostname.includes('linkedin')) refName = 'LinkedIn';
                else refName = 'Other';
              } catch (e) {
                refName = 'Other';
              }
            }
            refs[refName] = (refs[refName] || 0) + 1;
          });
          const referralsData = Object.entries(refs).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

          // Process pages
          const pages = {};
          views.forEach(v => {
            pages[v.pathname] = (pages[v.pathname] || 0) + 1;
          });
          const pagesData = Object.entries(pages)
            .map(([name, views]) => ({ name, views }))
            .sort((a, b) => b.views - a.views)
            .slice(0, 5);

          setMetrics({
            today: todayCount || 0,
            thisWeek: weekCount || 0,
            thisMonth: monthCount || 0,
            referrals: referralsData.length > 0 ? referralsData : undefined,
            pageViews: pagesData.length > 0 ? pagesData : undefined,
          });
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#8B5CF6] flex items-center justify-center text-white">
              <Activity size={18} strokeWidth={2.5} />
            </div>
            <h1 className="font-bold text-lg tracking-tight">FounderStats</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              Welcome back, Founder
            </button>
            <button className="flex items-center gap-1.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium px-4 py-2 rounded-lg shadow-sm shadow-[#8B5CF6]/30 transition-all">
              <Plus size={16} />
              <span>Add Site</span>
            </button>
            <button className="text-gray-400 hover:text-gray-600 transition-colors ml-2">
              <UserCircle size={28} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1 tracking-tight">Overview</h2>
          <p className="text-gray-500 text-sm">
            {hasValidSupabaseEnv ? 'Live data from Supabase.' : 'Showing mock data. Configure Supabase in .env.local to see live data.'}
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard 
            title="Today" 
            value={hasValidSupabaseEnv ? metrics.today.toLocaleString() : "47"} 
            trend="12%" 
            isPositive={true} 
          />
          <MetricCard 
            title="This Week" 
            value={hasValidSupabaseEnv ? metrics.thisWeek.toLocaleString() : "284"} 
            trend="5%" 
            isPositive={true} 
          />
          <MetricCard 
            title="This Month" 
            value={hasValidSupabaseEnv ? metrics.thisMonth.toLocaleString() : "1,203"} 
            trend="2%" 
            isPositive={false} 
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ReferralsChart data={metrics.referrals} />
          <PageViewsChart data={metrics.pageViews} />
        </div>
      </main>
    </div>
  );
}

export default App;
