import { useOnlineStatus } from '../utils/useOnlineStatus';

const OfflineBadge = () => {
  const isOnline = useOnlineStatus();

  return (
    <div className={`fixed top-4 right-4 px-4 py-2 rounded-full font-semibold ${
      isOnline ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`}>
      {isOnline ? '🟢 Online' : '🔴 Offline Mode'}
    </div>
  );
};

export default OfflineBadge;
