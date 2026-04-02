import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotes } from '../redux/slices/notesSlice';
import NoteCard from '../components/common/NoteCard';
import Spinner from '../components/common/Spinner';

const UNIVERSITIES = ['IIT Bombay', 'IIT Delhi', 'NIT Trichy', 'VIT', 'Anna University', 'BITS Pilani'];
const SUBJECTS = ['Mathematics', 'Physics', 'Data Structures', 'DBMS', 'OS', 'Networks', 'Machine Learning'];
const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
const TYPES = ['notes', 'question_paper', 'study_guide', 'other'];

export default function Notes() {
  const dispatch = useDispatch();
  const { notes, loading, total, pages } = useSelector(state => state.notes);
  const [filters, setFilters] = useState({ keyword: '', university: '', subject: '', semester: '', type: '', minPrice: '', maxPrice: '', page: 1 });

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v));
    dispatch(fetchNotes(params));
  }, [dispatch, filters]);

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Browse Notes <span className="text-gray-400 font-normal text-lg">({total})</span></h1>
      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className="w-56 shrink-0 hidden md:block">
          <div className="card space-y-5">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Search</label>
              <input className="input-field mt-1 text-sm" placeholder="Keyword..."
                value={filters.keyword} onChange={e => setFilter('keyword', e.target.value)} />
            </div>
            {[['University', 'university', UNIVERSITIES], ['Subject', 'subject', SUBJECTS], ['Semester', 'semester', SEMESTERS], ['Type', 'type', TYPES]].map(([label, key, options]) => (
              <div key={key}>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
                <select className="input-field mt-1 text-sm" value={filters[key]} onChange={e => setFilter(key, e.target.value)}>
                  <option value="">All</option>
                  {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Price Range (₹)</label>
              <div className="flex gap-2 mt-1">
                <input className="input-field text-sm" placeholder="Min" type="number" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)} />
                <input className="input-field text-sm" placeholder="Max" type="number" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)} />
              </div>
            </div>
            <button onClick={() => setFilters({ keyword: '', university: '', subject: '', semester: '', type: '', minPrice: '', maxPrice: '', page: 1 })}
              className="w-full text-sm text-indigo-600 hover:underline">Clear Filters</button>
          </div>
        </aside>

        {/* Notes Grid */}
        <div className="flex-1">
          {loading ? <div className="flex justify-center py-20"><Spinner /></div> : (
            <>
              {notes.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <p className="text-5xl mb-4">📭</p>
                  <p>No notes found. Try different filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                  {notes.map(note => <NoteCard key={note._id} note={note} />)}
                </div>
              )}
              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setFilters(f => ({ ...f, page: p }))}
                      className={`w-9 h-9 rounded-lg text-sm font-medium ${filters.page === p ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
