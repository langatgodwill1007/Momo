import { useState } from 'react';
import LoanCalculator from './components/LoanCalculator';
import LoanApplication from './components/LoanApplication';
import { submitLoanApplication } from './utils/api';

export default function App() {
  const [view, setView] = useState('calculator');
  const [loanData, setLoanData] = useState({
    amount: 2500,
    term: 5,
    phone: '',
    totalRepayment: '3612.50',
  });

  const handleCalculatorNext = (data) => {
    setLoanData(data);
    setView('application');
  };

  const handleApplicationSubmit = async (formData) => {
    const result = await submitLoanApplication(formData);
    if (result.success) {
      alert('Application submitted! Our team will contact you shortly.');
      setView('calculator');
    } else {
      alert('Could not submit application. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white shadow-sm mb-6">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">
            <span className="text-[#0a2e5c]">Momo</span>
            <span className="text-red-600">Loans</span>
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4">
        {view === 'calculator' ? (
          <LoanCalculator onNext={handleCalculatorNext} />
        ) : (
          <LoanApplication
            loanData={loanData}
            onSubmit={handleApplicationSubmit}
            onBack={() => setView('calculator')}
          />
        )}
      </main>
    </div>
  );
}
