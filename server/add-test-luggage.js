import { supabase } from './config/supabaseClient.js';
import dotenv from 'dotenv';

dotenv.config();

async function addTestLuggage() {
  console.log('Adding test luggage to TRIP001...\n');

  const testBags = [
    { bag_qr_id: 'BAG1', passenger_hash: 'PNR12345:A12' },
    { bag_qr_id: 'BAG2', passenger_hash: 'PNR12346:A13' },
    { bag_qr_id: 'BAG3', passenger_hash: 'PNR12347:B01' }
  ];

  for (const bag of testBags) {
    const { data, error } = await supabase
      .from('luggage_logs')
      .insert({
        trip_id: 'TRIP001',
        bag_qr_id: bag.bag_qr_id,
        passenger_hash: bag.passenger_hash,
        status: 'CHECKED_IN',
        is_synced: true
      })
      .select()
      .single();

    if (error) {
      console.error(`Error adding ${bag.bag_qr_id}:`, error.message);
    } else {
      console.log(`✓ Added ${bag.bag_qr_id}`);
    }
  }

  // Verify
  const { data: allBags } = await supabase
    .from('luggage_logs')
    .select('*')
    .eq('trip_id', 'TRIP001');

  console.log(`\nTotal bags in TRIP001: ${allBags.length}`);
  console.log('Bags:', allBags.map(b => b.bag_qr_id).join(', '));
}

addTestLuggage();
