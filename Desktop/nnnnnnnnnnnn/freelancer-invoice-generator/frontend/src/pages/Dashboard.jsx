import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  FileText, 
  Users, 
  DollarSign, 
  TrendingUp,
  Plus,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { invoiceAPI, clientAPI } from '../services/api';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState({
    total_invoices: 0,
    total_earnings: '0.00',
    pending_amount: '0.00',
    by_status: []
  });
  const [clientStats, setClientStats] = useState({ total_clients: 0 });
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invoiceStatsRes, clientStatsRes, recentInvoicesRes] = await Promise.all([
        invoiceAPI.getStats(),
        clientAPI.getStats(),
        invoiceAPI.getAll({ limit: 5 })
      ]);

      setStats(invoiceStatsRes.data.data);
      setClientStats(clientStatsRes.data.data);
      setRecentInvoices(recentInvoicesRes.data.data.invoices);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      draft: 'badge-gray',
      sent: 'badge-blue',
      paid: 'badge-green',
      overdue: 'badge-red',
      cancelled: 'badge-gray'
    };
    return classes[status] || 'badge-gray';
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color, link }) => (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color.replace('text', 'bg').replace('600', '100')}`}>
          <Icon className={`h-8 w-8 ${color}`} />
        </div>
      </div>
      {link && (
        <Link 
          to={link} 
          className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center"
        >
          View all →
        </Link>
      )}
    </div>
  );

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-gray-500">Welcome back, {user?.name}!</p>
          </div>
          <Link
            to="/invoices/create"
            className="mt-4 sm:mt-0 btn btn-primary inline-flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>New Invoice</span>
          </Link>
        </div>

        {/* Plan Status */}
        {user?.plan_type === 'free' && (
          <div className="bg-gradient-to-r from-primary-50 to-purple-50 border border-primary-200 rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {user.invoice_count === 0 ? '🎉 First Invoice Free!' : '💎 Upgrade to Premium'}
                </h3>
                <p className="mt-1 text-gray-600">
                  {user.invoice_count === 0 
                    ? 'Create your first invoice for free. Additional invoices require payment.'
                    : `You've created ${user.invoice_count} invoice(s). Upgrade to premium for unlimited invoices!`
                  }
                </p>
                {user.invoice_count > 0 && (
                  <ul className="mt-3 space-y-1 text-sm text-gray-600">
                    <li>✓ Unlimited invoices for just $5</li>
                    <li>✓ 5 premium templates</li>
                    <li>✓ Priority support</li>
                  </ul>
                )}
              </div>
              {user.invoice_count > 0 && (
                <Link
                  to="/upgrade"
                  className="btn btn-primary"
                >
                  Upgrade Now
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={FileText}
            title="Total Invoices"
            value={stats.total_invoices}
            subtitle={`${user?.invoice_count} generated`}
            color="text-primary-600"
            link="/invoices"
          />
          <StatCard
            icon={DollarSign}
            title="Total Earnings"
            value={`₹${stats.total_earnings}`}
            subtitle="Paid invoices"
            color="text-green-600"
          />
          <StatCard
            icon={Clock}
            title="Pending Amount"
            value={`₹${stats.pending_amount}`}
            subtitle="Awaiting payment"
            color="text-yellow-600"
          />
          <StatCard
            icon={Users}
            title="Total Clients"
            value={clientStats.total_clients}
            color="text-purple-600"
            link="/clients"
          />
        </div>

        {/* Invoice Status Breakdown */}
        {stats.by_status && stats.by_status.length > 0 && (
          <div className="card">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {stats.by_status.map((item) => (
                <div key={item.status} className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{item.count}</p>
                  <p className="text-sm text-gray-600 capitalize mt-1">{item.status}</p>
                  <p className="text-xs text-gray-500 mt-1">₹{parseFloat(item.total || 0).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Recent Invoices */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Invoices</h2>
            <Link to="/invoices" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all
            </Link>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No invoices yet</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating your first invoice.</p>
              <Link
                to="/invoices/create"
                className="mt-4 inline-flex items-center btn btn-primary"
              >
                <Plus size={18} className="mr-2" />
                Create Invoice
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Invoice
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Client
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link 
                          to={`/invoices/${invoice.id}`}
                          className="text-sm font-medium text-primary-600 hover:text-primary-700"
                        >
                          {invoice.invoice_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.client?.name}</div>
                        <div className="text-xs text-gray-500">{invoice.client?.company}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        ₹{parseFloat(invoice.total_amount).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${getStatusBadgeClass(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(invoice.date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/clients/create"
            className="card hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary-100 rounded-lg group-hover:bg-primary-200 transition-colors">
                <Users className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Add New Client</h3>
                <p className="text-sm text-gray-500">Create client profile</p>
              </div>
            </div>
          </Link>

          <Link
            to="/invoices/create"
            className="card hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Create Invoice</h3>
                <p className="text-sm text-gray-500">Generate new invoice</p>
              </div>
            </div>
          </Link>

          <Link
            to="/payments"
            className="card hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">View Payments</h3>
                <p className="text-sm text-gray-500">Payment history</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
