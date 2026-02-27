import React, { useState, useEffect } from 'react';
import { campaignAPI, aiAPI } from '../api';
import { Sidebar } from './Dashboard';

const CHANNELS = ['instagram', 'facebook', 'twitter', 'email', 'sms'];
const STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-700',
  paused: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-blue-100 text-blue-700',
};

export default function Campaign({ user, logout }) {
  const [campaigns, setCampaigns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [aiStrategy, setAiStrategy] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', goal: '', audience: '', channels: '', status: 'draft' });
  const [strategyForm, setStrategyForm] = useState({ business_type: '', goal: '', audience: '' });

  const load = () => campaignAPI.list().then(r => setCampaigns(r.data)).catch(() => {});

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await campaignAPI.create(form);
      setForm({ name: '', description: '', goal: '', audience: '', channels: '', status: 'draft' });
      setShowForm(false);
      load();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error creating campaign');
    }
  };

  const deleteCampaign = async (id) => {
    if (!window.confirm('Delete this campaign?')) return;
    await campaignAPI.delete(id);
    load();
  };

  const generateStrategy = async () => {
    if (!strategyForm.business_type || !strategyForm.goal || !strategyForm.audience) {
      alert('Fill all fields to generate strategy');
      return;
    }
    setAiLoading(true);
    try {
      const res = await aiAPI.generateStrategy(strategyForm);
      setAiStrategy(res.data);
    } catch (err) {
      alert('Error generating strategy');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar user={user} logout={logout} />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">🎯 Campaigns</h1>
            <p className="text-gray-500 mt-1">Plan, manage, and track your campaigns</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition"
          >
            + New Campaign
          </button>
        </div>

        {/* AI Strategy Generator */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 mb-8 text-white">
          <h2 className="text-lg font-bold mb-4">🤖 AI Strategy Generator</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            {['business_type', 'goal', 'audience'].map(field => (
              <input
                key={field}
                type="text"
                placeholder={field === 'business_type' ? 'Business type (e.g. retail)' : field === 'goal' ? 'Your goal' : 'Target audience'}
                className="bg-white/20 backdrop-blur text-white placeholder-white/70 border border-white/30 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-white/50"
                value={strategyForm[field]}
                onChange={e => setStrategyForm({ ...strategyForm, [field]: e.target.value })}
              />
            ))}
          </div>
          <button
            onClick={generateStrategy}
            disabled={aiLoading}
            className="bg-white text-indigo-700 font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-50 transition disabled:opacity-50"
          >
            {aiLoading ? '⏳ Generating...' : '✨ Generate Strategy'}
          </button>
        </div>

        {aiStrategy && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-4">📋 AI Generated Strategy</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Campaign Theme</h3>
                <p className="text-gray-600 text-sm bg-indigo-50 rounded-lg p-3">{aiStrategy.campaign_theme}</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Key Message</h3>
                <p className="text-gray-600 text-sm bg-purple-50 rounded-lg p-3">{aiStrategy.key_message}</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Content Pillars</h3>
                <ul className="space-y-1">
                  {aiStrategy.content_pillars?.map((p, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-center gap-2">
                      <span className="w-5 h-5 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Quick Wins</h3>
                <ul className="space-y-1">
                  {aiStrategy.quick_wins?.map((w, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>{w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* New Campaign Form */}
        {showForm && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Create New Campaign</h2>
            <form onSubmit={submit} className="grid grid-cols-2 gap-4">
              {[
                { key: 'name', label: 'Campaign Name', placeholder: 'Summer Sale 2024', full: true },
                { key: 'goal', label: 'Goal', placeholder: 'Increase sales by 30%' },
                { key: 'audience', label: 'Target Audience', placeholder: 'Women 25-40' },
                { key: 'channels', label: 'Channels', placeholder: 'instagram,email,sms' },
              ].map(f => (
                <div key={f.key} className={f.full ? 'col-span-2' : ''}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                  <input
                    type="text" required={f.key === 'name'}
                    placeholder={f.placeholder}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  />
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="col-span-2 flex gap-3">
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition">
                  Create Campaign
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700 px-5 py-2.5 border border-gray-300 rounded-xl transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Campaigns List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {campaigns.length === 0 ? (
            <div className="col-span-2 text-center py-16 text-gray-400">
              <div className="text-5xl mb-4">🎯</div>
              <p className="font-medium">No campaigns yet</p>
              <p className="text-sm mt-1">Create your first campaign to get started</p>
            </div>
          ) : campaigns.map(c => (
            <div key={c.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-gray-900">{c.name}</h3>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[c.status] || 'bg-gray-100 text-gray-600'}`}>
                  {c.status}
                </span>
              </div>
              {c.goal && <p className="text-sm text-gray-500 mb-2">🎯 {c.goal}</p>}
              {c.audience && <p className="text-sm text-gray-500 mb-2">👥 {c.audience}</p>}
              {c.channels && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {c.channels.split(',').map(ch => (
                    <span key={ch} className="bg-indigo-50 text-indigo-600 text-xs px-2 py-0.5 rounded-full">{ch.trim()}</span>
                  ))}
                </div>
              )}
              <button
                onClick={() => deleteCampaign(c.id)}
                className="text-red-500 hover:text-red-700 text-xs transition"
              >
                🗑 Delete
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
