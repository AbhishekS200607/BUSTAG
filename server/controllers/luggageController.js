import { supabase } from '../config/supabaseClient.js';
import { verifyQRToken, signSyncRow } from '../config/crypto.js';
import validator from 'validator';
import { randomUUID } from 'crypto';

// Add Luggage (Conductor only)
export const addLuggage = async (req, res) => {
  try {
    const { bagQrId, passengerToken, tripId } = req.body;
    console.log('Add luggage request:', { bagQrId, passengerToken, tripId });

    const sanitizedBagQrId = validator.escape(bagQrId);
    const { pnr, seat } = passengerToken;
    const passengerHash = validator.escape(`${pnr}:${seat}`);

    const id = randomUUID();

    console.log('Inserting to Supabase:', { id, trip_id: tripId, bag_qr_id: sanitizedBagQrId, passenger_hash: passengerHash });

    const { data, error } = await supabase
      .from('luggage_logs')
      .insert({
        id,
        trip_id: tripId,
        bag_qr_id: sanitizedBagQrId,
        passenger_hash: passengerHash,
        status: 'CHECKED_IN',
        is_synced: true
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        console.log('Duplicate detected for bag:', sanitizedBagQrId);
        return res.status(409).json({ error: 'Duplicate scan detected' });
      }
      console.error('Supabase insert error:', error);
      throw error;
    }

    console.log('Successfully saved to database:', data);
    return res.json({ status: 'Saved', data });
  } catch (err) {
    console.error('Add luggage error:', err);
    res.status(500).json({ error: 'Failed to add luggage: ' + err.message });
  }
};

// Update Luggage Status (Conductor only)
export const updateStatus = async (req, res) => {
  try {
    const { bagQrId, status, tripId } = req.body;

    const { data, error } = await supabase
      .from('luggage_logs')
      .update({ status })
      .eq('bag_qr_id', bagQrId)
      .eq('trip_id', tripId)
      .select();

    if (error) throw error;

    res.json({ status: 'Updated', data });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
};

// Get Luggage Manifest (Conductor only)
export const getManifest = async (req, res) => {
  try {
    const { tripId } = req.params;
    console.log('Fetching manifest for trip:', tripId);

    const { data, error } = await supabase
      .from('luggage_logs')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Manifest fetch error:', error);
      throw error;
    }

    console.log('Manifest data:', data.length, 'items');
    res.json({ manifest: data });
  } catch (err) {
    console.error('Failed to fetch manifest:', err);
    res.status(500).json({ error: 'Failed to fetch manifest' });
  }
};
