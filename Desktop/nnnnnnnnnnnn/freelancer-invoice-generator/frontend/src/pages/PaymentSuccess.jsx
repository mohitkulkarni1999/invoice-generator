import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader } from 'lucide-react';
import { paymentAPI } from '../services/api';
import { useDispatch } from 'react-redux';
import { getProfile } from '../store/authSlice';
import toast from 'react-hot-toast';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    const sessionId = searchParams.get('session_id');
    
    if (!sessionId) {
      toast.error('Invalid payment session');
      navigate('/dashboard');
      return;
    }

    try {
      const response = await paymentAPI.verifyPayment(sessionId);
      setVerified(true);
      toast.success('Payment verified successfully!');
      
      // Refresh user profile to get updated plan
      await dispatch(getProfile());
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    } catch (error) {
      toast.error('Payment verification failed');
      console.error(error);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8 text-center">
        {verifying ? (
          <>
            <Loader className="w-16 h-16 text-primary-600 animate-spin mx-auto" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900">
              Verifying Payment...
            </h2>
            <p className="mt-2 text-gray-600">
              Please wait while we confirm your transaction
            </p>
          </>
        ) : verified ? (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              Payment Successful!
            </h2>
            <p className="mt-2 text-gray-600">
              Thank you for your payment. Your account has been updated.
            </p>
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                ✓ Payment confirmed<br />
                ✓ Account upgraded<br />
                ✓ Ready to use
              </p>
            </div>
            <p className="mt-6 text-sm text-gray-500">
              Redirecting to dashboard...
            </p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-3xl">❌</span>
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              Verification Failed
            </h2>
            <p className="mt-2 text-gray-600">
              We couldn't verify your payment. Please contact support if you were charged.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
