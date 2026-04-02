import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNoteById } from '../redux/slices/notesSlice';
import { addToCart } from '../redux/slices/cartSlice';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Spinner from '../components/common/Spinner';

export default function NoteDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentNote: note, loading } = useSelector(state => state.notes);
  const { user } = useSelector(state => state.auth);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    dispatch(fetchNoteById(id));
    api.get(`/reviews/${id}`).then(r => setReviews(r.data.reviews)).catch(() => {});
  }, [dispatch, id]);

  const handleAddToCart = () => { dispatch(addToCart(note)); toast.success('Added to cart!'); };

  const handleBuyNow = async () => {
    if (!user) { toast.error('Please login first'); return; }
    if (note.isFree) {
      try {
        const { data } = await api.get(`/payments/free/${note._id}`);
        window.open(data.downloadUrl, '_blank');
      } catch { toast.error('Error downloading'); }
      return;
    }
    try {
      const { data } = await api.post(`/payments/razorpay/${note._id}`);
      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: 'INR',
        name: 'NoteSwap',
        description: note.title,
        order_id: data.order.id,
        handler: async (response) => {
          await api.post('/payments/razorpay/verify', response);
          toast.success('Payment successful! Check your orders.');
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch { toast.error('Payment failed'); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/reviews/${id}`, reviewForm);
      toast.success('Review added!');
      const r = await api.get(`/reviews/${id}`);
      setReviews(r.data.reviews);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (!note) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="card">
            {note.thumbnailUrl ? (
              <img src={note.thumbnailUrl} alt={note.title} className="w-full h-48 object-cover rounded-lg mb-4" />
            ) : (
              <div className="w-full h-48 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center text-6xl mb-4">📄</div>
            )}
            <h1 className="text-2xl font-bold text-gray-900">{note.title}</h1>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">{note.category?.university}</span>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">{note.category?.subject}</span>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">{note.category?.semester} Sem</span>
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full capitalize">{note.category?.type?.replace('_', ' ')}</span>
            </div>
            <div className="flex items-center gap-3 mt-3 text-sm text-gray-500">
              <span>★ {note.averageRating || 0} ({note.numReviews} reviews)</span>
              <span>• {note.downloads} downloads</span>
              {note.pages && <span>• {note.pages} pages</span>}
            </div>
            <p className="text-gray-600 mt-4 text-sm leading-relaxed">{note.description}</p>
            {note.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {note.tags.map(t => <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{t}</span>)}
              </div>
            )}
            <div className="mt-3 text-xs text-gray-400">
              By <span className="font-medium text-gray-600">{note.seller?.name}</span> • {note.seller?.university}
            </div>
          </div>

          {/* Reviews */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">Reviews ({reviews.length})</h2>
            {user && (
              <form onSubmit={handleReview} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Rating</label>
                  <select className="input-field mt-1 text-sm" value={reviewForm.rating} onChange={e => setReviewForm(f => ({ ...f, rating: Number(e.target.value) }))}>
                    {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Comment</label>
                  <textarea rows={3} className="input-field mt-1 text-sm" placeholder="Share your experience..."
                    value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} required />
                </div>
                <button type="submit" className="btn-primary text-sm">Submit Review</button>
              </form>
            )}
            {reviews.length === 0 ? <p className="text-gray-400 text-sm">No reviews yet.</p> : (
              <div className="space-y-4">
                {reviews.map(r => (
                  <div key={r._id} className="border-b pb-4 last:border-0">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 text-xs font-semibold">
                        {r.buyer?.name?.[0]}
                      </div>
                      <span className="text-sm font-medium">{r.buyer?.name}</span>
                      <span className="text-yellow-400 text-sm">{'★'.repeat(r.rating)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Purchase Card */}
        <div className="space-y-4">
          <div className="card sticky top-20">
            <p className="text-3xl font-bold text-indigo-600 mb-2">{note.isFree ? 'FREE' : `₹${note.price}`}</p>
            <button onClick={handleBuyNow} className="btn-primary w-full py-3 text-base mb-2">
              {note.isFree ? '⬇️ Download Free' : '⚡ Buy Now'}
            </button>
            {!note.isFree && (
              <button onClick={handleAddToCart} className="btn-secondary w-full py-3 text-base">🛒 Add to Cart</button>
            )}
            <div className="mt-4 space-y-2 text-sm text-gray-500">
              <p>✅ Instant PDF download</p>
              <p>✅ Secure payment</p>
              <p>✅ 24-hour download link</p>
              <p>✅ Money-back guarantee</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
