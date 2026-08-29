import React, { useState, useEffect, useCallback } from 'react';
import { Plus, UserCircle, Activity } from 'lucide-react';
import MetricCard from './components/MetricCard';
import ReferralsChart from './components/ReferralsChart';
import PageViewsChart from './components/PageViewsChart';
import AddSiteModal from './components/AddSiteModal';
import { supabase, hasValidSupabaseEnv } from './lib/supabase';

function App() {
  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState(() => localStorage.getItem('founderstats_site_id'));
  const [showAddSite, setShowAddSite] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [metrics, setMetrics] = useState({
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    referrals: undefined,
    pageViews: undefined,
  });

  const selectedSite = sites.find((s) => s.id === selectedSiteId) || null;

  const fetchData = useCallback(async (siteId) => {
    if (!hasValidSupabaseEnv || !siteId) return;

    try {
      setFetchError(null);
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      // Count for Today
      const { count: todayCount } = await supabase
        .from('page_views')
        .select('*', { count: 'exact', head: true })
        .eq('site_id', siteId)
        .gte('created_at', startOfDay);

      // Count for Week
      const { count: weekCount } = await supabase
        .from('page_views')
        .select('*', { count: 'exact', head: true })
        .eq('site_id', siteId)
        .gte('created_at', startOfWeek);

      // Count for Month
      const { count: monthCount } = await supabase
        .from('page_views')
        .select('*', { count: 'exact', head: true })
        .eq('site_id', siteId)
        .gte('created_at', startOfMonth);

      // Fetch all recent for charts (limit 1000 for demo)
      const { data: views } = await supabase
        .from('page_views')
        .select('pathname, referrer')
        .eq('site_id', siteId)
        .order('created_at', { ascending: false })
        .limit(1000);

      if (views) {
        // Process referrals
        const refs = {};
        views.forEach((v) => {
          let refName = 'Direct';
          if (v.referrer) {
            try {
              const hostname = new URL(v.referrer).hostname;
              if (hostname.includes('google')) refName = 'Google';
              else if (hostname.includes('twitter') || hostname.includes('t.co')) refName = 'Twitter/X';
              else if (hostname.includes('linkedin')) refName = 'LinkedIn';
              else refName = 'Other';
            } catch {
              refName = 'Other';
            }
          }
          refs[refName] = (refs[refName] || 0) + 1;
        });
        const referralsData = Object.entries(refs)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

        // Process pages
        const pages = {};
        views.forEach((v) => {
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
          referrals: referralsData.length > 0 ? referralsData : [],
          pageViews: pagesData.length > 0 ? pagesData : [],
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setFetchError('Could not load dashboard data. Check your Supabase connection.');
    }
  }, []);

  useEffect(() => {
    async function loadSites() {
      if (!hasValidSupabaseEnv) return;

      const { data, error } = await supabase
        .from('sites')
        .select('id, domain, created_at')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error loading sites:', error);
        setFetchError('Could not load sites. Check your Supabase connection.');
        return;
      }

      setSites(data || []);

      const savedId = localStorage.getItem('founderstats_site_id');
      const site = (data || []).find((s) => s.id === savedId) || (data || [])[0];
      if (site) {
        setSelectedSiteId(site.id);
        fetchData(site.id);
      } else {
        setSelectedSiteId(null);
        localStorage.removeItem('founderstats_site_id');
      }
    }

    loadSites();
  }, [fetchData]);

  const handleSiteChange = (e) => {
    const siteId = e.target.value;
    setSelectedSiteId(siteId);
    localStorage.setItem('founderstats_site_id', siteId);
    fetchData(siteId);
  };

  const handleSiteCreated = (site) => {
    setSites((prev) => [...prev, site]);
    setSelectedSiteId(site.id);
    localStorage.setItem('founderstats_site_id', site.id);
    fetchData(site.id);
  };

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
            {hasValidSupabaseEnv && sites.length > 0 && (
              <select
                value={selectedSite?.id || ''}
                onChange={handleSiteChange}
                aria-label="Select site"
                className="text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/40"
              >
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>{site.domain}</option>
                ))}
              </select>
            )}
            <button
              className="flex items-center gap-1.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium px-4 py-2 rounded-lg shadow-sm shadow-[#8B5CF6]/30 transition-all"
              onClick={() => setShowAddSite(true)}
            >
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
            {!hasValidSupabaseEnv
              ? 'Showing mock data. Configure Supabase in .env.local to see live data.'
              : selectedSite
                ? `Live data from Supabase — tracking ${selectedSite.domain}.`
                : 'Live data from Supabase.'}
          </p>
          {fetchError && <p className="text-sm text-red-600 mt-2">{fetchError}</p>}
        </div>

        {hasValidSupabaseEnv && sites.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">No sites yet</h3>
            <p className="text-gray-500 text-sm mb-6">
              Create your first site to get a tracking snippet and start collecting page views.
            </p>
            <button
              className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium px-5 py-2.5 rounded-lg shadow-sm shadow-[#8B5CF6]/30 transition-colors"
              onClick={() => setShowAddSite(true)}
            >
              Add your first site
            </button>
          </div>
        ) : (
          <>
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <MetricCard
                title="Today"
                value={hasValidSupabaseEnv ? metrics.today.toLocaleString() : '47'}
                trend="12%"
                isPositive={true}
              />
              <MetricCard
                title="This Week"
                value={hasValidSupabaseEnv ? metrics.thisWeek.toLocaleString() : '284'}
                trend="5%"
                isPositive={true}
              />
              <MetricCard
                title="This Month"
                value={hasValidSupabaseEnv ? metrics.thisMonth.toLocaleString() : '1,203'}
                trend="2%"
                isPositive={false}
              />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <ReferralsChart data={metrics.referrals} />
              <PageViewsChart data={metrics.pageViews} />
            </div>
          </>
        )}
      </main>

      <AddSiteModal
        open={showAddSite}
        onClose={() => setShowAddSite(false)}
        onCreated={handleSiteCreated}
      />
    </div>
  );
}

export default App;
