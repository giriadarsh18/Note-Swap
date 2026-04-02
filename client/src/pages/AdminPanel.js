import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Spinner from '../components/common/Spinner';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [pendingNotes, setPendingNotes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');

  const fetchData = async () => {
    try {
      const [statsRes, notesRes, usersRes] = await Promise.all([
        api.get('/admin/stats'), api.get('/admin/notes/pending'), api.get('/admin/users')
      ]);
      setStats(statsRes.data.stats);
      setPendingNotes(notesRes.data.notes);
      setUsers(usersRes.data.users);
    } catch { toast.error('Failed to load admin data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (id) => {
    await api.put(`/admin/notes/${id}/approve`);
    toast.success('Note approved!');
    fetchData();
  };

  const handleReject = async (id) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    await api.put(`/admin/notes/${id}/reject`, { reason });
    toast.success('Note rejected');
    fetchData();
  };

  const handleBan = async (id) => {
    if (!window.confirm('Ban this user?')) return;
    await api.put(`/admin/users/${id}/ban`);
    toast.success('User banned');
    fetchData();
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Panel</h1>
      <div className="flex gap-4 border-b mb-6">
        {['stats', 'pending-notes', 'users'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`pb-3 px-1 text-sm font-medium capitalize ${activeTab === tab ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}>
            {tab.replace('-', ' ')} {tab === 'pending-notes' ? `(${pendingNotes.length})` : ''}
          </button>
        ))}
      </div>

      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[['👥', 'Total Users', stats.totalUsers], ['📚', 'Approved Notes', stats.totalNotes], ['🧾', 'Total Orders', stats.totalOrders], ['💰', 'Total Revenue', `₹${stats.totalRevenue?.toFixed(0)}`], ['💵', 'Platform Revenue (20%)', `₹${stats.platformRevenue?.toFixed(0)}`]].map(([icon, label, val]) => (
            <div key={label} className="card text-center">
              <span className="text-3xl">{icon}</span>
              <p className="text-2xl font-bold text-gray-900 mt-2">{val}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'pending-notes' && (
        <div className="space-y-4">
          {pendingNotes.length === 0 ? <p className="text-gray-400 text-center py-8">No pending notes 🎉</p> : (
            pendingNotes.map(note => (
              <div key={note._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{note.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{note.description?.slice(0, 120)}...</p>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{note.category?.university}</span>
                      <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{note.category?.subject}</span>
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">₹{note.price}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">by {note.seller?.name} ({note.seller?.email})</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(note._id)} className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700">✓ Approve</button>
                    <button onClick={() => handleReject(note._id)} className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-red-600">✗ Reject</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Name', 'Email', 'Role', 'Joined', 'Status', 'Action'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : u.role === 'seller' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span></td>
                  <td className="px-4 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><span className={`text-xs ${u.isBanned ? 'text-red-500' : 'text-green-600'}`}>{u.isBanned ? 'Banned' : 'Active'}</span></td>
                  <td className="px-4 py-3">
                    {!u.isBanned && u.role !== 'admin' && (
                      <button onClick={() => handleBan(u._id)} className="text-xs text-red-500 hover:underline">Ban</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
