import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="w-full px-6 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <svg className="w-8 h-8 text-green-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>
            </svg>
            <span>BusTag</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/about" className="hover:text-green-500 transition-colors">About</Link>
          <Link to="/features" className="hover:text-green-500 transition-colors">Features</Link>
          <Link to="/pricing" className="hover:text-green-500 transition-colors">Pricing</Link>
          <Link to="/contact" className="hover:text-green-500 transition-colors">Contact</Link>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/conductor/login" className="text-sm font-medium hover:text-green-500">Login</Link>
          <Link to="/track" className="border border-gray-300 dark:border-gray-700 px-5 py-2 rounded-full text-sm font-medium hover:border-green-500 hover:text-green-500 transition-colors">
            Track Luggage
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-16 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h1 className="text-6xl md:text-7xl font-bold leading-tight mb-6">
              Smart Luggage <br/>
              <span className="text-green-500">Tracking</span>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-xl mb-8 max-w-lg">
              Real-time luggage management for inter-city bus services. Secure, offline-capable, and enterprise-ready.
            </p>
            <div className="flex gap-4">
              <Link to="/track" className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:scale-105">
                Track Your Bags
              </Link>
              <Link to="/conductor/login" className="border-2 border-gray-300 dark:border-gray-700 hover:border-green-500 px-8 py-4 rounded-full font-bold text-lg transition-colors">
                Conductor Portal
              </Link>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
              <svg className="w-12 h-12 text-green-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              <h3 className="font-bold text-lg mb-2">QR Scanning</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Quick check-in with QR codes</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
              <svg className="w-12 h-12 text-green-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <h3 className="font-bold text-lg mb-2">Secure</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">HMAC-signed tokens</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
              <svg className="w-12 h-12 text-green-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
              </svg>
              <h3 className="font-bold text-lg mb-2">Offline Mode</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Works without internet</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
              <svg className="w-12 h-12 text-green-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <h3 className="font-bold text-lg mb-2">Real-time</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Live bag status updates</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-y border-gray-200 dark:border-gray-800">
          <div className="text-center">
            <div className="text-5xl font-bold text-green-500 mb-2">99.9%</div>
            <p className="text-gray-600 dark:text-gray-400">Sync Reliability</p>
          </div>
          <div className="text-center">
            <div className="text-5xl font-bold text-green-500 mb-2">24/7</div>
            <p className="text-gray-600 dark:text-gray-400">Offline Support</p>
          </div>
          <div className="text-center">
            <div className="text-5xl font-bold text-green-500 mb-2">100%</div>
            <p className="text-gray-600 dark:text-gray-400">Secure Tracking</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 border-t border-gray-200 dark:border-gray-900">
        <p className="text-sm text-gray-500">© 2024 BusTag. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
