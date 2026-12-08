import React, { useEffect, useState } from 'react';
import {
  ReceiptIndianRupee,
  CreditCard,
  Smartphone,
  Landmark,
  CheckCircle2,
  Download,
  Printer,
  ShieldCheck,
  TrendingUp,
  X,
  Lock
} from 'lucide-react';
import { apiRequest, formatDate, formatDateTime, formatINR } from '../utils/api';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';

function OfficialSocietyStamp() {
  return (
    <svg viewBox="0 0 140 140" className="w-28 h-28 text-emerald-700 select-none">
      <circle
        cx="70"
        cy="70"
        r="62"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeDasharray="6 3"
      />
      <circle cx="70" cy="70" r="52" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text
        x="70"
        y="46"
        textAnchor="middle"
        className="fill-emerald-800 text-[9px] font-extrabold tracking-widest uppercase"
      >
        SMART SOCIETY
      </text>
      <text
        x="70"
        y="58"
        textAnchor="middle"
        className="fill-emerald-800 text-[9px] font-extrabold tracking-widest uppercase"
      >
        RESIDENCY
      </text>
      <rect x="26" y="64" width="88" height="20" rx="4" fill="#059669" />
      <text
        x="70"
        y="77"
        textAnchor="middle"
        className="fill-white text-[10px] font-extrabold tracking-wider"
      >
        PAID & VERIFIED
      </text>
      <text
        x="70"
        y="100"
        textAnchor="middle"
        className="fill-emerald-800 text-[8px] font-bold"
      >
        REG: MH/HSG/SSR/2019
      </text>
    </svg>
  );
}

