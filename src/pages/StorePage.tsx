import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { isRazorpayTestConfigured } from '../services/lmsRepository';

export const StorePage: React.FC = () => {
  const {
    db,
    currentUser,
    cart,
    addToCart,
    updateCartQty,
    clearCart,
    validateCoupon,
    checkoutCart,
    showToast,
  } = useLms();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    discountPercent: number;
  } | null>(null);
  const [lastOrderSummary, setLastOrderSummary] = useState<string | null>(null);

  const products = db.products.filter((p) =>
    categoryFilter === 'ALL' ? true : p.category === categoryFilter
  );

  const subtotal = cart.reduce((sum, item) => {
    const prod = db.products.find((p) => p.id === item.productId);
    return sum + (prod ? prod.price * item.quantity : 0);
  }, 0);

  const discountAmount = appliedDiscount
    ? Number(((subtotal * appliedDiscount.discountPercent) / 100).toFixed(2))
    : 0;
  const total = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  const handleApplyCoupon = () => {
    const res = validateCoupon(couponCode);
    if (res.valid) {
      setAppliedDiscount({
        code: couponCode.trim().toUpperCase(),
        discountPercent: res.discountPercent,
      });
      showToast('success', res.message);
    } else {
      setAppliedDiscount(null);
      showToast('error', res.message);
    }
  };

  const handleCheckout = () => {
    const res = checkoutCart(appliedDiscount?.code);
    if (res.ok && res.order) {
      setLastOrderSummary(
        `Order ${res.order.orderNumber} recorded ($${res.order.totalAmount.toFixed(2)} · ${
          isRazorpayTestConfigured() ? 'Razorpay Test Mode' : 'Simulated Standard Checkout'
        }).`
      );
      setAppliedDiscount(null);
      setCouponCode('');
    } else {
      showToast('error', res.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#252821]">Digital Store & Study Materials</h1>
          <p className="text-sm text-[#77796F] mt-1">
            Sample e-books, study packs, and merchandise items with simulated checkout. No real payment charge or physical shipping occurs in this Standard.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'E-Book', 'Resource Pack', 'Merchandise'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold border ${
                categoryFilter === cat
                  ? 'text-white border-transparent'
                  : 'bg-[#F7F6F2] text-[#252821] border-[#E5E3DC]'
              }`}
              style={categoryFilter === cat ? { backgroundColor: db.settings.primaryColor } : undefined}
            >
              {cat === 'ALL' ? 'All Items' : cat}
            </button>
          ))}
        </div>
      </div>

      {lastOrderSummary && (
        <div className="p-4 rounded-[6px] bg-[#EBF1EE] border border-[#397653]/30 text-xs font-semibold text-[#397653]">
          {lastOrderSummary}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((prod) => (
            <div
              key={prod.id}
              className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#EBF1EE] text-[#315C4B] font-semibold">
                    {prod.category}
                  </span>
                  <span className="text-[11px] text-[#77796F]">Demo Product</span>
                </div>
                <h2 className="text-base font-bold text-[#252821]">{prod.title}</h2>
                <p className="text-xs text-[#77796F] leading-relaxed">{prod.description}</p>
                <p className="text-[11px] text-[#B87945]">{prod.fulfillmentNote}</p>
              </div>

              <div className="pt-3 border-t border-[#E5E3DC] flex items-center justify-between">
                <span className="text-base font-bold text-[#252821]">${prod.price.toFixed(2)}</span>
                <button
                  type="button"
                  onClick={() => addToCart(prod.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart & Checkout Summary */}
        <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4 sticky top-20">
          <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
            <h2 className="text-base font-bold text-[#252821]">Cart & Simulated Checkout</h2>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-[#77796F] hover:text-[#B84A43]"
              >
                Clear
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <p className="text-xs text-[#77796F]">Your cart is currently empty.</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => {
                const prod = db.products.find((p) => p.id === item.productId);
                if (!prod) return null;
                return (
                  <div
                    key={item.productId}
                    className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#252821]">{prod.title}</div>
                      <div className="text-[#77796F]">${(prod.price * item.quantity).toFixed(2)}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                        className="p-1 rounded-[4px] border border-[#E5E3DC] bg-[#FFFFFF]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                        className="p-1 rounded-[4px] border border-[#E5E3DC] bg-[#FFFFFF]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, 0)}
                        className="p-1 text-[#77796F] hover:text-[#B84A43]"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 pt-2 border-t border-[#E5E3DC]">
            <label className="block text-xs font-medium text-[#252821]">
              Coupon Code (ELEVATE15 or COHORT25)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#77796F] absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="ELEVATE15"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] text-xs font-semibold text-[#252821]"
              >
                Apply
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-1 text-xs">
            <div className="flex justify-between text-[#77796F]">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#397653]">
              <span>Discount</span>
              <span>-${discountAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-[#252821] pt-1 border-t border-[#E5E3DC]">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full px-4 py-2.5 rounded-[6px] text-xs font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            {currentUser
              ? isRazorpayTestConfigured()
                ? 'Proceed to Razorpay Test Mode'
                : 'Complete Simulated Checkout'
              : 'Sign In to Checkout'}
          </button>

          <p className="text-[11px] text-[#77796F]">
            {isRazorpayTestConfigured()
              ? 'Razorpay test key detected.'
              : 'Simulated checkout mode active: creates an order record without processing real funds.'}
          </p>
        </div>
      </div>
    </div>
  );
};
