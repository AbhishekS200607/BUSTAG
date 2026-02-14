-- Fix RLS Policies to allow service role access
-- Run this in Supabase SQL Editor

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Passengers can read their own data" ON passengers;
DROP POLICY IF EXISTS "Conductors can manage their trip luggage" ON luggage_logs;
DROP POLICY IF EXISTS "Passengers can view their luggage" ON luggage_logs;

-- Create permissive policies for service role
CREATE POLICY "Service role can read all passengers"
ON passengers
FOR SELECT
TO service_role
USING (true);

CREATE POLICY "Authenticated users can read passengers"
ON passengers
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Service role can manage luggage"
ON luggage_logs
FOR ALL
TO service_role
USING (true);

CREATE POLICY "Authenticated users can read luggage"
ON luggage_logs
FOR SELECT
TO authenticated
USING (true);

-- Conductors table doesn't need RLS since it's only accessed by service role
ALTER TABLE conductors DISABLE ROW LEVEL SECURITY;
