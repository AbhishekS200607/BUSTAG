import { supabase } from './config/supabaseClient.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

async function seedData() {
  try {
    // Hash PIN "1234"
    const pinHash = await bcrypt.hash('1234', 10);
    console.log('PIN Hash:', pinHash);

    // Insert conductors
    const { data: conductors, error: condError } = await supabase
      .from('conductors')
      .upsert([
        { trip_id: 'TRIP001', pin_hash: pinHash, name: 'John Conductor' },
        { trip_id: 'TRIP002', pin_hash: pinHash, name: 'Jane Conductor' }
      ], { onConflict: 'trip_id' });

    if (condError) console.error('Conductor error:', condError);
    else console.log('✓ Conductors inserted');

    // Insert passengers
    const { data: passengers, error: passError } = await supabase
      .from('passengers')
      .upsert([
        { pnr: 'PNR12345', seat_number: 'A12', trip_id: 'TRIP001', destination: 'Mumbai', phone: '9876543210' },
        { pnr: 'PNR12346', seat_number: 'A13', trip_id: 'TRIP001', destination: 'Pune', phone: '9876543211' },
        { pnr: 'PNR12347', seat_number: 'B01', trip_id: 'TRIP001', destination: 'Mumbai', phone: '9876543212' },
        { pnr: 'PNR12348', seat_number: 'B02', trip_id: 'TRIP001', destination: 'Nashik', phone: '9876543213' },
        { pnr: 'PNR12349', seat_number: 'C05', trip_id: 'TRIP002', destination: 'Delhi', phone: '9876543214' }
      ], { onConflict: 'pnr' });

    if (passError) console.error('Passenger error:', passError);
    else console.log('✓ Passengers inserted');

    console.log('\n✅ Seed data complete!');
    console.log('\nTest Credentials:');
    console.log('Conductor - Trip ID: TRIP001, PIN: 1234');
    console.log('Passenger - PNR: PNR12345');
    
  } catch (err) {
    console.error('Seed failed:', err);
  }
}

seedData();
