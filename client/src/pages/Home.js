import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotes } from '../redux/slices/notesSlice';
import NoteCard from '../components/common/NoteCard';
import Spinner from '../components/common/Spinner';

export default function Home() {
  const dispatch = useDispatch();
  const { notes, loading } = useSelector(state => state.notes);

  useEffect(() => { dispatch(fetchNotes({ limit: 8 })); }, [dispatch]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">📚 NoteSwap</h1>
          <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
            Buy & sell high-quality university notes, past papers & study guides. Ace your exams with peer-verified content.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/notes" className="bg-white text-indigo-600 px-8 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition-colors">Browse Notes</Link>
            <Link to="/register" className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-indigo-600 transition-colors">Start Selling</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-10 border-b">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[['10,000+', 'Notes Available'], ['5,000+', 'Happy Students'], ['500+', 'Sellers'], ['50+', 'Universities']].map(([val, label]) => (
            <div key={label}>
              <p className="text-3xl font-bold text-indigo-600">{val}</p>
              <p className="text-gray-500 text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Notes */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Notes</h2>
          <Link to="/notes" className="text-indigo-600 hover:underline text-sm font-medium">View all →</Link>
        </div>
        {loading ? <Spinner /> : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {notes.map(note => <NoteCard key={note._id} note={note} />)}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-10">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              ['🔍', 'Browse & Search', 'Find notes by university, subject, semester or keyword'],
              ['💳', 'Secure Payment', 'Pay securely via Stripe or Razorpay'],
              ['⬇️', 'Instant Download', 'Download your PDF immediately after payment'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="card text-center">
                <div className="text-4xl mb-3">{icon}</div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
