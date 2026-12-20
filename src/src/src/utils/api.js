export async function submitLoanApplication(payload) {
  const res = await fetch('/api/submit-loan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}
