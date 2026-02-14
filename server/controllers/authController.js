import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { supabase } from '../config/supabaseClient.js';
import dotenv from 'dotenv';

dotenv.config();

// Conductor Login
export const conductorLogin = async (req, res) => {
  try {
    const { pin, tripId } = req.body;
    console.log('Conductor login attempt:', { pin: '***', tripId });

    // Verify conductor credentials from Supabase
    const { data, error } = await supabase
      .from('conductors')
      .select('*')
      .eq('trip_id', tripId)
      .single();

    console.log('Supabase query result:', { data: data ? 'found' : 'not found', error });

    if (error || !data) {
      console.log('Conductor not found for trip:', tripId);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPin = await bcrypt.compare(pin, data.pin_hash);
    console.log('PIN validation:', validPin);
    
    if (!validPin) {
      console.log('Invalid PIN for trip:', tripId);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: data.id, role: 'conductor', trip_id: tripId },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    console.log('Login successful for trip:', tripId);
    res.json({ token, role: 'conductor', trip_id: tripId });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
};

// Passenger Token Generation
export const generatePassengerToken = async (req, res) => {
  try {
    const { pnr } = req.body;
    console.log('Passenger token request for PNR:', pnr);

    // Fetch passenger details
    const { data, error } = await supabase
      .from('passengers')
      .select('*')
      .eq('pnr', pnr)
      .single();

    console.log('Passenger query result:', { data: data ? 'found' : 'not found', error });

    if (error || !data) {
      console.log('Passenger not found:', pnr);
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const token = jwt.sign(
      { id: data.id, role: 'passenger', pnr: data.pnr },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('Passenger token generated for:', pnr);
    res.json({ token, role: 'passenger' });
  } catch (err) {
    console.error('Token generation error:', err);
    res.status(500).json({ error: 'Token generation failed: ' + err.message });
  }
};
