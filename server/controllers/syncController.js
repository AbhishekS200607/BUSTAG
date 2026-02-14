import { supabase } from '../config/supabaseClient.js';

export const syncData = async (req, res) => {
  try {
    // Offline sync disabled - using Supabase only
    res.json({ status: 'Sync not needed - using cloud only', count: 0 });
  } catch (err) {
    res.status(500).json({ error: 'Sync failed' });
  }
};
