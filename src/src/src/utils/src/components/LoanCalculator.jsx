import { useState } from 'react';

export default function LoanCalculator({ onNext }) {
  const [amount, setAmount] = useState(2500);
  const [term, setTerm] = useState(5);
  const [phone, setPhone] = useState('');

  const totalRepayment = (amount * (1 + 0.089 * term)).toFixed(2);

  return (
    <div>
      <div className="text-center mb-6">
        <h1 className="text-3xl font-extrabold text-[#0a2e5c] leading-tight mb-2">
          Get Instant Cash
          <br />
          In Your Wallet
        </h1>
        <p className="text-slate-500 text-sm">
          Zambia's fastest mobile loan. Money straight to your MTN MoMo wallet — no paperwork, no bank visit, no delays.
        </p>
      </div>

      <div className="flex justify-around text-xs font-medium text-slate-700 mb-6">
        <span>✅ 100% Secure</span>
        <span>✅ Instant Approval</span>
        <span>✅ No Collateral</span>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
        <h2 className="text-lg font-bold text-center text-slate-800">Loan Calculator</h2>
        <p className="text-xs text-slate-400 text-center mb-5">
          Adjust the sliders to find your perfect loan
        </p>

        <div className="mb-5">
          <div className="flex justify-between text-sm font-semibold mb-1">
            <span>Loan Amount</span>
            <span className="text-[#0a2e5c] text-lg">K{amount.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min="500"
            max="10000"
            step="100"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full accent-[#0a2e5c]"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>K500</span>
            <span>K10,000</span>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex justify-between text-sm font-semibold mb-1">
            <span>Repayment Term</span>
            <span className="text-[#0a2e5c] text-lg">{term} Months</span>
          </div>
          <input
            type="range"
            min="1"
            max="6"
            value={term}
            onChange={(e) => setTerm(Number(e.target.value))}
            className="w-full accent-[#0a2e5c]"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>1 Month</span>
            <span>6 Months</span>
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">MTN MoMo Number</label>
          <div className="flex items-center border border-slate-200 rounded-lg px-3 py-2 bg-slate-50">
            <span className="text-slate-600 font-medium mr-2">+260</span>
            <span className="text-slate-300 mr-2">|</span>
            <input
              type="tel"
              placeholder="XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="bg-transparent w-full outline-none text-sm"
            />
          </div>
        </div>

        <div className="bg-[#0a2e5c] text-white rounded-xl p-4 flex justify-between items-center mb-4">
          <span className="text-sm">Total Repayment</span>
          <span className="text-xl font-bold">K{Number(totalRepayment).toLocaleString()}</span>
        </div>

        <button
          onClick={() => onNext({ amount, term, phone, totalRepayment: Number(totalRepayment).toFixed(2) })}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl shadow-md transition"
        >
          GET MY CASH NOW
        </button>
      </div>
    </div>
  );
}
