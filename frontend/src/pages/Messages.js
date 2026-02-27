import React, { useState, useEffect } from 'react';
import { messageAPI } from '../api';
import { Sidebar } from './Dashboard';

const CHANNEL_ICONS = { instagram: '📸', facebook: '👍', twitter: '🐦', email: '📧', sms: '📱', chat: '💬' };
const STATUS_COLORS = {
  received: 'bg-blue-100 text-blue-700',
  replied: 'bg-green-100 text-green-700',
  escalated: 'bg-red-100 text-red-700',
  archived: 'bg-gray-100 text-gray-500',
};

export default function Messages({ user, logout }) {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [simulateForm, setSimulateForm] = useState({ sender: '', content: '', channel: 'email' });
  const [showSimulate, setShowSimulate] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = () => messageAPI.list().then(r => setMessages(r.data)).catch(() => {});

  useEffect(() => { load(); }, []);

  const sendSimulated = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await messageAPI.incoming(simulateForm);
      setSimulateForm({ sender: '', content: '', channel: 'email' });
      setShowSimulate(false);
      load();
      alert(`AI Reply: ${res.data.ai_reply}\n\n${res.data.escalated ? '⚠️ This message was flagged for escalation!' : '✅ Handled automatically'}`);
    } catch { alert('Error processing message'); }
    finally { setLoading(false); }
  };

  const sendReply = async () => {
    if (!selected || !replyText.trim()) return;
    await messageAPI.reply(selected.id, replyText);
    setReplyText('');
    load();
    setSelected(null);
  };

  const filtered = messages.filter(m => filter === 'all' || m.status === filter);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar user={user} logout={logout} />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">💬 AI Correspondence</h1>
            <p className="text-gray-500 mt-1">Auto-reply, FAQ handling, and escalation management</p>
          </div>
          <button
            onClick={() => setShowSimulate(!showSimulate)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition"
          >
            + Simulate Incoming
          </button>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'All', key: 'all', icon: '📨', color: 'text-gray-600' },
            { label: 'Received', key: 'received', icon: '🔵', color: 'text-blue-600' },
            { label: 'Replied', key: 'replied', icon: '✅', color: 'text-green-600' },
            { label: 'Escalated', key: 'escalated', icon: '🚨', color: 'text-red-600' },
          ].map(s => {
            const count = s.key === 'all' ? messages.length : messages.filter(m => m.status === s.key).length;
            return (
              <button key={s.key} onClick={() => setFilter(s.key)}
                className={`bg-white rounded-2xl p-4 shadow-sm border transition ${filter === s.key ? 'border-indigo-400 ring-2 ring-indigo-200' : 'border-gray-100 hover:border-gray-200'}`}>
                <div className={`text-2xl font-bold ${s.color}`}>{count}</div>
                <div className="text-sm text-gray-500">{s.label}</div>
              </button>
            );
          })}
        </div>

        {/* Simulate form */}
        {showSimulate && (
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 mb-6 text-white">
            <h2 className="text-lg font-bold mb-4">🤖 Simulate Incoming Message</h2>
            <p className="text-indigo-200 text-sm mb-4">Test how the AI handles customer messages, FAQs, and escalations</p>
            <form onSubmit={sendSimulated} className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-1">Sender</label>
                <input required type="text" placeholder="customer@example.com"
                  className="w-full bg-white/20 backdrop-blur text-white placeholder-white/60 border border-white/30 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-white/50"
                  value={simulateForm.sender}
                  onChange={e => setSimulateForm({ ...simulateForm, sender: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-1">Channel</label>
                <select
                  className="w-full bg-white/20 backdrop-blur text-white border border-white/30 rounded-xl px-4 py-2.5 focus:outline-none"
                  value={simulateForm.channel}
                  onChange={e => setSimulateForm({ ...simulateForm, channel: e.target.value })}
                >
                  {Object.keys(CHANNEL_ICONS).map(c => <option key={c} value={c} className="text-gray-900">{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/80 mb-1">&nbsp;</label>
                <button type="submit" disabled={loading}
                  className="w-full bg-white text-indigo-700 font-bold px-5 py-2.5 rounded-xl hover:bg-indigo-50 transition disabled:opacity-50">
                  {loading ? '⏳ Processing...' : '🤖 Send to AI'}
                </button>
              </div>
              <div className="col-span-3">
                <label className="block text-sm font-semibold text-white/80 mb-1">Message</label>
                <textarea required rows={2} placeholder="Try: 'What are your prices?' or 'I want a refund NOW!' or 'What are your hours?'"
                  className="w-full bg-white/20 backdrop-blur text-white placeholder-white/60 border border-white/30 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-white/50"
                  value={simulateForm.content}
                  onChange={e => setSimulateForm({ ...simulateForm, content: e.target.value })}
                />
              </div>
            </form>
          </div>
        )}

        {/* Messages list + detail */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400 bg-white rounded-2xl">
                <div className="text-5xl mb-4">💬</div>
                <p className="font-medium">No messages yet</p>
                <p className="text-sm mt-1">Simulate incoming messages to test AI responses</p>
              </div>
            ) : filtered.map(msg => (
              <div key={msg.id}
                onClick={() => setSelected(msg)}
                className={`bg-white rounded-2xl p-4 shadow-sm border cursor-pointer transition ${selected?.id === msg.id ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-gray-100 hover:border-gray-200'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{CHANNEL_ICONS[msg.channel] || '💬'}</span>
                    <span className="font-semibold text-gray-900 text-sm">{msg.sender}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {msg.escalated && <span className="text-red-500 text-xs font-bold">🚨 ESCALATED</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${STATUS_COLORS[msg.status]}`}>{msg.status}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{msg.content}</p>
                <p className="text-xs text-gray-400 mt-2">{new Date(msg.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>

          {/* Detail panel */}
          <div>
            {selected ? (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-gray-900">Message Detail</h2>
                  <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="text-xs text-gray-500 mb-1">From: {selected.sender} via {selected.channel}</div>
                  <p className="text-gray-800 text-sm">{selected.content}</p>
                </div>

                {selected.ai_reply && (
                  <div className={`rounded-xl p-4 mb-4 ${selected.escalated ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
                    <div className="text-xs font-semibold mb-1 flex items-center gap-1">
                      {selected.escalated ? '🚨' : '🤖'} AI Response
                      {selected.escalated && <span className="text-red-600 ml-1">(Escalated to human)</span>}
                    </div>
                    <p className={`text-sm ${selected.escalated ? 'text-red-700' : 'text-green-700'}`}>{selected.ai_reply}</p>
                  </div>
                )}

                {selected.escalated && (
                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">✏️ Manual Reply</label>
                    <textarea
                      rows={3}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2"
                      placeholder="Type your manual reply..."
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                    />
                    <button onClick={sendReply}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition w-full">
                      Send Reply
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center text-gray-400">
                <div className="text-4xl mb-3">👆</div>
                <p className="font-medium">Select a message to view details</p>
                <p className="text-sm mt-1">AI replies and escalation info will appear here</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
