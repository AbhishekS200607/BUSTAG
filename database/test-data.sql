-- Test Data for Smart Luggage System
-- Run this in Supabase SQL Editor after running schema.sql

-- Generate bcrypt hash for PIN "1234"
-- Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

-- Insert Test Conductors
INSERT INTO conductors (trip_id, pin_hash, name) VALUES
('TRIP001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'John Conductor'),
('TRIP002', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Jane Conductor');

-- Insert Test Passengers
INSERT INTO passengers (pnr, seat_number, trip_id, destination, phone) VALUES
('PNR12345', 'A12', 'TRIP001', 'Mumbai', '9876543210'),
('PNR12346', 'A13', 'TRIP001', 'Pune', '9876543211'),
('PNR12347', 'B01', 'TRIP001', 'Mumbai', '9876543212'),
('PNR12348', 'B02', 'TRIP001', 'Nashik', '9876543213'),
('PNR12349', 'C05', 'TRIP002', 'Delhi', '9876543214');

-- Insert Test Luggage Logs (for demo)
INSERT INTO luggage_logs (trip_id, bag_qr_id, passenger_hash, status) VALUES
('TRIP001', 'BAG001', 'PNR12345:A12', 'CHECKED_IN'),
('TRIP001', 'BAG002', 'PNR12346:A13', 'CHECKED_IN'),
('TRIP001', 'BAG003', 'PNR12347:B01', 'UNLOADED');

-- Verify data
SELECT 'Conductors' as table_name, COUNT(*) as count FROM conductors
UNION ALL
SELECT 'Passengers', COUNT(*) FROM passengers
UNION ALL
SELECT 'Luggage Logs', COUNT(*) FROM luggage_logs;

-- Test Queries
-- Get all luggage for TRIP001
SELECT * FROM luggage_logs WHERE trip_id = 'TRIP001';

-- Get passenger details
SELECT * FROM passengers WHERE pnr = 'PNR12345';

-- Get conductor for trip
SELECT * FROM conductors WHERE trip_id = 'TRIP001';