export default function BillingPage() {
  const [bills, setBills] = useState([]);
  const [financeLedger, setFinanceLedger] = useState({ monthlyTrend: [], expenseBreakdown: [] });
  const [societyMeta, setSocietyMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Payment Gateway Simulation Modal State
  const [payModalBill, setPayModalBill] = useState(null);
  const [paymentTab, setPaymentTab] = useState('UPI');
  const [paymentStage, setPaymentStage] = useState('select'); // 'select' | 'processing' | 'success'
  const [upiId, setUpiId] = useState('aarav.sharma@okicici');

  // Official Receipt Modal State
  const [receiptBill, setReceiptBill] = useState(null);

  useEffect(() => {
    apiRequest('/bills')
      .then((res) => {
        setBills(res.bills || []);
        setFinanceLedger(res.financeLedger || { monthlyTrend: [], expenseBreakdown: [] });
        setSocietyMeta(res.societyMeta || {});
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const openPaymentModal = (bill) => {
    setPayModalBill(bill);
    setPaymentStage('select');
    setPaymentTab('UPI');
  };

  const handleSimulatedPay = async () => {
    if (!payModalBill) return;
    setPaymentStage('processing');
    const methodLabel =
      paymentTab === 'UPI'
        ? `UPI (${upiId || 'Instant UPI'})`
        : paymentTab === 'Card'
        ? 'Debit / Credit Card (•••• 4242)'
        : 'NetBanking (HDFC Corporate)';

    await new Promise((r) => setTimeout(r, 1200));
    try {
      const res = await apiRequest(`/bills/${payModalBill.id}/pay`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod: methodLabel })
      });
      setBills((prev) => prev.map((b) => (b.id === payModalBill.id ? res.bill : b)));
      setPayModalBill(res.bill);
      setPaymentStage('success');
      // Refresh ledger totals
      const refreshed = await apiRequest('/bills');
      setFinanceLedger(refreshed.financeLedger || financeLedger);
    } catch (err) {
      setError(err.message);
      setPayModalBill(null);
    }
  };

  const downloadHtmlReceipt = (bill) => {
    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Receipt ${bill.receiptNumber} - Smart Society Residency</title>
<style>
  body { font-family: Arial, sans-serif; background: #f8fafc; padding: 32px; color: #0f172a; }
  .card { max-width: 720px; margin: 0 auto; background: #fff; border: 2px solid #1e293b; border-radius: 12px; padding: 32px; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; }
  .stamp { border: 3px dashed #059669; color: #059669; padding: 10px 16px; border-radius: 8px; font-weight: bold; text-align: center; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
  .total { font-size: 18px; font-weight: bold; background: #f1f5f9; }
</style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <h1 style="margin:0;color:#0f172a;">Smart Society Residency</h1>
        <p style="margin:4px 0 0;color:#64748b;font-size:13px;">Smart Society Governance, Simplified for Every Resident.</p>
        <p style="margin:2px 0 0;color:#64748b;font-size:12px;">Reg No: ${societyMeta.registrationNo || 'MH/HSG/SSR/2019/4821'}</p>
      </div>
      <div class="stamp">SMART SOCIETY RESIDENCY<br/>PAID & VERIFIED</div>
    </div>
    <h2 style="margin-top:20px;">Official Maintenance Payment Receipt</h2>
    <p><strong>Receipt No:</strong> ${bill.receiptNumber} | <strong>Transaction ID:</strong> ${bill.transactionId}</p>
    <p><strong>Resident:</strong> ${bill.residentName} (Flat ${bill.flatNumber}) | <strong>Billing Month:</strong> ${bill.month}</p>
    <p><strong>Paid On:</strong> ${formatDateTime(bill.paidAt)} | <strong>Method:</strong> ${bill.paymentMethod}</p>
    <table>
      <tr><th>Description</th><th>Amount (INR)</th></tr>
      <tr><td>Base Society Maintenance</td><td>₹${bill.baseAmount}</td></tr>
      <tr><td>Water & Elevator Charges</td><td>₹${bill.waterAndLift}</td></tr>
      <tr><td>Sinking Fund Contribution</td><td>₹${bill.sinkingFund}</td></tr>
      <tr><td>Covered Parking Fee</td><td>₹${bill.parkingFee}</td></tr>
      <tr><td>Late Payment Fee</td><td>₹${bill.lateFee}</td></tr>
      <tr class="total"><td>Total Amount Paid</td><td>₹${bill.totalAmount}</td></tr>
    </table>
    <p style="margin-top:24px;font-size:12px;color:#64748b;">Computer-generated official receipt bearing the digital seal of Smart Society Residency.</p>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bill.receiptNumber || bill.id}_SmartSocietyResidency.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxTrend = Math.max(
    1,
    ...financeLedger.monthlyTrend.flatMap((m) => [m.income, m.expense])
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="no-print relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-lg">
        <div className="absolute inset-0">
          <SmartImage
            src={SOCIETY_IMAGES.financeLedger}
            alt="Smart Society Residency Finance"
            fallbackType="finance"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-emerald-950/80" />
        </div>
        <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Auditable Maintenance Billing & Receipts
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Finance & Maintenance Billing Module
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Pay monthly maintenance bills securely, download Smart Society Residency stamped
              receipts, and inspect society-wide income vs. expense transparency.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          {error}
        </div>
      )}

      {/* Monthly Maintenance Bills */}
      <section className="no-print space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ReceiptIndianRupee className="h-5 w-5 text-emerald-600" />
            <span>Monthly Maintenance Bills</span>
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Showing {bills.length} bill record(s)
          </span>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
            Loading maintenance bills...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bills.map((bill) => {
              const isPaid = bill.status === 'Paid';
              return (
                <div
                  key={bill.id}
                  className={`bg-white rounded-2xl border shadow-sm p-6 flex flex-col justify-between space-y-5 ${
                    isPaid ? 'border-slate-200' : 'border-amber-300 ring-1 ring-amber-200'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Flat {bill.flatNumber} • {bill.residentName}
                        </p>
                        <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                          {bill.month}
                        </h3>
                        <p className="text-xs text-slate-500">{bill.billingPeriod}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          isPaid
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {bill.status}
                      </span>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Base Maintenance</span>
                        <span className="font-semibold text-slate-900">
                          {formatINR(bill.baseAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Water & Lift Charges</span>
                        <span className="font-semibold text-slate-900">
                          {formatINR(bill.waterAndLift)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Sinking Fund</span>
                        <span className="font-semibold text-slate-900">
                          {formatINR(bill.sinkingFund)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Parking Fee</span>
                        <span className="font-semibold text-slate-900">
                          {formatINR(bill.parkingFee)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Late Fee</span>
                        <span
                          className={`font-semibold ${
                            bill.lateFee > 0 ? 'text-amber-700' : 'text-slate-900'
                          }`}
                        >
                          {formatINR(bill.lateFee)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold text-slate-900">
                        <span>Total Payable</span>
                        <span>{formatINR(bill.totalAmount)}</span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 flex items-center justify-between">
                      <span>Due Date: {formatDate(bill.dueDate)}</span>
                      {isPaid && <span className="text-emerald-700 font-semibold">{bill.receiptNumber}</span>}
                    </div>
                  </div>

                  {isPaid ? (
                    <button
                      type="button"
                      onClick={() => setReceiptBill(bill)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
                    >
                      <Download className="h-4 w-4 text-emerald-400" />
                      <span>View & Download Receipt</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPaymentModal(bill)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-sm transition"
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Pay Now ({formatINR(bill.totalAmount)})</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Financial Transparency Dashboard */}
      <section className="no-print bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Society Financial Transparency
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2 mt-0.5">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              <span>Income vs. Expense Summary (Smart Society Residency)</span>
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-3 w-3 rounded bg-emerald-600" />
              Maintenance Collected
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-3 w-3 rounded bg-slate-800" />
              Society Expenses
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Monthly Income vs Expense Chart */}
          <div className="lg:col-span-6 bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">
              6-Month Cashflow Trend (Jul – Dec 2026)
            </h3>
            <div className="grid grid-cols-6 gap-3 items-end h-56 pt-4">
              {financeLedger.monthlyTrend.map((item) => {
                const incH = Math.round((item.income / maxTrend) * 100);
                const expH = Math.round((item.expense / maxTrend) * 100);
                return (
                  <div key={item.month} className="flex flex-col items-center h-full justify-end gap-2">
                    <div className="flex items-end gap-1.5 h-40 w-full justify-center">
                      <div
                        title={`Income: ${formatINR(item.income)}`}
                        className="w-4 sm:w-5 bg-emerald-600 rounded-t-md transition-all"
                        style={{ height: `${incH}%` }}
                      />
                      <div
                        title={`Expense: ${formatINR(item.expense)}`}
                        className="w-4 sm:w-5 bg-slate-800 rounded-t-md transition-all"
                        style={{ height: `${expH}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 text-center">
                      {item.month.replace(' 2026', '')}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">
              All surplus funds are transferred quarterly to the Smart Society Residency Sinking
              Fund FD account.
            </p>
          </div>

          {/* Where Funds Are Spent Table */}
          <div className="lg:col-span-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-800">
              Where Monthly Maintenance Funds Are Spent (Dec 2026)
            </h3>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Expense Head</th>
                    <th className="py-3 px-4 font-semibold">Vendor</th>
                    <th className="py-3 px-4 font-semibold text-right">Amount</th>
                    <th className="py-3 px-4 font-semibold text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {financeLedger.expenseBreakdown.map((row) => (
                    <tr key={row.category} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-slate-900">{row.category}</td>
                      <td className="py-3 px-4 text-slate-500 text-xs">{row.vendor}</td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        {formatINR(row.amount)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs">
                          {row.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Dummy Payment Gateway Modal (Razorpay / Stripe Simulation) */}
      {payModalBill && (
        <div className="no-print fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider">
                  Smart Society Pay • Secure Checkout
                </p>
                <h3 className="text-base font-bold">
                  Smart Society Residency ({payModalBill.month})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPayModalBill(null)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {paymentStage === 'select' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500">Flat {payModalBill.flatNumber}</p>
                      <p className="text-sm font-bold text-slate-900">{payModalBill.residentName}</p>
                    </div>
                    <p className="text-2xl font-extrabold text-emerald-700">
                      {formatINR(payModalBill.totalAmount)}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'UPI', label: 'UPI / QR', icon: Smartphone },
                      { id: 'Card', label: 'Card', icon: CreditCard },
                      { id: 'NetBanking', label: 'NetBanking', icon: Landmark }
                    ].map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentTab(m.id)}
                          className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 text-xs font-bold transition ${
                            paymentTab === m.id
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentTab === 'UPI' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Enter UPI ID (GPay / PhonePe / Paytm)
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  )}

                  {paymentTab === 'Card' && (
                    <div className="space-y-2.5 text-xs">
                      <input
                        type="text"
                        defaultValue="4242 •••• •••• 4242"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          defaultValue="12/29"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                        <input
                          type="password"
                          defaultValue="123"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {paymentTab === 'NetBanking' && (
                    <select className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={handleSimulatedPay}
                    className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition"
                  >
                    <Lock className="h-4 w-4" />
                    <span>Pay Now {formatINR(payModalBill.totalAmount)}</span>
                  </button>
                </div>
              )}

              {paymentStage === 'processing' && (
                <div className="py-12 text-center space-y-4">
                  <div className="h-12 w-12 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin mx-auto" />
                  <div>
                    <p className="text-base font-bold text-slate-900">
                      Processing Secure Payment...
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Verifying transaction with Smart Society Residency Gateway
                    </p>
                  </div>
                </div>
              )}

              {paymentStage === 'success' && (
                <div className="py-4 text-center space-y-4">
                  <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-extrabold text-slate-900">Payment Successful!</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Receipt {payModalBill.receiptNumber} generated for Flat{' '}
                      {payModalBill.flatNumber}.
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3.5 text-xs text-left space-y-1 border border-slate-200">
                    <p>
                      <span className="text-slate-500">Transaction ID:</span>{' '}
                      <span className="font-bold text-slate-900">{payModalBill.transactionId}</span>
                    </p>
                    <p>
                      <span className="text-slate-500">Amount Paid:</span>{' '}
                      <span className="font-bold text-emerald-700">
                        {formatINR(payModalBill.totalAmount)}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptBill(payModalBill);
                        setPayModalBill(null);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
                    >
                      Open Official Receipt
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayModalBill(null)}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Printable & Downloadable Stamped Receipt Modal */}
      {receiptBill && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-300 overflow-hidden">
            <div className="no-print bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between">
              <span className="text-sm font-bold">
                Official Maintenance Receipt — Smart Society Residency
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadHtmlReceipt(receiptBill)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptBill(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-5">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Smart Society Residency
                  </h2>
                  <p className="text-xs font-semibold text-emerald-700">
                    Smart Society Governance, Simplified for Every Resident.
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {societyMeta.address || 'Plot 14, Sector 21, Knowledge Park Boulevard, Pune'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Reg. No: {societyMeta.registrationNo || 'MH/HSG/SSR/2019/4821'}
                  </p>
                </div>
                <OfficialSocietyStamp />
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <p className="text-slate-500 text-xs">Receipt Number</p>
                  <p className="font-bold text-slate-900">{receiptBill.receiptNumber}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Transaction Reference</p>
                  <p className="font-bold text-slate-900">{receiptBill.transactionId}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Resident & Flat</p>
                  <p className="font-bold text-slate-900">
                    {receiptBill.residentName} (Flat {receiptBill.flatNumber})
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">Payment Mode & Date</p>
                  <p className="font-bold text-slate-900">
                    {receiptBill.paymentMethod} • {formatDate(receiptBill.paidAt)}
                  </p>
                </div>
              </div>

              <table className="w-full text-sm border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-white text-xs">
                  <tr>
                    <th className="py-2.5 px-4 text-left">Particulars ({receiptBill.month})</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-2.5 px-4">Base Society Maintenance</td>
                    <td className="py-2.5 px-4 text-right font-semibold">
                      {formatINR(receiptBill.baseAmount)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4">Water & Elevator Maintenance</td>
                    <td className="py-2.5 px-4 text-right font-semibold">
                      {formatINR(receiptBill.waterAndLift)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4">Sinking Fund Contribution</td>
                    <td className="py-2.5 px-4 text-right font-semibold">
                      {formatINR(receiptBill.sinkingFund)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4">Covered Parking Fee</td>
                    <td className="py-2.5 px-4 text-right font-semibold">
                      {formatINR(receiptBill.parkingFee)}
                    </td>
                  </tr>
                  <tr className="bg-emerald-50 font-extrabold text-emerald-950">
                    <td className="py-3 px-4">Total Maintenance Paid</td>
                    <td className="py-3 px-4 text-right">{formatINR(receiptBill.totalAmount)}</td>
                  </tr>
                </tbody>
              </table>

              <p className="text-[11px] text-slate-500 text-center">
                Authorized Digital Receipt — Smart Society Residency Managing Committee
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
