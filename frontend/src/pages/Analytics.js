import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../api';
import { Sidebar } from './Dashboard';

const CHANNELS = ['instagram', 'facebook', 'twitter', 'email', 'sms'];
const CHANNEL_ICONS = { instagram: '📸', facebook: '👍', twitter: '🐦', email: '📧', sms: '📱' };
const COLORS = ['bg-pink-500', 'bg-blue-500', 'bg-sky-400', 'bg-indigo-500', 'bg-green-500'];

function MetricBar({ label, value, max, color }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold text-gray-900">{value.toLocaleString()}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-2 ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
}

export default function Analytics({ user, logout }) {
  const [overview, setOverview] = useState(null);
  const [posts, setPosts] = useState([]);
  const [addForm, setAddForm] = useState({ channel: 'instagram', reach: '', impressions: '', engagement: '', clicks: '', conversions: '' });
  const [showAdd, setShowAdd] = useState(false);

  const load = async () => {
    const [ov, ps] = await Promise.all([analyticsAPI.overview(), analyticsAPI.posts()]);
    setOverview(ov.data);
    setPosts(ps.data);
  };

  useEffect(() => { load(); }, []);

  const addAnalytics = async (e) => {
    e.preventDefault();
    try {
      await analyticsAPI.add({
        ...addForm,
        reach: parseInt(addForm.reach) || 0,
        impressions: parseInt(addForm.impressions) || 0,
        engagement: parseInt(addForm.engagement) || 0,
        clicks: parseInt(addForm.clicks) || 0,
        conversions: parseInt(addForm.conversions) || 0,
      });
      setShowAdd(false);
      setAddForm({ channel: 'instagram', reach: '', impressions: '', engagement: '', clicks: '', conversions: '' });
      load();
    } catch { alert('Error saving analytics'); }
  };

  const channelStats = CHANNELS.map(ch => {
    const channelPosts = posts.filter(p => p.channel === ch);
    return {
      channel: ch,
      reach: channelPosts.reduce((s, p) => s + (p.reach || 0), 0),
      engagement: channelPosts.reduce((s, p) => s + (p.engagement || 0), 0),
      count: channelPosts.length,
    };
  });

  const maxReach = Math.max(...channelStats.map(c => c.reach), 1);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar user={user} logout={logout} />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">📈 Analytics</h1>
            <p className="text-gray-500 mt-1">Track performance across all channels</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition">
            + Add Metrics
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Reach', value: overview?.total_reach?.toLocaleString(), icon: '👥', color: 'text-blue-600' },
            { label: 'Total Engagement', value: overview?.total_engagement?.toLocaleString(), icon: '❤️', color: 'text-pink-600' },
            { label: 'Engagement Rate', value: `${overview?.engagement_rate ?? 0}%`, icon: '📊', color: 'text-indigo-600' },
            { label: 'Top Channel', value: overview?.top_channel || 'N/A', icon: '🏆', color: 'text-yellow-600' },
          ].map(kpi => (
            <div key={kpi.label} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="text-2xl mb-2">{kpi.icon}</div>
              <div className={`text-2xl font-bold capitalize ${kpi.color} mb-1`}>{kpi.value ?? '—'}</div>
              <div className="text-sm text-gray-500">{kpi.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Channel Breakdown */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Channel Breakdown</h2>
            {channelStats.map((ch, i) => (
              <MetricBar
                key={ch.channel}
                label={`${CHANNEL_ICONS[ch.channel]} ${ch.channel}`}
                value={ch.reach}
                max={maxReach}
                color={COLORS[i]}
              />
            ))}
          </div>

          {/* AI Recommendations */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">💡 AI Recommendations</h2>
            <div className="space-y-3">
              {(overview?.recommendations || []).map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-indigo-50 rounded-xl">
                  <span className="text-indigo-400 font-bold text-sm mt-0.5">0{i + 1}</span>
                  <p className="text-sm text-indigo-800">{rec}</p>
                </div>
              ))}
              {!overview?.recommendations?.length && (
                <p className="text-gray-400 text-sm">Add analytics data to get AI recommendations</p>
              )}
            </div>
          </div>
        </div>

        {showAdd && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add Analytics Entry</h2>
            <form onSubmit={addAnalytics} className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Channel</label>
                <select className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={addForm.channel} onChange={e => setAddForm({ ...addForm, channel: e.target.value })}>
                  {CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {['reach', 'impressions', 'engagement', 'clicks', 'conversions'].map(field => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{field}</label>
                  <input type="number" min="0"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={addForm[field]} onChange={e => setAddForm({ ...addForm, [field]: e.target.value })}
                  />
                </div>
              ))}
              <div className="col-span-3 flex gap-3">
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition">
                  Save Metrics
                </button>
                <button type="button" onClick={() => setShowAdd(false)} className="text-gray-500 px-5 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Data Table */}
        {posts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Analytics Log</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Channel', 'Reach', 'Impressions', 'Engagement', 'Clicks', 'Conversions', 'Date'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {posts.map(row => (
                    <tr key={row.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-medium capitalize">{CHANNEL_ICONS[row.channel]} {row.channel}</td>
                      <td className="px-4 py-3 text-gray-600">{(row.reach || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-600">{(row.impressions || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-600">{(row.engagement || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-600">{(row.clicks || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-600">{(row.conversions || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-400">{row.date ? new Date(row.date).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
