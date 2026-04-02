import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

const UNIVERSITIES = ['IIT Bombay', 'IIT Delhi', 'NIT Trichy', 'VIT', 'Anna University', 'BITS Pilani', 'Other'];
const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Data Structures', 'DBMS', 'OS', 'Networks', 'Machine Learning', 'Other'];
const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

export default function UploadNote() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', price: '', university: '', subject: '', semester: '', type: 'notes', tags: '', pages: ''
  });
  const [files, setFiles] = useState({ fullPdf: null, samplePdf: null, thumbnail: null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.fullPdf) { toast.error('Full PDF is required'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (files.fullPdf) fd.append('fullPdf', files.fullPdf);
      if (files.samplePdf) fd.append('samplePdf', files.samplePdf);
      if (files.thumbnail) fd.append('thumbnail', files.thumbnail);

      await api.post('/notes', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Note submitted for review!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Upload Note / Paper</h1>
      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input required className="input-field" placeholder="e.g. Data Structures Complete Notes 2024"
            value={form.title} onChange={e => setF('title', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea rows={4} required className="input-field" placeholder="Describe what's covered in these notes..."
            value={form.description} onChange={e => setF('description', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[['University', 'university', UNIVERSITIES], ['Subject', 'subject', SUBJECTS], ['Semester', 'semester', SEMESTERS]].map(([label, key, opts]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label} *</label>
              <select required className="input-field" value={form[key]} onChange={e => setF(key, e.target.value)}>
                <option value="">Select {label}</option>
                {opts.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select className="input-field" value={form.type} onChange={e => setF('type', e.target.value)}>
              {['notes', 'question_paper', 'study_guide', 'other'].map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
            <input required type="number" min="0" className="input-field" placeholder="0 for free"
              value={form.price} onChange={e => setF('price', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pages</label>
            <input type="number" min="1" className="input-field" placeholder="Number of pages"
              value={form.pages} onChange={e => setF('pages', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
          <input className="input-field" placeholder="arrays, trees, graphs"
            value={form.tags} onChange={e => setF('tags', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full PDF * <span className="text-gray-400 text-xs">(private - buyers only)</span></label>
          <input required type="file" accept="application/pdf" className="input-field text-sm"
            onChange={e => setFiles(f => ({ ...f, fullPdf: e.target.files[0] }))} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sample PDF <span className="text-gray-400 text-xs">(optional - public preview)</span></label>
          <input type="file" accept="application/pdf" className="input-field text-sm"
            onChange={e => setFiles(f => ({ ...f, samplePdf: e.target.files[0] }))} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail <span className="text-gray-400 text-xs">(optional)</span></label>
          <input type="file" accept="image/*" className="input-field text-sm"
            onChange={e => setFiles(f => ({ ...f, thumbnail: e.target.files[0] }))} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Uploading...' : '📤 Submit for Review'}
        </button>
        <p className="text-xs text-gray-400 text-center">Your note will be reviewed by our admin team before going live.</p>
      </form>
    </div>
  );
}
