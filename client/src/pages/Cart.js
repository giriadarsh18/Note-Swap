import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart } from '../redux/slices/cartSlice';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Cart() {
  const dispatch = useDispatch();
  const { items } = useSelector(state => state.cart);
  const total = items.reduce((sum, item) => sum + (item.isFree ? 0 : item.price), 0);

  const handleCheckout = async (noteId) => {
    try {
      const { data } = await api.post(`/payments/razorpay/${noteId}`);
      const options = {
        key: data.key, amount: data.order.amount, currency: 'INR',
        name: 'NoteSwap', order_id: data.order.id,
        handler: async (response) => {
          await api.post('/payments/razorpay/verify', response);
          toast.success('Payment successful!');
        },
      };
      new window.Razorpay(options).open();
    } catch { toast.error('Payment failed'); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart ({items.length})</h1>
      {items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🛒</p>
          <p>Your cart is empty</p>
          <Link to="/notes" className="text-indigo-600 hover:underline mt-2 block">Browse Notes →</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(item => (
            <div key={item._id} className="card flex items-center gap-4">
              <div className="w-16 h-16 bg-indigo-100 rounded-lg flex items-center justify-center text-2xl shrink-0">📄</div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{item.title}</p>
                <p className="text-sm text-gray-500">{item.category?.subject} • {item.category?.university}</p>
                <p className="text-indigo-600 font-bold mt-1">{item.isFree ? 'FREE' : `₹${item.price}`}</p>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => handleCheckout(item._id)} className="btn-primary text-sm py-1.5">Buy Now</button>
                <button onClick={() => dispatch(removeFromCart(item._id))} className="text-sm text-red-500 hover:text-red-700">Remove</button>
              </div>
            </div>
          ))}
          <div className="card">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total</span>
              <span className="text-indigo-600">₹{total}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
