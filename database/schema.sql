-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Conductors Table
CREATE TABLE conductors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id TEXT UNIQUE NOT NULL,
  pin_hash TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Passengers Table
CREATE TABLE passengers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pnr TEXT UNIQUE NOT NULL,
  seat_number TEXT NOT NULL,
  trip_id TEXT NOT NULL,
  destination TEXT NOT NULL,
  phone TEXT,
  bag_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Luggage Logs Table
CREATE TABLE luggage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id TEXT NOT NULL,
  bag_qr_id TEXT NOT NULL,
  passenger_hash TEXT,
  status TEXT CHECK (status IN ('CHECKED_IN', 'UNLOADED', 'CLAIMED')),
  is_synced BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(bag_qr_id, trip_id)
);

-- Issues Table
CREATE TABLE issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id TEXT NOT NULL,
  issue TEXT NOT NULL,
  reported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE luggage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;

-- RLS Policies for luggage_logs
CREATE POLICY "Conductors can manage their trip luggage"
ON luggage_logs
FOR ALL
USING (trip_id = current_setting('app.trip_id', true));

CREATE POLICY "Passengers can view their luggage"
ON luggage_logs
FOR SELECT
USING (passenger_hash = current_setting('app.passenger_hash', true));

-- RLS Policies for passengers
CREATE POLICY "Passengers can read their own data"
ON passengers
FOR SELECT
USING (pnr = current_setting('app.pnr', true));

-- RLS Policies for issues
CREATE POLICY "Anyone can insert issues"
ON issues
FOR INSERT
WITH CHECK (true);

-- Indexes for performance
CREATE INDEX idx_luggage_trip ON luggage_logs(trip_id);
CREATE INDEX idx_luggage_bag_qr ON luggage_logs(bag_qr_id);
CREATE INDEX idx_passengers_pnr ON passengers(pnr);
CREATE INDEX idx_passengers_trip ON passengers(trip_id);
