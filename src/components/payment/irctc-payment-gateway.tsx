"use client";

import React, { useState, useEffect } from 'react';

const paymentMethods = [
  { id: 'autopay', label: 'Autopay', icon: 'refresh' },
  { id: 'credit', label: 'Credit Card', icon: 'card' },
  { id: 'debit', label: 'Debit Card', icon: 'card-outline' },
  { id: 'netbanking', label: 'Net Banking', icon: 'bank' },
  { id: 'upi', label: 'UPI', icon: 'upi' },
  { id: 'voucher', label: 'Gift Voucher', icon: 'gift' },
] as const;

const Icons: Record<string, () => React.JSX.Element> = {
  refresh: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  ),
  card: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  ),
  'card-outline': () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  ),
  bank: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
    </svg>
  ),
  upi: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  ),
  gift: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M12 8v13M3 12h18M7.5 8a2.5 2.5 0 010-5C9 3 12 6 12 8M16.5 8a2.5 2.5 0 000-5C15 3 12 6 12 8" />
    </svg>
  ),
  phone: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
    </svg>
  ),
  info: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  ),
  coin: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v12M8 10h8M8 14h8" />
    </svg>
  ),
  check: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  ),
  lock: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  ),
};

export default function IRCTCPaymentGateway() {
  const [activeMethod, setActiveMethod] = useState('autopay');
  const [cardType, setCardType] = useState('credit');
  const [timer, setTimer] = useState(479);
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    nameOnCard: '',
    mobileNumber: '',
    redeemValue: '',
    otp: '',
  });
  const [redeemChecked, setRedeemChecked] = useState(false);
  const [showMobileInput, setShowMobileInput] = useState(false);
  const [availablePoints, setAvailablePoints] = useState<number | null>(null);
  const [appliedPoints, setAppliedPoints] = useState(0);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const totalAmount = 1000;
  const minRedemption = 250;
  const maxRedemption = 250;
  const processingFeePercent = 2;
  const DUMMY_OTP = '1111';

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')} Min`;
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    if (formatted.replace(/\s/g, '').length <= 16) {
      setFormData({ ...formData, cardNumber: formatted });
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    setFormData({ ...formData, expiryDate: value });
  };

  const handleRedeemCheck = (checked: boolean) => {
    setRedeemChecked(checked);
    if (checked) {
      setShowMobileInput(true);
    } else {
      setShowMobileInput(false);
      setAvailablePoints(null);
      setAppliedPoints(0);
      setOtpSent(false);
      setOtpVerified(false);
      setFormData({ ...formData, mobileNumber: '', redeemValue: '', otp: '' });
    }
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9+-]/g, '');
    setFormData({ ...formData, mobileNumber: value });
    if (value.length >= 10) {
      setTimeout(() => {
        setAvailablePoints(306.37);
      }, 300);
    } else {
      setAvailablePoints(null);
      setAppliedPoints(0);
    }
  };

  const handleRedeemValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    const maxAllowed = Math.min(availablePoints || 0, totalAmount);
    const clampedValue = Math.min(value, maxAllowed);
    setFormData({ ...formData, redeemValue: e.target.value });

    if (value >= minRedemption) {
      const processingFee = (clampedValue * processingFeePercent) / 100;
      setAppliedPoints(clampedValue - processingFee);
    } else {
      setAppliedPoints(0);
    }
  };

  const applyMaxPoints = () => {
    if (availablePoints) {
      setFormData({ ...formData, redeemValue: availablePoints.toString() });
      const processingFee = (availablePoints * processingFeePercent) / 100;
      setAppliedPoints(availablePoints - processingFee);
    }
  };

  const handleSendOtp = () => {
    setOtpSent(true);
    setOtpError('');
    setFormData({ ...formData, otp: '' });
  };

  const handleVerifyOtp = () => {
    if (formData.otp === DUMMY_OTP) {
      setOtpVerified(true);
      setOtpError('');
    } else {
      setOtpError('Invalid OTP. Please try again.');
      setOtpVerified(false);
    }
  };

  const handlePayment = () => {
    setPaymentSuccess(true);
  };

  const resetForm = () => {
    setFormData({
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      nameOnCard: '',
      mobileNumber: '',
      redeemValue: '',
      otp: '',
    });
    setRedeemChecked(false);
    setShowMobileInput(false);
    setAvailablePoints(null);
    setAppliedPoints(0);
    setOtpSent(false);
    setOtpVerified(false);
    setOtpError('');
    setPaymentSuccess(false);
  };

  const payableAmount = totalAmount - appliedPoints;
  const isFormFilled = formData.cardNumber && formData.expiryDate && formData.cvv && formData.nameOnCard;

  const shadows = {
    container: '0 25px 60px -15px rgba(0, 0, 0, 0.08)',
    card: '0 1px 3px rgba(0, 0, 0, 0.03)',
    rightPanel: '0 10px 40px -10px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.03)',
  };

  const getPanelTitle = () => {
    switch (activeMethod) {
      case 'autopay': return 'Autopay';
      case 'credit': return 'Credit Card';
      case 'debit': return 'Debit Card';
      case 'netbanking': return 'Net Banking';
      case 'upi': return 'UPI Payment';
      case 'voucher': return 'Gift Voucher';
      default: return 'Payment';
    }
  };

  const renderCardForm = () => (
    <div style={{ flex: 1, minWidth: '240px' }}>
      {activeMethod === 'autopay' && (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
          {(['credit', 'debit', 'upi'] as const).map((type) => (
            <label key={type} style={{
              display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px',
              color: cardType === type ? '#1E3A8A' : '#6B7280',
              fontWeight: cardType === type ? 600 : 400, cursor: 'pointer',
            }}>
              <input type="radio" name="cardType" checked={cardType === type}
                onChange={() => setCardType(type)}
                style={{ accentColor: '#1E3A8A', width: '13px', height: '13px' }} />
              {type === 'credit' ? 'Credit Card' : type === 'debit' ? 'Debit Card' : 'UPI'}
            </label>
          ))}
        </div>
      )}

      <div style={{ color: '#22C55E', fontSize: '12px', fontWeight: 500, fontStyle: 'italic', marginBottom: '14px' }}>
        Fast Refund For Failed Transactions
      </div>

      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
          Card Number
        </label>
        <input type="text" placeholder="1234 5678 9012 3456" value={formData.cardNumber}
          onChange={handleCardNumberChange}
          style={{ width: '100%', padding: '10px 12px', border: '1px solid #E5E7EB', borderRadius: '6px',
            fontSize: '13px', color: '#111827', background: '#FFFFFF', outline: 'none' }} />
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
            Expiration Date
          </label>
          <input type="text" placeholder="MM/YY" value={formData.expiryDate}
            onChange={handleExpiryChange} maxLength={5}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #E5E7EB', borderRadius: '6px',
              fontSize: '13px', color: '#111827', background: '#FFFFFF', outline: 'none' }} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
            CVV
          </label>
          <input type="password" placeholder="•••" maxLength={4} value={formData.cvv}
            onChange={(e) => setFormData({ ...formData, cvv: e.target.value.replace(/\D/g, '') })}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #E5E7EB', borderRadius: '6px',
              fontSize: '13px', color: '#111827', background: '#FFFFFF', outline: 'none' }} />
        </div>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
          Name On Card
        </label>
        <input type="text" placeholder="Enter Name" value={formData.nameOnCard}
          onChange={(e) => setFormData({ ...formData, nameOnCard: e.target.value.toUpperCase() })}
          style={{ width: '100%', padding: '10px 12px', border: '1px solid #E5E7EB', borderRadius: '6px',
            fontSize: '13px', color: '#111827', textTransform: 'uppercase', background: '#FFFFFF', outline: 'none' }} />
      </div>

      <button onClick={handlePayment} className="pay-btn"
        style={{ width: '100%', padding: '12px', background: '#1E3A8A', color: '#FFFFFF',
          border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', marginBottom: '12px' }}>
        Pay ₹{payableAmount.toFixed(0)}
      </button>

      {activeMethod === 'autopay' && isFormFilled && (
        <div style={{ marginBottom: '8px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={redeemChecked}
              onChange={(e) => handleRedeemCheck(e.target.checked)}
              style={{ width: '15px', height: '15px', accentColor: '#1E3A8A' }} />
            <span style={{ fontSize: '12px', fontWeight: 500, color: '#374151' }}>Redeem Your Points</span>
          </label>
          <div style={{ fontSize: '10px', color: '#22C55E', marginTop: '5px', marginLeft: '23px', lineHeight: 1.5 }}>
            *Minimum points redemption is: <span style={{ fontWeight: 600 }}>₹{minRedemption}</span><br />
            *Maximum points redemption is: <span style={{ fontWeight: 600 }}>₹{maxRedemption}</span>
          </div>
        </div>
      )}

      {(activeMethod === 'credit' || activeMethod === 'debit') && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px',
          padding: '10px', background: '#F0FDF4', borderRadius: '6px' }}>
          <Icons.lock />
          <span style={{ fontSize: '11px', color: '#166534' }}>
            Your card details are secured with 256-bit encryption
          </span>
        </div>
      )}

      <div style={{ fontSize: '9px', color: '#9CA3AF', lineHeight: 1.5, marginTop: '10px' }}>
        In case of the transaction fails, Mandate will be released within 30 minutes of transaction else you may reach us on support@autope.in
      </div>
    </div>
  );

  const renderNetBanking = () => (
    <div style={{ flex: 1 }}>
      <div style={{ color: '#22C55E', fontSize: '12px', fontWeight: 500, fontStyle: 'italic', marginBottom: '14px' }}>
        Fast Refund For Failed Transactions
      </div>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
        Select Your Bank
      </label>
      {['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank'].map((bank) => (
        <div key={bank} style={{ padding: '12px', border: '1px solid #E5E7EB', borderRadius: '6px',
          marginBottom: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1E3A8A'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}>
          <div style={{ width: '32px', height: '32px', background: '#F3F4F6', borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icons.bank /></div>
          <span style={{ fontSize: '13px', color: '#374151' }}>{bank}</span>
        </div>
      ))}
      <button className="pay-btn" style={{ width: '100%', padding: '12px', background: '#1E3A8A',
        color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 600,
        cursor: 'pointer', marginTop: '8px' }}>Continue to Pay ₹{totalAmount}</button>
    </div>
  );

  const renderUPI = () => (
    <div style={{ flex: 1 }}>
      <div style={{ color: '#22C55E', fontSize: '12px', fontWeight: 500, fontStyle: 'italic', marginBottom: '14px' }}>
        Fast Refund For Failed Transactions
      </div>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
        Enter UPI ID
      </label>
      <input type="text" placeholder="username@upi" style={{ width: '100%', padding: '10px 12px',
        border: '1px solid #E5E7EB', borderRadius: '6px', fontSize: '13px', color: '#111827',
        background: '#FFFFFF', marginBottom: '16px', outline: 'none' }} />
      <button className="pay-btn" style={{ width: '100%', padding: '12px', background: '#1E3A8A',
        color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
        Verify & Pay ₹{totalAmount}
      </button>
      <div style={{ textAlign: 'center', margin: '16px 0', color: '#9CA3AF', fontSize: '12px' }}>— OR —</div>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        {['GPay', 'PhonePe', 'Paytm'].map((app) => (
          <div key={app} style={{ padding: '12px 20px', border: '1px solid #E5E7EB', borderRadius: '8px',
            cursor: 'pointer', fontSize: '12px', fontWeight: 500, color: '#374151' }}>{app}</div>
        ))}
      </div>
    </div>
  );

  const renderGiftVoucher = () => (
    <div style={{ flex: 1 }}>
      <div style={{ color: '#22C55E', fontSize: '12px', fontWeight: 500, fontStyle: 'italic', marginBottom: '14px' }}>
        Apply Gift Voucher
      </div>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
        Voucher Code
      </label>
      <input type="text" placeholder="Enter voucher code" style={{ width: '100%', padding: '10px 12px',
        border: '1px solid #E5E7EB', borderRadius: '6px', fontSize: '13px', color: '#111827',
        background: '#FFFFFF', marginBottom: '12px', outline: 'none', textTransform: 'uppercase' }} />
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
        Voucher PIN
      </label>
      <input type="password" placeholder="Enter PIN" style={{ width: '100%', padding: '10px 12px',
        border: '1px solid #E5E7EB', borderRadius: '6px', fontSize: '13px', color: '#111827',
        background: '#FFFFFF', marginBottom: '16px', outline: 'none' }} />
      <button className="pay-btn" style={{ width: '100%', padding: '12px', background: '#1E3A8A',
        color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
        Apply Voucher
      </button>
    </div>
  );

  const renderPaymentContent = () => {
    switch (activeMethod) {
      case 'autopay': case 'credit': case 'debit': return renderCardForm();
      case 'netbanking': return renderNetBanking();
      case 'upi': return renderUPI();
      case 'voucher': return renderGiftVoucher();
      default: return renderCardForm();
    }
  };

  if (paymentSuccess) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #DFE4EC 0%, #C9D1DE 50%, #D5DBE6 100%)',
        padding: '48px 24px', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '48px', textAlign: 'center',
          boxShadow: shadows.container, maxWidth: '400px' }}>
          <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Icons.check />
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '24px', color: '#111827' }}>Payment Successful!</h2>
          <p style={{ margin: '0 0 8px', fontSize: '14px', color: '#6B7280' }}>Amount Paid</p>
          <p style={{ margin: '0 0 24px', fontSize: '32px', fontWeight: 700, color: '#22C55E' }}>₹{payableAmount.toFixed(2)}</p>
          <p style={{ margin: '0 0 24px', fontSize: '13px', color: '#6B7280' }}>
            Transaction ID: TXN{Date.now().toString().slice(-8)}
          </p>
          <button onClick={resetForm} style={{ padding: '12px 32px', background: '#1E3A8A', color: '#FFFFFF',
            border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
            Make Another Payment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #DFE4EC 0%, #C9D1DE 50%, #D5DBE6 100%)',
      padding: '48px 24px', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        input::placeholder { color: #9CA3AF; }
        input:focus { outline: none; border-color: #1E3A8A !important; box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.08) !important; }
        .method-item { transition: all 0.2s ease; }
        .method-item:hover { background: #F8FAFC; }
        .pay-btn { transition: all 0.15s ease; }
        .pay-btn:hover { background: #152C6B !important; }
        .pay-btn:active { transform: scale(0.98); }
        .otp-btn { transition: all 0.15s ease; }
        .otp-btn:hover { background: #152C6B !important; }
      `}</style>

      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', background: '#FFFFFF',
        borderRadius: '24px', overflow: 'hidden', boxShadow: shadows.container }}>

        {/* Left Sidebar */}
        <div style={{ width: '130px', background: '#FFFFFF', borderRight: '1px solid #F1F3F5',
          paddingTop: '16px', paddingBottom: '16px', flexShrink: 0 }}>
          {paymentMethods.map((method) => {
            const Icon = Icons[method.icon];
            const isActive = activeMethod === method.id;
            return (
              <div key={method.id} className="method-item"
                onClick={() => { setActiveMethod(method.id); resetForm(); }}
                style={{ padding: '14px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: '6px', cursor: 'pointer', color: isActive ? '#22C55E' : '#6B7280',
                  borderLeft: isActive ? '3px solid #22C55E' : '3px solid transparent',
                  background: isActive ? 'linear-gradient(90deg, rgba(34, 197, 94, 0.06) 0%, transparent 100%)' : 'transparent' }}>
                <Icon />
                <span style={{ fontSize: '11px', fontWeight: 500, textAlign: 'center', lineHeight: 1.3 }}>{method.label}</span>
              </div>
            );
          })}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: '20px', background: '#F6F8FA', display: 'flex', gap: '20px' }}>

          {/* Center Section */}
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <span style={{ color: '#374151', fontWeight: 500, fontSize: '13px' }}>Session Valid For</span>
              <span style={{ color: '#22C55E', fontWeight: 600, fontSize: '13px' }}>{formatTime(timer)}</span>
            </div>

            <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '18px', marginBottom: '16px',
              border: '2px solid #1E3A8A', boxShadow: shadows.card }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '42px', height: '42px', background: '#F0F4FF', borderRadius: '10px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="#1E3A8A" strokeWidth="2"/>
                      <path d="M12 6v6l4 2" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '17px', color: '#1E3A8A' }}>
                    IRCTC <span style={{ color: '#22C55E', fontStyle: 'italic' }}>iPay</span>
                  </span>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: '#6B7280' }}>Payment Request from</div>
                  <div style={{ fontSize: '12px', color: '#374151', fontWeight: 500 }}>IRCTC</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827', marginTop: '2px' }}>₹ 1,000.00</div>
                </div>
              </div>
            </div>

            <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '20px', boxShadow: shadows.card }}>
              <h3 style={{ margin: '0 0 18px 0', fontSize: '14px', fontWeight: 600, color: '#111827', textAlign: 'center' }}>
                Payment Details
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280', fontSize: '13px' }}>Order ID</span>
                  <span style={{ color: '#111827', fontSize: '13px', fontWeight: 500 }}>00000012345</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280', fontSize: '13px' }}>Payment Status</span>
                  <span style={{ color: '#111827', fontSize: '13px', fontWeight: 500 }}>To be paid</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280', fontSize: '13px' }}>Payment Status</span>
                  <span style={{ color: '#111827', fontSize: '13px', fontWeight: 500 }}>To be paid</span>
                </div>
                <div style={{ borderTop: '2px dashed #E5E7EB', margin: '4px 0', paddingTop: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#374151', fontSize: '14px', fontWeight: 500 }}>Total Payment</span>
                    <span style={{ color: '#111827', fontSize: '20px', fontWeight: 700 }}>₹ 1,000.00</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel */}
          <div style={{ width: (showMobileInput && activeMethod === 'autopay') ? '480px' : '300px',
            background: '#FFFFFF', borderRadius: '16px', padding: '20px', boxShadow: shadows.rightPanel,
            transition: 'width 0.3s ease', alignSelf: 'flex-start' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: 600, color: '#374151',
              textAlign: 'center', paddingBottom: '14px', borderBottom: '1px solid #F3F4F6' }}>{getPanelTitle()}</h3>

            <div style={{ display: 'flex', gap: '20px' }}>
              {renderPaymentContent()}

              {showMobileInput && activeMethod === 'autopay' && (
                <div style={{ width: '180px', paddingLeft: '18px', borderLeft: '1px solid #F3F4F6' }}>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: 500, color: '#374151',
                    marginBottom: '6px', lineHeight: 1.4 }}>Enter your registered mobile no. with bank</label>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 10px',
                    border: '1px solid #E5E7EB', borderRadius: '6px', marginBottom: '14px', background: '#FFFFFF' }}>
                    <Icons.phone />
                    <input type="text" placeholder="Enter Mobile Number" value={formData.mobileNumber}
                      onChange={handleMobileChange}
                      style={{ flex: 1, border: 'none', outline: 'none', fontSize: '11px', color: '#111827', background: 'transparent' }} />
                  </div>

                  {availablePoints && (
                    <>
                      <div style={{ fontSize: '11px', color: '#374151', marginBottom: '6px' }}>
                        Available to redeem: <span style={{ color: '#22C55E', fontWeight: 600 }}>₹{availablePoints.toFixed(2)}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 9px',
                        background: '#FAFAFA', border: '1px solid #E5E7EB', borderRadius: '6px', marginBottom: '6px' }}>
                        <Icons.coin />
                        <input type="text" placeholder="Enter Value" value={formData.redeemValue}
                          onChange={handleRedeemValueChange}
                          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent',
                            fontSize: '11px', color: '#111827', minWidth: 0 }} />
                        <button onClick={applyMaxPoints}
                          style={{ background: 'none', border: 'none', color: '#1E3A8A', fontWeight: 600,
                            fontSize: '11px', cursor: 'pointer', padding: '2px 4px', whiteSpace: 'nowrap' }}>
                          ₹{availablePoints.toFixed(2)}
                        </button>
                      </div>

                      <div style={{ fontSize: '9px', color: '#6B7280', marginBottom: '3px',
                        display: 'flex', alignItems: 'center', gap: '3px', flexWrap: 'wrap' }}>
                        Processing fee ({processingFeePercent}%): <span style={{ color: '#22C55E' }}>₹20</span> deducted from points
                        <Icons.info />
                      </div>

                      {appliedPoints > 0 && (
                        <>
                          <div style={{ fontSize: '10px', color: '#374151', marginBottom: '12px', marginTop: '5px' }}>
                            Net points applied against booking: <span style={{ color: '#22C55E', fontWeight: 600 }}>₹{appliedPoints.toFixed(2)}</span>
                          </div>

                          {!otpSent ? (
                            <button onClick={handleSendOtp} className="otp-btn"
                              style={{ width: '100%', padding: '10px', background: '#1E3A8A', color: '#FFFFFF',
                                border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                              Send OTP
                            </button>
                          ) : (
                            <div>
                              <label style={{ display: 'block', fontSize: '10px', fontWeight: 500, color: '#374151', marginBottom: '5px' }}>
                                Enter OTP (use 1111)
                              </label>
                              <input type="text" placeholder="Enter 4-digit OTP" maxLength={4} value={formData.otp}
                                onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '') })}
                                style={{ width: '100%', padding: '10px', border: otpError ? '1px solid #EF4444' : '1px solid #E5E7EB',
                                  borderRadius: '6px', fontSize: '14px', color: '#111827', textAlign: 'center',
                                  letterSpacing: '8px', fontWeight: 600, marginBottom: '6px', outline: 'none' }} />

                              {otpError && <div style={{ fontSize: '10px', color: '#EF4444', marginBottom: '6px' }}>{otpError}</div>}

                              {otpVerified ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px',
                                  background: '#F0FDF4', borderRadius: '6px', marginBottom: '8px' }}>
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5">
                                    <path d="M20 6L9 17l-5-5" />
                                  </svg>
                                  <span style={{ fontSize: '11px', color: '#166534', fontWeight: 500 }}>OTP Verified Successfully!</span>
                                </div>
                              ) : (
                                <button onClick={handleVerifyOtp} className="otp-btn"
                                  style={{ width: '100%', padding: '10px', background: '#1E3A8A', color: '#FFFFFF',
                                    border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600,
                                    cursor: 'pointer', marginBottom: '8px' }}>Verify OTP</button>
                              )}

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '10px', color: '#6B7280' }}>Didn&apos;t receive?</span>
                                <button onClick={handleSendOtp}
                                  style={{ background: 'none', border: 'none', color: '#1E3A8A', fontSize: '10px',
                                    fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>Resend OTP</button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
