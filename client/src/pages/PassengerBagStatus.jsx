import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import api from '../utils/api';

const PassengerBagStatus = () => {
  const { pnr } = useParams();
  const [qrData, setQrData] = useState(null);
  const [bagStatus, setBagStatus] = useState([]);
  const [bagCount, setBagCount] = useState(1);
  const [tempBagCount, setTempBagCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('role');
    console.log('Current role:', role);
    console.log('PNR from URL:', pnr);
    
    if (role !== 'passenger') {
      console.log('Not passenger, redirecting to home');
      navigate('/');
      return;
    }
    
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data } = await api.get(`/passenger/qr/${pnr}`);
      setQrData(data);
      const count = data.bagCount || 1;
      setBagCount(count);
      setTempBagCount(count);
      setLoading(false);
      fetchBagStatus(data.qrPayload?.trip_id);
    } catch (err) {
      alert('Failed to load data: ' + (err.response?.data?.error || err.message));
      setLoading(false);
    }
  };

  const confirmBagCount = async () => {
    setUpdating(true);
    try {
      await api.post('/passenger/update-bag-count', { pnr, bagCount: tempBagCount });
      setBagCount(tempBagCount);
      alert('Bag count updated successfully!');
      fetchData();
    } catch (err) {
      alert('Failed to update bag count');
    }
    setUpdating(false);
  };

  const fetchBagStatus = async (tripId) => {
    try {
      const { data } = await api.get(`/luggage/manifest/${tripId || 'TRIP001'}`);
      const myBags = data.manifest.filter(bag => bag.passenger_hash?.includes(pnr));
      setBagStatus(myBags);
    } catch (err) {
      console.error('Failed to fetch bag status:', err);
    }
  };

  const handleReportIssue = async () => {
    const issue = prompt('Describe the issue:');
    if (!issue) return;

    try {
      await api.post('/passenger/report-issue', {
        ticketId: pnr,
        issue
      });
      alert('Issue reported successfully! Our team will contact you.');
    } catch (err) {
      alert('Failed to report issue');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Trip</h1>

        {/* QR Code Display */}
        <div className="bg-gray-100 p-6 rounded-lg mb-6 text-center">
          <p className="text-gray-600 mb-4">Show this code to the conductor</p>
          
          {/* Simple 4-Character Code */}
          <div className="bg-white p-8 rounded-lg shadow-lg mb-4">
            <p className="text-6xl font-bold font-mono tracking-widest text-blue-600">
              {pnr.substring(pnr.length - 4)}
            </p>
          </div>
          
          {/* QR Code */}
          {qrData && (
            <div className="mb-4">
              <QRCodeSVG
                value={JSON.stringify({...qrData.qrPayload, bagCount})}
                size={200}
                className="mx-auto"
              />
            </div>
          )}
          
          <div className="mt-4 space-y-2">
            <p className="font-mono text-lg">PNR: {pnr}</p>
            <p className="font-mono text-lg">Seat: {qrData?.seat}</p>
            <p className="text-gray-600">Destination: {qrData?.destination}</p>
          </div>
        </div>

        {/* Bag Count Selector */}
        <div className="bg-blue-50 p-6 rounded-lg mb-6">
          <h2 className="text-xl font-semibold mb-4">Number of Bags</h2>
          <div className="flex items-center justify-center gap-4 mb-4">
            <button
              onClick={() => tempBagCount > 0 && setTempBagCount(tempBagCount - 1)}
              className="w-12 h-12 bg-white rounded-full shadow-md hover:shadow-lg flex items-center justify-center text-2xl font-bold text-gray-700 hover:bg-gray-50"
            >
              -
            </button>
            <div className="text-center">
              <p className="text-5xl font-bold text-blue-600">{tempBagCount}</p>
              <p className="text-sm text-gray-600 mt-1">bags</p>
            </div>
            <button
              onClick={() => setTempBagCount(tempBagCount + 1)}
              className="w-12 h-12 bg-white rounded-full shadow-md hover:shadow-lg flex items-center justify-center text-2xl font-bold text-gray-700 hover:bg-gray-50"
            >
              +
            </button>
          </div>
          
          {tempBagCount !== bagCount && (
            <button
              onClick={confirmBagCount}
              disabled={updating}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded-lg font-semibold transition-colors shadow-md disabled:opacity-50"
            >
              {updating ? 'Updating...' : '✓ Confirm Bag Count'}
            </button>
          )}
          
          {tempBagCount === bagCount && (
            <div className="text-center text-green-600 font-medium">
              ✓ Bag count confirmed: {bagCount} bags
            </div>
          )}
          
          <p className="text-xs text-gray-500 text-center mt-3">Click confirm to update your QR code</p>
        </div>

        {/* Bag Status */}
        <div className="bg-blue-50 p-6 rounded-lg mb-6">
          <h2 className="text-xl font-semibold mb-4">Your Luggage</h2>
          {bagStatus.length > 0 ? (
            <div className="space-y-3">
              {bagStatus.map((bag, idx) => (
                <div key={idx} className="bg-white p-4 rounded-lg shadow">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-mono text-lg font-bold">{bag.bag_qr_id}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(bag.created_at).toLocaleString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      bag.status === 'CHECKED_IN' ? 'bg-green-100 text-green-800' :
                      bag.status === 'UNLOADED' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {bag.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-2">No luggage checked in yet</p>
              <p className="text-sm text-gray-500">Show your code to the conductor to check in your bags</p>
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <button
          onClick={() => fetchBagStatus(qrData?.qrPayload?.trip_id)}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 mb-4"
        >
          Refresh Status
        </button>

        {/* Report Issue */}
        <button
          onClick={handleReportIssue}
          className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700"
        >
          Report Issue
        </button>
      </div>
    </div>
  );
};

export default PassengerBagStatus;
