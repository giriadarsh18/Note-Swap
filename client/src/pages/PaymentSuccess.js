import React from 'react';
import { Link } from 'react-router-dom';

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="card text-center max-w-md">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-900">Payment Successful!</h1>
        <p className="text-gray-500 mt-2">Your purchase is complete. You can now download your notes from the dashboard.</p>
        <Link to="/dashboard" className="btn-primary mt-6 inline-block">Go to Dashboard</Link>
      </div>
    </div>
  );
}
