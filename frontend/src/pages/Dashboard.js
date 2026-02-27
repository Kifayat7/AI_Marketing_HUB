import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { analyticsAPI } from '../api';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/campaigns', label: 'Campaigns', icon: '🎯' },
  { path: '/content', label: 'Content', icon: '✍️' },
  { path: '/analytics', label: 'Analytics', icon: '📈' },
  { path: '/messages', label: 'Messages', icon: '💬' },
];

export function Sidebar({ user, logout }) {
  const location = useLocation();
  return (
    <aside className="w-64 bg-indigo-900 min-h-screen flex flex-col">
      <div className="p-6 border-b border-indigo-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-xl">🧠</div>
          <div>
            <div className="text-white font-bold text-sm">AI Marketing Hub</div>
            <div className="text-indigo-300 text-xs">{user?.name}</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
              location.pathname === item.path
                ? 'bg-indigo-600 text-white'
                : 'text-indigo-300 hover:bg-indigo-800 hover:text-white'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-indigo-800">
        <button
          onClick={logout}
          className="w-full text-indigo-300 hover:text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-800 transition text-left"
        >
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${color}`}>Live</span>
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value ?? '—'}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

export default function Dashboard({ user, logout }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.overview()
      .then(res => setOverview(res.data))
      .catch(() => setOverview(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar user={user} logout={logout} />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 mt-1">Here's what's happening with your marketing today.</p>
        </div>

        {loading ? (
          <div className="flex justify-center mt-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard label="Total Posts" value={overview?.total_posts} icon="📝" color="bg-blue-100 text-blue-700" />
              <StatCard label="Published" value={overview?.published_posts} icon="✅" color="bg-green-100 text-green-700" />
              <StatCard label="Total Reach" value={overview?.total_reach?.toLocaleString()} icon="👥" color="bg-purple-100 text-purple-700" />
              <StatCard label="Engagement Rate" value={`${overview?.engagement_rate ?? 0}%`} icon="❤️" color="bg-pink-100 text-pink-700" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-4">🏆 Top Performing Channel</h2>
                <div className="text-4xl font-extrabold text-indigo-600 capitalize mb-2">
                  {overview?.top_channel || 'No data yet'}
                </div>
                <p className="text-gray-500 text-sm">Based on total engagement metrics</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-4">💡 AI Recommendations</h2>
                <ul className="space-y-3">
                  {(overview?.recommendations || ['Start creating content to get personalized recommendations!']).map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-indigo-400 mt-0.5">→</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { to: '/campaigns', label: 'Create Campaign', icon: '🎯', color: 'bg-indigo-600 hover:bg-indigo-700' },
                { to: '/content', label: 'Generate Content', icon: '✍️', color: 'bg-purple-600 hover:bg-purple-700' },
                { to: '/messages', label: 'View Messages', icon: '💬', color: 'bg-pink-600 hover:bg-pink-700' },
              ].map(btn => (
                <Link key={btn.to} to={btn.to}
                  className={`${btn.color} text-white rounded-xl px-6 py-4 flex items-center gap-3 font-semibold transition`}>
                  <span className="text-2xl">{btn.icon}</span>
                  {btn.label}
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
