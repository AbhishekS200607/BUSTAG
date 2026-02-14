import { useState } from 'react';

const TestLogin = () => {
  const [result, setResult] = useState('');

  const testConductor = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/conductor/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: '1234', tripId: 'TRIP001' })
      });
      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setResult('Error: ' + err.message);
    }
  };

  const testPassenger = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/passenger/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pnr: 'PNR12345' })
      });
      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setResult('Error: ' + err.message);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl mb-4">API Test Page</h1>
      <div className="space-x-4 mb-4">
        <button onClick={testConductor} className="bg-blue-600 text-white px-4 py-2 rounded">
          Test Conductor Login
        </button>
        <button onClick={testPassenger} className="bg-green-600 text-white px-4 py-2 rounded">
          Test Passenger Login
        </button>
      </div>
      <pre className="bg-gray-100 p-4 rounded">{result}</pre>
    </div>
  );
};

export default TestLogin;
