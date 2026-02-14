import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import QRScanner from '../components/QRScanner';
import OfflineBadge from '../components/OfflineBadge';
import { useOnlineStatus } from '../utils/useOnlineStatus';
import api from '../utils/api';

const ConductorDashboard = () => {
  const [manifest, setManifest] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [scanMode, setScanMode] = useState(null);
  const [passengerData, setPassengerData] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const tripId = localStorage.getItem('trip_id');

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'conductor') {
      navigate('/conductor/login');
      return;
    }
    fetchManifest();
    fetchPassengers();
  }, []);

  const fetchManifest = async () => {
    try {
      console.log('Fetching manifest for:', tripId);
      const { data } = await api.get(`/luggage/manifest/${tripId}`);
      console.log('Manifest data:', data.manifest);
      setManifest(data.manifest);
    } catch (err) {
      console.error('Failed to fetch manifest:', err);
    }
  };

  const fetchPassengers = async () => {
    try {
      const { data } = await api.get(`/luggage/manifest/${tripId}`);
      // Group by passenger
      const passengerMap = {};
      data.manifest.forEach(item => {
        const [pnr, seat] = item.passenger_hash.split(':');
        if (!passengerMap[pnr]) {
          passengerMap[pnr] = { pnr, seat, bags: [] };
        }
        passengerMap[pnr].bags.push(item);
      });
      setPassengers(Object.values(passengerMap));
    } catch (err) {
      console.error('Failed to fetch passengers:', err);
    }
  };

  const handlePassengerScan = async (data) => {
    console.log('Passenger scanned:', data);
    const bagCount = data.bagCount || 1;
    
    try {
      // Auto-register all bags for this passenger
      for (let i = 1; i <= bagCount; i++) {
        const bagId = `${data.pnr}-BAG${i}`;
        await api.post('/luggage/add', {
          bagQrId: bagId,
          passengerToken: data,
          tripId,
          isOffline: !isOnline
        });
      }
      
      alert(`Successfully checked in ${bagCount} bag(s) for ${data.pnr}!`);
      setScanMode(null);
      await fetchManifest();
      await fetchPassengers();
    } catch (err) {
      console.error('Check-in error:', err);
      alert(err.response?.data?.error || 'Failed to check in luggage');
    }
  };

  const handleUnloadScan = async (data) => {
    console.log('Unloading passenger:', data);
    try {
      // Get all bags for this passenger
      const passengerBags = manifest.filter(item => item.passenger_hash.startsWith(data.pnr));
      
      if (passengerBags.length === 0) {
        alert('No bags found for this passenger');
        return;
      }

      // Unload all bags
      for (const bag of passengerBags) {
        console.log('Unloading bag:', bag.bag_qr_id);
        await api.put('/luggage/update-status', {
          bagQrId: bag.bag_qr_id,
          status: 'UNLOADED',
          tripId: tripId
        });
      }
      
      alert(`Unloaded ${passengerBags.length} bag(s) for ${data.pnr}`);
      setScanMode(null);
      await fetchManifest();
      await fetchPassengers();
    } catch (err) {
      console.error('Unload error:', err);
      alert(err.response?.data?.error || 'Failed to unload luggage');
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data } = await api.post('/luggage/sync');
      alert(`Synced ${data.synced} items`);
      fetchManifest();
    } catch (err) {
      alert('Sync failed');
    }
    setSyncing(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/conductor/login');
  };

  const filteredManifest = manifest.filter(item => 
    item.passenger_hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.bag_qr_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (pnr) => {
    return pnr.substring(3, 5).toUpperCase();
  };

  const getColorClass = (index) => {
    const colors = [
      'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300',
      'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300',
      'bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300',
      'bg-teal-100 dark:bg-teal-900 text-teal-600 dark:text-teal-300',
      'bg-pink-100 dark:bg-pink-900 text-pink-600 dark:text-pink-300'
    ];
    return colors[index % colors.length];
  };

  const activePassengers = passengers.filter(p => p.bags.some(b => b.status === 'CHECKED_IN'));
  const activeBags = manifest.filter(b => b.status === 'CHECKED_IN');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-xl">
            C
          </div>
          <div>
            <h1 className="text-lg font-bold">Conductor Portal</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Trip: {tripId} • Bus: #4052</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {isOnline ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Online
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              Offline
            </div>
          )}
          <button onClick={handleSync} disabled={syncing} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-sm font-medium">
            {syncing ? 'Syncing...' : 'Sync Data'}
          </button>
          <button onClick={handleLogout} className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
            <span className="text-gray-600 dark:text-gray-300">👤</span>
          </button>
        </div>
      </nav>

      <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-[1600px] mx-auto">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          {/* Scanner Controls */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-4">Scanner Controls</h2>
            <div className="space-y-3">
              {!scanMode ? (
                <>
                  <button onClick={() => setScanMode('checkin')} className="w-full bg-green-500 hover:bg-green-400 text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 shadow-lg">
                    ✅ Check-In
                  </button>
                  <button onClick={() => setScanMode('unload')} className="w-full bg-orange-500 hover:bg-orange-400 text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 shadow-lg">
                    📤 Unload
                  </button>
                </>
              ) : (
                <button onClick={() => { setScanMode(null); setPassengerData(null); }} className="w-full bg-red-500 hover:bg-red-400 text-white font-bold py-4 px-6 rounded-lg">
                  ✕ Cancel
                </button>
              )}
            </div>

            {scanMode === 'checkin' && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Scan Passenger Code</p>
                <p className="text-xs text-gray-500 mb-3">Bags will be auto-registered</p>
                <QRScanner onScan={handlePassengerScan} onError={(err) => alert(err)} label="Check-In" type="passenger" tripId={tripId} />
              </div>
            )}

            {scanMode === 'unload' && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Scan Passenger Code</p>
                <p className="text-xs text-gray-500 mb-3">All bags will be marked as unloaded</p>
                <QRScanner onScan={handleUnloadScan} onError={(err) => alert(err)} label="Unload" type="passenger" tripId={tripId} />
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Passengers</p>
              <p className="text-2xl font-bold">{activePassengers.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Luggage</p>
              <p className="text-2xl font-bold">{activeBags.length}</p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <h2 className="text-xl font-bold flex items-center gap-2">
              🧳 Luggage Manifest
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border-none focus:ring-2 focus:ring-green-500 text-sm"
              />
              <button onClick={fetchManifest} className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-400">
                Refresh
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700 text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-600">
                    <th className="p-4 font-semibold">Passenger</th>
                    <th className="p-4 font-semibold">Seat</th>
                    <th className="p-4 font-semibold">Bag QR</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                  {filteredManifest.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500 dark:text-gray-400">
                        No luggage checked in yet
                      </td>
                    </tr>
                  ) : (
                    filteredManifest.map((item, index) => {
                      const [pnr, seat] = item.passenger_hash.split(':');
                      return (
                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${getColorClass(index)}`}>
                                {getInitials(pnr)}
                              </div>
                              <span className="font-medium">{pnr}</span>
                            </div>
                          </td>
                          <td className="p-4 font-medium">{seat}</td>
                          <td className="p-4 font-mono text-gray-600 dark:text-gray-400">{item.bag_qr_id}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                item.status === 'CHECKED_IN' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' :
                                item.status === 'UNLOADED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' :
                                'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                              }`}>
                                {item.status}
                              </span>
                              {item.status === 'CHECKED_IN' && (
                                <button
                                  onClick={async () => {
                                    try {
                                      console.log('Unloading:', item.bag_qr_id);
                                      await api.put('/luggage/update-status', {
                                        bagQrId: item.bag_qr_id,
                                        status: 'UNLOADED',
                                        tripId: tripId
                                      });
                                      await fetchManifest();
                                      alert('Bag unloaded!');
                                    } catch (err) {
                                      console.error('Unload error:', err);
                                      alert('Failed to unload');
                                    }
                                  }}
                                  className="px-2 py-1 bg-orange-500 hover:bg-orange-400 text-white text-xs rounded font-medium"
                                >
                                  Unload
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-gray-500 dark:text-gray-400 text-xs">
                            {new Date(item.created_at).toLocaleTimeString()}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl">
                ⚖️
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Bags</p>
                <p className="text-xl font-bold">{manifest.length}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 flex items-center justify-center text-2xl">
                ✓
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Checked In</p>
                <p className="text-xl font-bold">{activeBags.length}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 flex items-center justify-center text-2xl">
                📊
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Scanned Today</p>
                <p className="text-xl font-bold">{manifest.length}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ConductorDashboard;
