import { useState } from 'react';
import { X, CreditCard, Loader } from 'lucide-react';
import { paymentAPI } from '../services/api';
import { useDispatch } from 'react-redux';
import { updateUserData } from '../store/authSlice';
import toast from 'react-hot-toast';

const PaymentModal = ({ type, invoiceId, onSuccess, onClose }) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const getPricing = () => {
    if (type === 'premium_plan') {
      return {
        amount: 399.00,
        title: 'Premium Plan',
        description: 'Upgrade to premium for unlimited invoices',
        features: [
          'Unlimited invoice generation',
          '9 premium templates',
          'Priority support',
          'No per-invoice fees'
        ]
      };
    } else {
      return {
        amount: 150.00,
        title: 'Single Invoice Payment',
        description: 'Pay to download this invoice',
        features: [
          'Download invoice as PDF',
          'Professional template',
          'Valid for this invoice only'
        ]
      };
    }
  };

  const handleCheckout = async () => {
    try {
      setLoading(true);
      
      const payload = {
        payment_type: type,
        invoice_id: invoiceId
      };

      const response = await paymentAPI.createCheckout(payload);
      const { url } = response.data.data;

      // Redirect to Stripe checkout
      window.location.href = url;
    } catch (error) {
      toast.error('Failed to initiate payment');
      console.error(error);
      setLoading(false);
    }
  };

  const pricing = getPricing();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-purple-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                {pricing.title}
              </h3>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <div className="text-center mb-6">
              <div className="text-4xl font-bold text-gray-900">
                ₹{pricing.amount.toFixed(2)}
              </div>
              <p className="mt-2 text-gray-600">{pricing.description}</p>
            </div>

            {/* Features */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">
                What's included:
              </h4>
              <ul className="space-y-2">
                {pricing.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm text-gray-700">
                    <span className="text-green-500 mr-2">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Payment Button */}
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full btn btn-primary flex items-center justify-center space-x-2 text-lg py-3"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CreditCard size={20} />
                  <span>Proceed to Payment</span>
                </>
              )}
            </button>

            <p className="mt-4 text-xs text-center text-gray-500">
              Secure payment powered by Stripe
            </p>

            {type === 'per_invoice' && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-800">
                  💡 <strong>Pro Tip:</strong> Upgrade to Premium for just ₹399 and get unlimited invoices!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
