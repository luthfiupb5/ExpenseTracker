/*
  # PP Virunn Expense Tracker Schema

  1. New Tables
    - `members`
      - `id` (uuid, primary key) - Unique identifier for each member
      - `name` (text) - Member's name
      - `paid_amount` (numeric) - Amount paid by the member
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record update timestamp
    
    - `settlements`
      - `id` (uuid, primary key) - Unique identifier for settlement
      - `from_member_id` (uuid, foreign key) - Member who pays
      - `to_member_id` (uuid, foreign key) - Member who receives
      - `amount` (numeric) - Amount to be paid
      - `is_settled` (boolean) - Whether payment is completed
      - `created_at` (timestamptz) - Record creation timestamp
    
    - `expenses`
      - `id` (uuid, primary key) - Unique identifier for expense
      - `total_amount` (numeric) - Total party expense
      - `member_count` (integer) - Number of members
      - `share_per_member` (numeric) - Calculated share per member
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (authenticated users can view)
    - Add policies for authenticated users to insert/update data

  3. Important Notes
    - All monetary amounts use numeric type for precision
    - Foreign key constraints ensure data integrity
    - Timestamps track record history
*/

-- Create members table
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  paid_amount numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  total_amount numeric NOT NULL DEFAULT 0,
  member_count integer NOT NULL DEFAULT 0,
  share_per_member numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create settlements table
CREATE TABLE IF NOT EXISTS settlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_member_id uuid REFERENCES members(id) ON DELETE CASCADE,
  to_member_id uuid REFERENCES members(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  is_settled boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;

-- Create policies for members table
CREATE POLICY "Anyone can view members"
  ON members FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert members"
  ON members FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update members"
  ON members FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete members"
  ON members FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for expenses table
CREATE POLICY "Anyone can view expenses"
  ON expenses FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert expenses"
  ON expenses FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update expenses"
  ON expenses FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policies for settlements table
CREATE POLICY "Anyone can view settlements"
  ON settlements FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert settlements"
  ON settlements FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update settlements"
  ON settlements FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_settlements_from_member ON settlements(from_member_id);
CREATE INDEX IF NOT EXISTS idx_settlements_to_member ON settlements(to_member_id);