import { useState } from 'react';

export default function LoanApplication({ loanData, onSubmit, onBack }) {
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [purpose, setPurpose] = useState('Personal Loan');
  const [phone, setPhone] = useState(loanData.phone || '');

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
      return;
    }

    const normalizedPhone = phone.startsWith('+260')
      ? phone
      : `+260${phone.replace(/^0+/, '')}`;

    onSubmit({
      firstName,
      lastName,
      loanPurpose: purpose,
      phone: normalizedPhone,
      loanAmount: loanData.amount,
      duration: loanData.term,
      totalRepayment: loanData.totalRepayment,
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-[#0a2e5c]">Momo Loans</h2>
        <button onClick={onBack} className="text-sm text-slate-500">← Back</button>
      </div>

      <h3 className="text-xl font-bold text-center text-[#0a2e5c]">Loan Application</h3>
      <p className="text-xs text-center text-slate-400 mb-4">
        {step === 1 && 'Step 1: Personal Info'}
        {step === 2 && 'Step 2: Review Selection'}
        {step === 3 && 'Step 3: Review & Confirm'}
      </p>

      <div className="flex gap-2 mb-6">
        <div className={`h-1.5 flex-1 rounded ${step >= 1 ? 'bg-teal-700' : 'bg-slate-200'}`} />
        <div className={`h-1.5 flex-1 rounded ${step >= 2 ? 'bg-teal-700' : 'bg-slate-200'}`} />
        <div className={`h-1.5 flex-1 rounded ${step >= 3 ? 'bg-teal-700' : 'bg-slate-200'}`} />
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">First Name</label>
            <input
              type="text"
              placeholder="Legal First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Last Name</label>
            <input
              type="text"
              placeholder="Legal Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Loan Purpose</label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50"
            >
              <option>Personal Loan</option>
              <option>Business/SME Loan</option>
              <option>Emergency</option>
            </select>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">MoMo Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="965241388"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Loan Amount (ZMW)</label>
            <input
              disabled
              value={`ZMW ${loanData.amount}`}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Repayment Term</label>
            <input
              disabled
              value={`${loanData.term} months Loan`}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50"
            />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="bg-slate-50 border-l-4 border-[#0a2e5c] p-4 rounded-r-lg space-y-2 text-sm mb-4">
          <h4 className="font-bold text-[#0a2e5c] mb-2">Application Summary</h4>
          <div className="flex justify-between"><span>Applicant:</span><strong>{firstName} {lastName}</strong></div>
          <div className="flex justify-between"><span>Phone:</span><strong>{phone}</strong></div>
          <div className="flex justify-between"><span>Purpose:</span><strong>{purpose}</strong></div>
          <div className="flex justify-between"><span>Loan Request:</span><strong>ZMW {loanData.amount}</strong></div>
          <div className="flex justify-between"><span>Duration:</span><strong>{loanData.term} months Loan</strong></div>
          <div className="flex justify-between text-base text-[#0a2e5c] font-bold pt-2 border-t">
            <span>Total Repayment:</span>
            <span>ZMW {loanData.totalRepayment}</span>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-2">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="w-full bg-slate-100 text-slate-600 font-semibold py-2.5 rounded-lg text-sm"
          >
            BACK
          </button>
        )}
        <button
          onClick={handleNext}
          className="w-full bg-teal-800 hover:bg-teal-900 text-white font-semibold py-2.5 rounded-lg text-sm"
        >
          {step < 3 ? 'NEXT STEP →' : 'CONFIRM & APPLY ✓'}
        </button>
      </div>
    </div>
  );
}
