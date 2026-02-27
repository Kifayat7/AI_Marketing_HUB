import React, { useState, useEffect } from 'react';
import { postAPI, aiAPI } from '../api';
import { Sidebar } from './Dashboard';

const CHANNELS = ['instagram', 'facebook', 'twitter', 'email', 'sms'];
const TONES = ['professional', 'casual', 'humorous', 'inspirational', 'urgent'];
const CHANNEL_ICONS = { instagram: '📸', facebook: '👍', twitter: '🐦', email: '📧', sms: '📱' };
const STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-600',
  scheduled: 'bg-blue-100 text-blue-700',
  published: 'bg-green-100 text-green-700',
};

export default function Content({ user, logout }) {
  const [posts, setPosts] = useState([]);
  const [generated, setGenerated] = useState(null);
  const [genLoading, setGenLoading] = useState(false);
  const [calLoading, setCalLoading] = useState(false);
  const [calendar, setCalendar] = useState(null);
  const [genForm, setGenForm] = useState({ channel: 'instagram', topic: '', tone: 'professional' });
  const [calForm, setCalForm] = useState({ business_type: '', duration_weeks: 4 });
  const [tab, setTab] = useState('generate');

  const load = () => postAPI.list().then(r => setPosts(r.data)).catch(() => {});

  useEffect(() => { load(); }, []);

  const generateContent = async () => {
    if (!genForm.topic) { alert('Enter a topic'); return; }
    setGenLoading(true);
    try {
      const res = await aiAPI.generateContent(genForm);
      setGenerated(res.data);
    } catch { alert('Error generating content'); }
    finally { setGenLoading(false); }
  };

  const savePost = async () => {
    if (!generated) return;
    await postAPI.create({ content: generated.main_content, channel: generated.channel, title: generated.topic });
    load();
    alert('Post saved to drafts!');
  };

  const publishPost = async (id) => {
    await postAPI.publish(id);
    load();
  };

  const generateCalendar = async () => {
    if (!calForm.business_type) { alert('Enter business type'); return; }
    setCalLoading(true);
    try {
      const res = await aiAPI.generateCalendar(calForm);
      setCalendar(res.data);
    } catch { alert('Error generating calendar'); }
    finally { setCalLoading(false); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar user={user} logout={logout} />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">✍️ Content Studio</h1>
          <p className="text-gray-500 mt-1">Generate, schedule, and manage your content</p>
        </div>

        <div className="flex gap-2 mb-6">
          {[['generate', '✨ Generate'], ['calendar', '📅 Calendar'], ['posts', '📝 My Posts']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition ${tab === key ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300'}`}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'generate' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">🤖 AI Content Generator</h2>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Channel</label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={genForm.channel}
                    onChange={e => setGenForm({ ...genForm, channel: e.target.value })}
                  >
                    {CHANNELS.map(c => <option key={c} value={c}>{CHANNEL_ICONS[c]} {c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                  <input
                    type="text" placeholder="e.g. New product launch"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={genForm.topic}
                    onChange={e => setGenForm({ ...genForm, topic: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tone</label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={genForm.tone}
                    onChange={e => setGenForm({ ...genForm, tone: e.target.value })}
                  >
                    {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <button
                onClick={generateContent}
                disabled={genLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition disabled:opacity-50"
              >
                {genLoading ? '⏳ Generating...' : '✨ Generate Content'}
              </button>
            </div>

            {generated && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Generated Content</h2>
                  <span className="bg-indigo-50 text-indigo-600 text-sm px-3 py-1 rounded-full capitalize">
                    {CHANNEL_ICONS[generated.channel]} {generated.channel}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-gray-800 whitespace-pre-wrap text-sm">{generated.main_content}</p>
                </div>
                {generated.hashtags?.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1">
                    {generated.hashtags.map((h, i) => (
                      <span key={i} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">{h}</span>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div className="bg-green-50 rounded-lg p-3">
                    <span className="font-semibold text-green-700">CTA:</span>
                    <p className="text-green-600 mt-0.5">{generated.cta}</p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-3">
                    <span className="font-semibold text-yellow-700">Best Time:</span>
                    <p className="text-yellow-600 mt-0.5">{generated.best_posting_time}</p>
                  </div>
                </div>
                {generated.ab_variation && (
                  <div className="bg-purple-50 rounded-xl p-4 mb-4">
                    <p className="text-xs font-semibold text-purple-700 mb-1">A/B Variation:</p>
                    <p className="text-purple-600 text-sm">{generated.ab_variation}</p>
                  </div>
                )}
                <button
                  onClick={savePost}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition"
                >
                  💾 Save to Drafts
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'calendar' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">📅 Marketing Calendar Generator</h2>
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
                  <input
                    type="text" placeholder="e.g. restaurant, retail, ecommerce"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={calForm.business_type}
                    onChange={e => setCalForm({ ...calForm, business_type: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <select
                    className="border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={calForm.duration_weeks}
                    onChange={e => setCalForm({ ...calForm, duration_weeks: parseInt(e.target.value) })}
                  >
                    {[2, 4, 8, 12].map(w => <option key={w} value={w}>{w} weeks</option>)}
                  </select>
                </div>
              </div>
              <button
                onClick={generateCalendar}
                disabled={calLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition disabled:opacity-50"
              >
                {calLoading ? '⏳ Generating...' : '📅 Generate Calendar'}
              </button>
            </div>

            {calendar && (
              <div>
                <div className="bg-indigo-50 rounded-xl p-4 mb-4 flex items-center gap-4 text-sm">
                  <span className="font-bold text-indigo-900">Summary:</span>
                  <span className="text-indigo-700">{calendar.summary?.total_posts} posts planned</span>
                  <span className="text-indigo-700">{calendar.summary?.duration}</span>
                </div>
                {calendar.weeks?.map(week => (
                  <div key={week.week_number} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-900">Week {week.week_number}: {week.theme}</h3>
                      <span className="text-sm text-gray-500">Goal: {week.goal}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {week.posts?.map((post, i) => (
                        <div key={i} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-xs font-bold text-gray-600">{post.day}</span>
                            <span className="text-xs text-gray-400">{post.date}</span>
                          </div>
                          <div className="text-sm font-medium">{CHANNEL_ICONS[post.channel]} {post.channel}</div>
                          <div className="text-xs text-gray-500 mt-1">{post.content_type}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'posts' && (
          <div>
            {posts.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <div className="text-5xl mb-4">📝</div>
                <p className="font-medium">No posts yet</p>
                <p className="text-sm mt-1">Generate content and save it as a draft</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {posts.map(post => (
                  <div key={post.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{CHANNEL_ICONS[post.channel]}</span>
                        <span className="font-semibold text-gray-900 capitalize">{post.channel}</span>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLORS[post.status]}`}>
                        {post.status}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{post.content}</p>
                    <div className="flex gap-2">
                      {post.status !== 'published' && (
                        <button
                          onClick={() => publishPost(post.id)}
                          className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition"
                        >
                          ✅ Publish
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
