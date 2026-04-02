import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/common/Spinner';

export default function Profile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/users/${id}`).then(r => setUser(r.data.user)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (!user) return <div className="text-center py-20 text-gray-400">User not found</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="card text-center">
        <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-3xl mx-auto mb-4">
          {user.avatar ? <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full object-cover" /> : user.name?.[0]}
        </div>
        <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
        <p className="text-gray-500 mt-1">{user.university}</p>
        <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${user.role === 'seller' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{user.role}</span>
        {user.bio && <p className="text-gray-600 mt-4 text-sm">{user.bio}</p>}
        <p className="text-xs text-gray-400 mt-4">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
      </div>
    </div>
  );
}
