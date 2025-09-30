import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Crown, Check, Zap, Star, Shield } from 'lucide-react';
import Layout from '../components/Layout';
import PaymentModal from '../components/PaymentModal';

const Upgrade = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  if (user?.plan_type === 'premium') {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto text-center py-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full mb-6">
            <Crown className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">You're Already Premium!</h1>
          <p className="mt-4 text-gray-600">
            Enjoy unlimited invoice generation and all premium features.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-6 btn btn-primary"
          >
            Go to Dashboard
          </button>
        </div>
      </Layout>
    );
  }

  const features = [
    {
      icon: Zap,
      title: 'Unlimited Invoices',
      description: 'Generate as many invoices as you need without any per-invoice fees'
    },
    {
      icon: Star,
      title: '5 Premium Templates',
      description: 'Access to beautiful, professional invoice templates'
    },
    {
      icon: Shield,
      title: 'Priority Support',
      description: 'Get help faster with priority email support'
    },
    {
      icon: Crown,
      title: 'Custom Branding',
      description: 'Add your logo and customize invoice appearance'
    }
  ];

  const comparison = [
    { feature: 'First Invoice', free: true, premium: true },
    { feature: 'Additional Invoices', free: '$2.00 each', premium: 'Unlimited' },
    { feature: 'Classic Template', free: true, premium: true },
    { feature: 'Premium Templates (4)', free: false, premium: true },
    { feature: 'PDF Export', free: true, premium: true },
    { feature: 'Client Management', free: true, premium: true },
    { feature: 'Priority Support', free: false, premium: true },
    { feature: 'Custom Branding', free: false, premium: true }
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Hero Section */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full mb-4">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900">Upgrade to Premium</h1>
          <p className="mt-4 text-xl text-gray-600">
            Unlock unlimited invoices and premium features
          </p>
        </div>

        {/* Pricing Card */}
        <div className="max-w-md mx-auto">
          <div className="card border-2 border-primary-500 shadow-xl">
            <div className="bg-gradient-to-r from-primary-600 to-purple-600 -mx-6 -mt-6 px-6 py-4 rounded-t-lg">
              <div className="text-center text-white">
                <h2 className="text-2xl font-bold">Premium Plan</h2>
                <p className="text-primary-100 text-sm mt-1">One-time payment</p>
              </div>
            </div>

            <div className="text-center py-6">
              <div className="flex items-baseline justify-center">
                <span className="text-5xl font-bold text-gray-900">₹399</span>
                <span className="text-xl text-gray-500 ml-2">once</span>
              </div>
              <p className="mt-2 text-gray-600">Lifetime access</p>
            </div>

            <div className="space-y-4 mb-6">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-semibold text-gray-900">{feature.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowPaymentModal(true)}
              className="w-full btn btn-primary text-lg py-3"
            >
              Upgrade Now
            </button>

            <p className="text-xs text-center text-gray-500 mt-4">
              🔒 Secure payment • No recurring charges
            </p>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Compare Plans
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">
                    Feature
                  </th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-900">
                    Free
                  </th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-900 bg-primary-50">
                    Premium
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {comparison.map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {item.feature}
                    </td>
                    <td className="px-6 py-4 text-center text-sm">
                      {typeof item.free === 'boolean' ? (
                        item.free ? (
                          <Check className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <span className="text-gray-400">—</span>
                        )
                      ) : (
                        <span className="text-gray-700">{item.free}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center text-sm bg-primary-50">
                      {typeof item.premium === 'boolean' ? (
                        item.premium ? (
                          <Check className="w-5 h-5 text-primary-600 mx-auto" />
                        ) : (
                          <span className="text-gray-400">—</span>
                        )
                      ) : (
                        <span className="font-medium text-primary-700">{item.premium}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ROI Calculator */}
        <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-primary-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            💰 Return on Investment
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600">3+</div>
              <p className="text-sm text-gray-600 mt-1">
                Invoices to break even
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600">₹∞</div>
              <p className="text-sm text-gray-600 mt-1">
                Unlimited savings after
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600">1x</div>
              <p className="text-sm text-gray-600 mt-1">
                One-time payment only
              </p>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-gray-700">
            If you create 10 invoices per month, Premium saves you <strong>₹18,000 annually</strong>!
          </p>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <button
            onClick={() => setShowPaymentModal(true)}
            className="btn btn-primary text-lg px-8 py-3 inline-flex items-center space-x-2"
          >
            <Crown size={20} />
            <span>Upgrade to Premium Now</span>
          </button>
          <p className="mt-4 text-sm text-gray-500">
            Join thousands of freelancers who upgraded
          </p>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          type="premium_plan"
          onSuccess={() => {
            setShowPaymentModal(false);
            navigate('/dashboard');
          }}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </Layout>
  );
};

export default Upgrade;
