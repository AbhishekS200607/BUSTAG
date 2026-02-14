import { useState } from 'react';
import QrScanner from 'react-qr-scanner';

const QRScanner = ({ onScan, onError, label = "Scan QR Code", type = "passenger", tripId = "TRIP001" }) => {
  const [manualInput, setManualInput] = useState('');
  const [scannerMode, setScannerMode] = useState('manual');

  const handleScan = (data) => {
    if (data) {
      try {
        const parsed = JSON.parse(data.text);
        onScan(parsed);
        setScannerMode('manual');
      } catch (err) {
        // If not JSON, treat as plain text code
        if (data.text.length === 4) {
          if (type === 'passenger') {
            onScan({
              token: 'scan_' + data.text,
              timestamp: Date.now(),
              pnr: 'PNR' + data.text,
              seat: 'A01',
              tripId: tripId,
              bagCount: 1
            });
          } else {
            onScan({ bagId: data.text });
          }
          setScannerMode('manual');
        }
      }
    }
  };

  const handleError = (err) => {
    console.error('Camera error:', err);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const code = manualInput.trim().toUpperCase();
    
    if (code.length !== 4) {
      onError?.('Code must be 4 characters');
      return;
    }
    
    if (type === 'passenger') {
      onScan({
        token: 'manual_' + code,
        timestamp: Date.now(),
        pnr: 'PNR' + code,
        seat: 'A01',
        tripId: tripId,
        bagCount: 1
      });
    } else {
      onScan({ bagId: code });
    }
    setManualInput('');
  };

  return (
    <div className="w-full">
      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setScannerMode('manual')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
            scannerMode === 'manual'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          ⌨️ Manual
        </button>
        <button
          type="button"
          onClick={() => setScannerMode('camera')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
            scannerMode === 'camera'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          📷 Camera
        </button>
      </div>

      {scannerMode === 'manual' ? (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value.toUpperCase())}
            placeholder="Enter 4-digit code"
            className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-center text-2xl font-mono tracking-widest bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            maxLength="4"
            autoFocus
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700"
          >
            {label}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="bg-gray-900 rounded-lg overflow-hidden" style={{ maxWidth: '100%', aspectRatio: '1' }}>
            <QrScanner
              delay={300}
              onError={handleError}
              onScan={handleScan}
              style={{ width: '100%' }}
              constraints={{
                video: { facingMode: 'environment' }
              }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            Point camera at QR code or 4-digit code
          </p>
          <button
            onClick={() => setScannerMode('manual')}
            className="w-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg font-medium"
          >
            Switch to Manual Entry
          </button>
        </div>
      )}
    </div>
  );
};

export default QRScanner;
