import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseApi } from '../api/courseApi';
import { paymentApi } from '../api/paymentApi';
import { couponApi } from '../api/couponApi';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { ICourse } from '../types';

const Checkout: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<ICourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courseId) return;
    courseApi
      .getCourse(courseId)
      .then((res) => setCourse(res.data.data))
      .catch(() => navigate('/courses'))
      .finally(() => setLoading(false));
  }, [courseId]);

  const handleApplyCoupon = async () => {
    if (!couponCode || !course) return;
    setCouponError('');

    try {
      const res = await couponApi.validateCoupon({
        code: couponCode,
        courseId: course._id,
        originalPrice: course.price,
      });
      setDiscount(res.data.data.discount);
      setCouponApplied(true);
    } catch (err: any) {
      setCouponError(err.response?.data?.message || 'Invalid coupon');
      setCouponApplied(false);
      setDiscount(0);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setCouponApplied(false);
    setDiscount(0);
    setCouponError('');
  };

  const handlePayment = async () => {
    if (!course) return;
    setProcessing(true);
    setError('');

    try {
      const res = await paymentApi.checkout({
        courseId: course._id,
        couponCode: couponApplied ? couponCode : undefined,
      });

      // If free after coupon
      if (res.data.data.free) {
        navigate('/dashboard');
        return;
      }

      const { orderId, amount, currency, keyId } = res.data.data;

      // Open Razorpay checkout
      const options: RazorpayOptions = {
        key: keyId,
        amount: Math.round(amount * 100),
        currency,
        name: 'LearnHub',
        description: course.title,
        order_id: orderId,
        handler: async (response: RazorpayResponse) => {
          try {
            await paymentApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            navigate('/dashboard');
          } catch {
            setError('Payment verification failed. Please contact support.');
            setProcessing(false);
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: '#6366f1',
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Checkout failed');
      setProcessing(false);
    }
  };

  if (loading) return <Loader fullPage />;
  if (!course) return null;

  const finalAmount = Math.max(0, course.price - discount);

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="animate-fade-in" style={{ marginBottom: 'var(--space-xl)' }}>
          <span className="text-gradient">Checkout</span>
        </h1>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <div className="checkout-grid animate-fade-in">
          {/* Left — Coupon & Details */}
          <div>
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-xl)',
                marginBottom: 'var(--space-lg)',
              }}
            >
              <h3 style={{ marginBottom: 'var(--space-md)' }}>Have a Coupon?</h3>
              {couponApplied ? (
                <div className="alert alert-success">
                  ✓ Coupon <strong>{couponCode.toUpperCase()}</strong> applied!
                  You save ₹{discount.toLocaleString()}.
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={handleRemoveCoupon}
                    style={{ marginLeft: 'auto' }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div className="coupon-form">
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      id="coupon-input"
                    />
                    <button
                      className="btn btn-secondary"
                      onClick={handleApplyCoupon}
                      disabled={!couponCode}
                      id="apply-coupon-btn"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="form-error" style={{ marginTop: '8px' }}>
                      {couponError}
                    </p>
                  )}
                </>
              )}
            </div>

            <div
              style={{
                background: 'var(--bg-glass)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
              }}
            >
              <h4 style={{ marginBottom: '12px' }}>Payment Info</h4>
              <p style={{ fontSize: '0.9rem' }}>
                Secure payment powered by <strong style={{ color: 'var(--info)' }}>Razorpay</strong>.
                Your payment information is encrypted and secure.
              </p>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <span className="badge badge-info">💳 Cards</span>
                <span className="badge badge-info">🏦 UPI</span>
                <span className="badge badge-info">🏧 Netbanking</span>
                <span className="badge badge-info">📱 Wallets</span>
              </div>
            </div>
          </div>

          {/* Right — Summary */}
          <div className="checkout-summary">
            <h3 style={{ marginBottom: 'var(--space-lg)' }}>Order Summary</h3>

            <div className="checkout-course">
              <div className="checkout-course-thumb" />
              <div>
                <h4 style={{ fontSize: '1rem', marginBottom: '4px' }}>{course.title}</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  by{' '}
                  {typeof course.instructor === 'object'
                    ? course.instructor.name
                    : 'Instructor'}
                </p>
              </div>
            </div>

            <div className="checkout-row">
              <span>Original Price</span>
              <span>₹{course.price.toLocaleString()}</span>
            </div>

            {discount > 0 && (
              <div className="checkout-row" style={{ color: 'var(--success)' }}>
                <span>Discount</span>
                <span>-₹{discount.toLocaleString()}</span>
              </div>
            )}

            <div className="checkout-row total">
              <span>Total</span>
              <span className="text-gradient">₹{finalAmount.toLocaleString()}</span>
            </div>

            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 'var(--space-lg)' }}
              onClick={handlePayment}
              disabled={processing}
              id="pay-now-btn"
            >
              {processing
                ? 'Processing...'
                : finalAmount === 0
                  ? 'Enroll for Free'
                  : `Pay ₹${finalAmount.toLocaleString()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
