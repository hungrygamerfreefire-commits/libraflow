-- 1. PROFILES (Library Owners)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. LIBRARIES (Multi-tenant anchor)
CREATE TABLE libraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  contact_phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. FLOORS
CREATE TABLE floors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (library_id, name)
);

-- 4. SEATS
CREATE TABLE seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  floor_id UUID REFERENCES floors(id) ON DELETE SET NULL,
  seat_number TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (library_id, seat_number)
);

-- 5. SHIFTS (Custom timings + midnight crossing support)
CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  applicable_days TEXT[] DEFAULT ARRAY['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. STUDENTS
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  student_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  photo_url TEXT,
  admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (library_id, student_code)
);

-- 7. BOOKINGS
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  seat_id UUID NOT NULL REFERENCES seats(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  shift_id UUID NOT NULL REFERENCES shifts(id) ON DELETE RESTRICT,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('Daily', 'Weekly', 'Monthly')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL CHECK (end_date >= start_date),
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. PAYMENTS (Financial records preserved)
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('Cash', 'UPI', 'Card', 'Bank Transfer')),
  period_label TEXT,
  transaction_ref TEXT,
  status TEXT NOT NULL DEFAULT 'Paid' CHECK (status IN ('Paid', 'Partial', 'Pending', 'Overdue')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. ATTENDANCE
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  seat_id UUID REFERENCES seats(id) ON DELETE SET NULL,
  attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  check_out_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. NOTIFICATIONS
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. ACTIVITY LOGS
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  library_id UUID NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_libraries_owner ON libraries(owner_id);
CREATE INDEX idx_seats_library ON seats(library_id);
CREATE INDEX idx_shifts_library ON shifts(library_id);
CREATE INDEX idx_students_library ON students(library_id);
CREATE INDEX idx_bookings_seat_status ON bookings(seat_id, status);
CREATE INDEX idx_payments_library ON payments(library_id);
CREATE INDEX idx_attendance_library_date ON attendance(library_id, attendance_date);

-- DATABASE-LEVEL BOOKING CONFLICT PREVENTION (Midnight-Safe)
CREATE OR REPLACE FUNCTION prevent_booking_overlap()
RETURNS TRIGGER AS $$
DECLARE
  new_start TIME;
  new_end TIME;
  conflict_count INT;
BEGIN
  IF NEW.status <> 'Active' THEN
    RETURN NEW;
  END IF;

  SELECT start_time, end_time INTO new_start, new_end
  FROM shifts WHERE id = NEW.shift_id;

  SELECT COUNT(*) INTO conflict_count
  FROM bookings b
  JOIN shifts s ON s.id = b.shift_id
  WHERE b.seat_id = NEW.seat_id
    AND b.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    AND b.status = 'Active'
    AND daterange(b.start_date, b.end_date, '[]') && daterange(NEW.start_date, NEW.end_date, '[]')
    AND (
      -- Normal vs Midnight-crossing shift time overlap check
      (
        (CASE WHEN s.end_time > s.start_time THEN int4range(EXTRACT(EPOCH FROM s.start_time)::int/60, EXTRACT(EPOCH FROM s.end_time)::int/60)
              ELSE int4range(EXTRACT(EPOCH FROM s.start_time)::int/60, 1440) END)
        &&
        (CASE WHEN new_end > new_start THEN int4range(EXTRACT(EPOCH FROM new_start)::int/60, EXTRACT(EPOCH FROM new_end)::int/60)
              ELSE int4range(EXTRACT(EPOCH FROM new_start)::int/60, 1440) END)
      )
      OR (s.end_time <= s.start_time AND int4range(0, EXTRACT(EPOCH FROM s.end_time)::int/60) &&
          (CASE WHEN new_end > new_start THEN int4range(EXTRACT(EPOCH FROM new_start)::int/60, EXTRACT(EPOCH FROM new_end)::int/60)
                ELSE int4range(0, EXTRACT(EPOCH FROM new_end)::int/60) END))
      OR (new_end <= new_start AND int4range(0, EXTRACT(EPOCH FROM new_end)::int/60) &&
          (CASE WHEN s.end_time > s.start_time THEN int4range(EXTRACT(EPOCH FROM s.start_time)::int/60, EXTRACT(EPOCH FROM s.end_time)::int/60)
                ELSE int4range(0, EXTRACT(EPOCH FROM s.end_time)::int/60) END))
    );

  IF conflict_count > 0 THEN
    RAISE EXCEPTION 'Booking conflict: Seat already has an overlapping active shift in this date range.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_booking_overlap
BEFORE INSERT OR UPDATE ON bookings
FOR EACH ROW EXECUTE FUNCTION prevent_booking_overlap();

-- ENABLE ROW LEVEL SECURITY (MULTI-OWNER ISOLATION)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE libraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE floors ENABLE ROW LEVEL SECURITY;
ALTER TABLE seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES
CREATE POLICY "Users manage own profile" ON profiles
  FOR ALL USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "Owners manage own libraries" ON libraries
  FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners manage own floors" ON floors
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own seats" ON seats
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own shifts" ON shifts
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own students" ON students
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own bookings" ON bookings
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own payments" ON payments
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own attendance" ON attendance
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own notifications" ON notifications
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));

CREATE POLICY "Owners manage own activity logs" ON activity_logs
  FOR ALL USING (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()))
  WITH CHECK (library_id IN (SELECT id FROM libraries WHERE owner_id = auth.uid()));