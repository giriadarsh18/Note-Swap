import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import toast from 'react-hot-toast';

export default function NoteCard({ note }) {
  const dispatch = useDispatch();

  const handleAddToCart = (e) => {
    e.preventDefault();
    dispatch(addToCart(note));
    toast.success('Added to cart!');
  };

  return (
    <Link to={`/notes/${note._id}`} className="block group">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
        {note.thumbnailUrl ? (
          <img src={note.thumbnailUrl} alt={note.title} className="w-full h-40 object-cover" />
        ) : (
          <div className="w-full h-40 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-5xl">📄</div>
        )}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 line-clamp-2 text-sm">{note.title}</h3>
          </div>
          <p className="text-xs text-gray-500 mt-1">{note.category?.subject} • {note.category?.semester}</p>
          <p className="text-xs text-gray-400 mt-1">{note.category?.university}</p>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-yellow-400 text-xs">★</span>
            <span className="text-xs text-gray-600">{note.averageRating || '0'} ({note.numReviews})</span>
          </div>
          <div className="flex items-center justify-between mt-3">
            <span className="font-bold text-indigo-600">
              {note.isFree ? 'FREE' : `₹${note.price}`}
            </span>
            <button
              onClick={handleAddToCart}
              className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
