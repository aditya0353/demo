import React, { useState } from 'react';
import PaymentQR from '../components/PaymentQR';

const TestPayment = () => {
  const [showQR, setShowQR] = useState(false);

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold text-white mb-4">
          🧪 Test Payment QR
        </h1>
        
        <p className="text-gray-400 mb-8">
          Click the button below to see your payment QR code
        </p>

        {/* Different plan options to test */}
        <div className="space-x-4">
          <button
            onClick={() => setShowQR('6hr')}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Test 6hr Plan (₹200)
          </button>
          
          <button
            onClick={() => setShowQR('12hr')}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600"
          >
            Test 12hr Plan (₹350)
          </button>
          
          <button
            onClick={() => setShowQR('24hr')}
            className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600"
          >
            Test 24hr Plan (₹500)
          </button>
        </div>

        {/* Show QR Modal */}
        {showQR && (
          <PaymentQR
            plan={showQR}
            onClose={() => setShowQR(false)}
          />
        )}
      </div>
    </div>
  );
};

export default TestPayment;