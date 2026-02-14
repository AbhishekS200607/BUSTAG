import { supabase } from '../config/supabaseClient.js';
import { generateQRToken } from '../config/crypto.js';

// Get Passenger QR Token
export const getPassengerQR = async (req, res) => {
  try {
    const { pnr } = req.params;

    // Fetch passenger details
    const { data, error } = await supabase
      .from('passengers')
      .select('pnr, seat_number, trip_id, destination, bag_count')
      .eq('pnr', pnr)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Generate secure QR token
    const qrPayload = {
      ...generateQRToken(data.pnr, data.seat_number, data.trip_id),
      bagCount: data.bag_count || 0
    };

    res.json({
      qrPayload,
      seat: data.seat_number,
      destination: data.destination,
      bagCount: data.bag_count || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR' });
  }
};

// Update Bag Count
export const updateBagCount = async (req, res) => {
  try {
    const { pnr, bagCount } = req.body;

    const { data, error } = await supabase
      .from('passengers')
      .update({ bag_count: bagCount })
      .eq('pnr', pnr)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, bagCount: data.bag_count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update bag count' });
  }
};

// Get Bag Status
export const getBagStatus = async (req, res) => {
  try {
    const { ticketId } = req.params;

    // UUID-based lookup (not sequential)
    const { data, error } = await supabase
      .from('luggage_logs')
      .select('status, created_at')
      .eq('id', ticketId)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Bag not found' });
    }

    res.json({ status: data.status, checkedAt: data.created_at });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch status' });
  }
};

// Report Issue
export const reportIssue = async (req, res) => {
  try {
    const { ticketId, issue } = req.body;

    const { data, error } = await supabase
      .from('issues')
      .insert({ ticket_id: ticketId, issue, reported_at: new Date() });

    if (error) throw error;

    res.json({ status: 'Issue reported' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to report issue' });
  }
};
