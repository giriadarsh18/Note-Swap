import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../utils/api';
import Spinner from '../components/common/Spinner';

export default function Dashboard() {
  const { user } = useSelector(state => state.auth);
  const [orders, setOrders] = useState([]);
  const [myNotes, setMyNotes] = useState([]);
  const [sales, setSales] = useState({ orders: [], totalEarnings: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('purchases');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes] = await Promise.all([api.get('/orders/my-orders')]);
        setOrders(ordersRes.data.orders);
        if (user?.role === 'seller' || user?.role === 'admin') {
          const [notesRes, salesRes] = await Promise.all([api.get('/notes/my-notes'), api.get('/orders/my-sales')]);
          setMyNotes(notesRes.data.notes);
          setSales(salesRes.data);
        }
      } catch { } finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const handleDownload = async (orderId) => {
    try {
      const { data } = await api.get(`/orders/download/${orderId}`);
      window.open(data.downloadUrl, '_blank');
    } catch { }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back, {user?.name}! 👋</p>
        </div>
        {(user?.role === 'seller' || user?.role === 'admin') && (
          <Link to="/upload" className="btn-primary">+ Upload Note</Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          ['📚', 'Purchases', orders.length],
          ...(user?.role !== 'buyer' ? [
            ['📤', 'My Notes', myNotes.length],
            ['💰', 'Total Sales', sales.orders.length],
            ['💵', 'Earnings', `₹${sales.totalEarnings?.toFixed(0)}`],
          ] : []),
        ].map(([icon, label, val]) => (
          <div key={label} className="card text-center">
            <span className="text-2xl">{icon}</span>
            <p className="text-xl font-bold text-gray-900 mt-1">{val}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b mb-6">
        {['purchases', ...(user?.role !== 'buyer' ? ['my-notes', 'sales'] : [])].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`pb-3 px-1 text-sm font-medium capitalize transition-colors ${activeTab === tab ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {tab.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Purchases Tab */}
      {activeTab === 'purchases' && (
        <div className="space-y-3">
          {orders.length === 0 ? <p className="text-gray-400 text-center py-8">No purchases yet. <Link to="/notes" className="text-indigo-600">Browse notes →</Link></p> : (
            orders.map(order => (
              <div key={order._id} className="card flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{order.note?.title}</p>
                  <p className="text-sm text-gray-500">₹{order.amount} • {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <button onClick={() => handleDownload(order._id)} className="btn-primary text-sm py-1.5">⬇️ Download</button>
              </div>
            ))
          )}
        </div>
      )}

      {/* My Notes Tab */}
      {activeTab === 'my-notes' && (
        <div className="space-y-3">
          {myNotes.map(note => (
            <div key={note._id} className="card flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{note.title}</p>
                <div className="flex gap-2 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    note.status === 'approved' ? 'bg-green-100 text-green-700' :
                    note.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>{note.status}</span>
                  <span className="text-xs text-gray-500">₹{note.price} • {note.downloads} downloads</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sales Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-3">
          {sales.orders.length === 0 ? <p className="text-gray-400 text-center py-8">No sales yet.</p> : (
            sales.orders.map(order => (
              <div key={order._id} className="card flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{order.note?.title}</p>
                  <p className="text-sm text-gray-500">Buyer: {order.buyer?.name} • +₹{(order.amount * 0.8).toFixed(0)}</p>
                </div>
                <span className="text-xs text-green-600 font-medium">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
