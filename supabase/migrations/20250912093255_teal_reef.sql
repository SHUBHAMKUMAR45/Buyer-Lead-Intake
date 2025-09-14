/*
  # Create buyer lead management tables

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `email` (text, unique, not null)
      - `full_name` (text, not null)
      - `role` (text, default 'user')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `buyers`
      - Complete buyer lead information with all required fields
      - Foreign key relationship to users table
      - Proper enums for categorical fields
      - Budget validation constraints
    
    - `buyer_history` 
      - Audit trail for tracking changes
      - JSON diff storage for old/new values

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Owner-based access control for buyers table

  3. Indexes
    - Performance optimization for common queries
    - Search and filter optimization
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enums
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'city') THEN
    CREATE TYPE city AS ENUM ('Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'property_type') THEN
    CREATE TYPE property_type AS ENUM ('Apartment', 'Villa', 'Plot', 'Office', 'Retail');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'bhk') THEN
    CREATE TYPE bhk AS ENUM ('Studio', '1', '2', '3', '4');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'purpose') THEN
    CREATE TYPE purpose AS ENUM ('Buy', 'Rent');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'timeline') THEN
    CREATE TYPE timeline AS ENUM ('0-3m', '3-6m', '>6m', 'Exploring');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'source') THEN
    CREATE TYPE source AS ENUM ('Website', 'Referral', 'Walk-in', 'Call', 'Other');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status') THEN
    CREATE TYPE status AS ENUM ('New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped');
  END IF;
END $$;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text DEFAULT 'user' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Buyers table
CREATE TABLE IF NOT EXISTS buyers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name text NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 80),
  email text CHECK (email = '' OR email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  phone text NOT NULL CHECK (phone ~ '^\d{10}$'),
  city city NOT NULL,
  property_type property_type NOT NULL,
  bhk bhk,
  purpose purpose NOT NULL,
  budget_min integer CHECK (budget_min > 0),
  budget_max integer CHECK (budget_max > 0),
  timeline timeline NOT NULL,
  source source NOT NULL,
  status status DEFAULT 'New' NOT NULL,
  notes text CHECK (char_length(notes) <= 1000),
  tags jsonb DEFAULT '[]'::jsonb,
  owner_id uuid REFERENCES users(id) NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  
  -- Budget validation constraint
  CONSTRAINT valid_budget CHECK (
    budget_max IS NULL OR budget_min IS NULL OR budget_max >= budget_min
  ),
  
  -- BHK requirement for residential properties
  CONSTRAINT bhk_required_for_residential CHECK (
    (property_type IN ('Apartment', 'Villa') AND bhk IS NOT NULL) OR
    (property_type NOT IN ('Apartment', 'Villa'))
  )
);

-- Buyer history table for audit trail
CREATE TABLE IF NOT EXISTS buyer_history (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id uuid REFERENCES buyers(id) ON DELETE CASCADE NOT NULL,
  changed_by uuid REFERENCES users(id) NOT NULL,
  changed_at timestamptz DEFAULT now() NOT NULL,
  diff jsonb NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_buyers_owner_id ON buyers(owner_id);
CREATE INDEX IF NOT EXISTS idx_buyers_city ON buyers(city);
CREATE INDEX IF NOT EXISTS idx_buyers_property_type ON buyers(property_type);
CREATE INDEX IF NOT EXISTS idx_buyers_status ON buyers(status);
CREATE INDEX IF NOT EXISTS idx_buyers_timeline ON buyers(timeline);
CREATE INDEX IF NOT EXISTS idx_buyers_updated_at ON buyers(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_buyers_search ON buyers USING gin(to_tsvector('english', full_name || ' ' || coalesce(email, '') || ' ' || phone));
CREATE INDEX IF NOT EXISTS idx_buyer_history_buyer_id ON buyer_history(buyer_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_buyers_updated_at') THEN
    CREATE TRIGGER update_buyers_updated_at 
      BEFORE UPDATE ON buyers 
      FOR EACH ROW 
      EXECUTE PROCEDURE update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
    CREATE TRIGGER update_users_updated_at 
      BEFORE UPDATE ON users 
      FOR EACH ROW 
      EXECUTE PROCEDURE update_updated_at_column();
  END IF;
END $$;

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can read own data" ON users
  FOR SELECT TO authenticated
  USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE TO authenticated
  USING (auth.uid()::text = id::text);

-- RLS Policies for buyers table
CREATE POLICY "Authenticated users can view all buyers" ON buyers
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Users can insert buyers" ON buyers
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid()::text = owner_id::text);

CREATE POLICY "Users can update own buyers" ON buyers
  FOR UPDATE TO authenticated
  USING (auth.uid()::text = owner_id::text);

CREATE POLICY "Users can delete own buyers" ON buyers
  FOR DELETE TO authenticated
  USING (auth.uid()::text = owner_id::text);

-- RLS Policies for buyer_history table
CREATE POLICY "Authenticated users can view buyer history" ON buyer_history
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM buyers 
      WHERE buyers.id = buyer_history.buyer_id
    )
  );

CREATE POLICY "Users can insert buyer history" ON buyer_history
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid()::text = changed_by::text);