import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Plus, Trash2, Save, FileText } from 'lucide-react';
import { invoiceAPI, clientAPI, paymentAPI } from '../services/api';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import PaymentModal from '../components/PaymentModal';

const CreateInvoice = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useSelector((state) => state.auth);
  
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    client_id: searchParams.get('client') || '',
    date: new Date().toISOString().split('T')[0],
    due_date: '',
    items: [{ description: '', quantity: 1, rate: 0, unit: 'hours' }],
    tax_rate: 0,
    discount: 0,
    notes: '',
    terms: 'Payment is due within 30 days',
    template_id: 1,
    currency: 'INR'
  });
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [createdInvoiceId, setCreatedInvoiceId] = useState(null);

  useEffect(() => {
    fetchClients();
    // Set default due date (30 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    setFormData(prev => ({ ...prev, due_date: dueDate.toISOString().split('T')[0] }));
  }, []);

  const fetchClients = async () => {
    try {
      const response = await clientAPI.getAll({ limit: 100 });
      setClients(response.data.data.clients);
    } catch (error) {
      toast.error('Failed to fetch clients');
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, rate: 0, unit: 'hours' }]
    });
  };

  const removeItem = (index) => {
    if (formData.items.length === 1) {
      toast.error('At least one item is required');
      return;
    }
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => {
      return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0);
    }, 0);
  };

  const calculateTax = (subtotal) => {
    return (subtotal * (parseFloat(formData.tax_rate) || 0)) / 100;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const tax = calculateTax(subtotal);
    const discount = parseFloat(formData.discount) || 0;
    return subtotal + tax - discount;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.client_id) {
      toast.error('Please select a client');
      return;
    }

    if (formData.items.some(item => !item.description || item.quantity <= 0 || item.rate < 0)) {
      toast.error('Please fill in all item details correctly');
      return;
    }

    try {
      setLoading(true);
      const response = await invoiceAPI.create(formData);
      const invoice = response.data.data.invoice;
      
      toast.success('Invoice created successfully');
      
      // Check if payment is required
      const requiresPayment = user.plan_type === 'free' && user.invoice_count > 0;
      
      if (requiresPayment) {
        setCreatedInvoiceId(invoice.id);
        setShowPaymentModal(true);
      } else {
        navigate(`/invoices/${invoice.id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create invoice');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    if (createdInvoiceId) {
      navigate(`/invoices/${createdInvoiceId}`);
    }
  };

  const subtotal = calculateSubtotal();
  const tax = calculateTax(subtotal);
  const total = calculateTotal();

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create New Invoice</h1>
          <p className="mt-1 text-gray-500">Fill in the details to generate a professional invoice</p>
        </div>

        {/* Warning for payment requirement */}
        {user?.plan_type === 'free' && user?.invoice_count > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              💳 <strong>Payment Required:</strong> This invoice will require a payment of ₹150 to download.
              Upgrade to premium for unlimited invoices!
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Details */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Invoice Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="client_id" className="label">
                  Client *
                </label>
                <select
                  id="client_id"
                  name="client_id"
                  required
                  value={formData.client_id}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">Select a client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} {client.company && `(${client.company})`}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Don't see your client? <a href="/clients" className="text-primary-600">Add one here</a>
                </p>
              </div>

              <div>
                <label htmlFor="template_id" className="label">
                  Template {user?.plan_type === 'premium' && <span className="text-green-600">✓ Premium</span>}
                </label>
                <select
                  id="template_id"
                  name="template_id"
                  value={formData.template_id}
                  onChange={handleChange}
                  className="input"
                >
                  <option value={1}>🎨 Classic Blue (Free)</option>
                  {user?.plan_type === 'premium' ? (
                    <>
                      <option value={2}>🌿 Modern Green</option>
                      <option value={3}>🏢 Professional Gray</option>
                      <option value={4}>💜 Elegant Purple</option>
                      <option value={5}>🔴 Bold Red</option>
                      <option value={6}>🌊 Ocean Teal</option>
                      <option value={7}>🌅 Sunset Orange</option>
                      <option value={8}>👑 Royal Indigo</option>
                      <option value={9}>🌲 Forest Green</option>
                      <option value={10}>⚫ Midnight Black</option>
                    </>
                  ) : (
                    <>
                      <option value={2} disabled>🌿 Modern Green (Premium)</option>
                      <option value={3} disabled>🏢 Professional Gray (Premium)</option>
                      <option value={4} disabled>💜 Elegant Purple (Premium)</option>
                      <option value={5} disabled>🔴 Bold Red (Premium)</option>
                      <option value={6} disabled>🌊 Ocean Teal (Premium)</option>
                      <option value={7} disabled>🌅 Sunset Orange (Premium)</option>
                      <option value={8} disabled>👑 Royal Indigo (Premium)</option>
                      <option value={9} disabled>🌲 Forest Green (Premium)</option>
                      <option value={10} disabled>⚫ Midnight Black (Premium)</option>
                    </>
                  )}
                </select>
                {user?.plan_type !== 'premium' && (
                  <p className="mt-1 text-xs text-amber-600 font-medium">
                    ⭐ Upgrade to premium to unlock 9 additional templates!
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="date" className="label">
                  Invoice Date *
                </label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  required
                  value={formData.date}
                  onChange={handleChange}
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="due_date" className="label">
                  Due Date *
                </label>
                <input
                  id="due_date"
                  name="due_date"
                  type="date"
                  required
                  value={formData.due_date}
                  onChange={handleChange}
                  className="input"
                />
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Invoice Items</h2>
              <button
                type="button"
                onClick={addItem}
                className="btn btn-secondary flex items-center space-x-1"
              >
                <Plus size={16} />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-3 items-start p-4 bg-gray-50 rounded-lg">
                  <div className="col-span-12 md:col-span-5">
                    <label className="label">Description *</label>
                    <input
                      type="text"
                      required
                      value={item.description}
                      onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                      className="input"
                      placeholder="Service or product description"
                    />
                  </div>

                  <div className="col-span-4 md:col-span-2">
                    <label className="label">Quantity *</label>
                    <input
                      type="number"
                      required
                      min="0.01"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      className="input"
                    />
                  </div>

                  <div className="col-span-4 md:col-span-2">
                    <label className="label">Unit</label>
                    <select
                      value={item.unit}
                      onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                      className="input"
                    >
                      <option value="hours">Hours</option>
                      <option value="days">Days</option>
                      <option value="items">Items</option>
                      <option value="pieces">Pieces</option>
                    </select>
                  </div>

                  <div className="col-span-4 md:col-span-2">
                    <label className="label">Rate *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={item.rate}
                      onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                      className="input"
                      placeholder="0.00"
                    />
                  </div>

                  <div className="col-span-12 md:col-span-1 flex items-end">
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="btn btn-secondary w-full md:w-auto p-2 text-red-600 hover:bg-red-50"
                        title="Remove item"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>

                  <div className="col-span-12 text-right">
                    <span className="text-sm text-gray-600">
                      Line Total: <strong className="text-gray-900">
                        ₹{((parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0)).toFixed(2)}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Calculations */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Calculations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tax_rate" className="label">
                  Tax Rate (%)
                </label>
                <input
                  id="tax_rate"
                  name="tax_rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tax_rate}
                  onChange={handleChange}
                  className="input"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="discount" className="label">
                  Discount (₹)
                </label>
                <input
                  id="discount"
                  name="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.discount}
                  onChange={handleChange}
                  className="input"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="space-y-2 max-w-sm ml-auto">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                </div>
                {formData.tax_rate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax ({formData.tax_rate}%):</span>
                    <span className="font-medium">₹{tax.toFixed(2)}</span>
                  </div>
                )}
                {formData.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Discount:</span>
                    <span className="font-medium text-red-600">-₹{parseFloat(formData.discount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span>Total:</span>
                  <span className="text-primary-600">₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="notes" className="label">
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  className="input"
                  placeholder="Any additional notes for the client..."
                />
              </div>

              <div>
                <label htmlFor="terms" className="label">
                  Terms & Conditions
                </label>
                <textarea
                  id="terms"
                  name="terms"
                  rows={3}
                  value={formData.terms}
                  onChange={handleChange}
                  className="input"
                  placeholder="Payment terms, late fees, etc..."
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/invoices')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex items-center space-x-2"
            >
              {loading ? (
                <span>Creating...</span>
              ) : (
                <>
                  <Save size={18} />
                  <span>Create Invoice</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          type="per_invoice"
          invoiceId={createdInvoiceId}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </Layout>
  );
};

export default CreateInvoice;
