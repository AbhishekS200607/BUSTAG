import { supabase } from './config/supabaseClient.js';
import dotenv from 'dotenv';

dotenv.config();

async function testDatabase() {
  console.log('Testing Supabase connection...\n');

  // Test 1: Check conductors
  const { data: conductors, error: condError } = await supabase
    .from('conductors')
    .select('*');
  
  console.log('Conductors:', conductors?.length || 0, 'found');
  if (condError) console.error('Conductor error:', condError);

  // Test 2: Check passengers
  const { data: passengers, error: passError } = await supabase
    .from('passengers')
    .select('*');
  
  console.log('Passengers:', passengers?.length || 0, 'found');
  if (passError) console.error('Passenger error:', passError);

  // Test 3: Check luggage_logs
  const { data: luggage, error: lugError } = await supabase
    .from('luggage_logs')
    .select('*');
  
  console.log('Luggage logs:', luggage?.length || 0, 'found');
  console.log('Luggage data:', JSON.stringify(luggage, null, 2));
  if (lugError) console.error('Luggage error:', lugError);

  // Test 4: Check TRIP001 specifically
  const { data: trip001, error: tripError } = await supabase
    .from('luggage_logs')
    .select('*')
    .eq('trip_id', 'TRIP001');
  
  console.log('\nTRIP001 luggage:', trip001?.length || 0, 'found');
  console.log('TRIP001 data:', JSON.stringify(trip001, null, 2));
}

testDatabase();
