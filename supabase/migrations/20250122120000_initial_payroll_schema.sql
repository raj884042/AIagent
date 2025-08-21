/*
# Payroll Management System - Initial Schema
Complete database setup for Malviya Academy Coaching Center payroll management

## Query Description:
This migration creates the foundation for a comprehensive payroll management system.
It establishes user profiles, employee records, salary structures, and payroll calculations.
All tables include proper relationships and security policies for multi-role access.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "High"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- profiles: User account information and roles
- employees: Employee master data and salary structure
- salary_components: Configurable salary elements
- payroll_records: Monthly salary calculations and payments
- leave_requests: Employee leave management

## Security Implications:
- RLS Status: Enabled on all tables
- Policy Changes: Yes
- Auth Requirements: Supabase Auth integration with role-based access

## Performance Impact:
- Indexes: Added on foreign keys and frequently queried columns
- Triggers: None initially
- Estimated Impact: Minimal for initial setup
*/

-- Enable RLS
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create enum types
CREATE TYPE user_role AS ENUM ('hr_manager', 'employee', 'admin');
CREATE TYPE employment_status AS ENUM ('active', 'inactive', 'terminated');
CREATE TYPE leave_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE payroll_status AS ENUM ('draft', 'processed', 'paid');

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    role user_role DEFAULT 'employee',
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Employees table
CREATE TABLE IF NOT EXISTS employees (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    employee_id VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(15),
    department VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    joining_date DATE NOT NULL,
    employment_status employment_status DEFAULT 'active',
    basic_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
    hra_percentage DECIMAL(5,2) DEFAULT 20.00,
    travel_allowance DECIMAL(10,2) DEFAULT 0,
    other_allowances DECIMAL(10,2) DEFAULT 0,
    overtime_rate_per_hour DECIMAL(8,2) DEFAULT 0,
    pf_deduction_percentage DECIMAL(5,2) DEFAULT 12.00,
    tax_deduction DECIMAL(10,2) DEFAULT 0,
    other_deductions DECIMAL(10,2) DEFAULT 0,
    bank_account_number VARCHAR(20),
    bank_name VARCHAR(100),
    ifsc_code VARCHAR(11),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Salary components table (for flexible salary structure)
CREATE TABLE IF NOT EXISTS salary_components (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    component_name VARCHAR(100) NOT NULL,
    component_type VARCHAR(20) CHECK (component_type IN ('allowance', 'deduction')),
    is_percentage BOOLEAN DEFAULT FALSE,
    default_value DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Employee salary components (many-to-many relationship)
CREATE TABLE IF NOT EXISTS employee_salary_components (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    component_id UUID REFERENCES salary_components(id) ON DELETE CASCADE,
    value DECIMAL(10,2) NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(employee_id, component_id)
);

-- Payroll records table
CREATE TABLE IF NOT EXISTS payroll_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    pay_period_start DATE NOT NULL,
    pay_period_end DATE NOT NULL,
    basic_salary DECIMAL(12,2) NOT NULL,
    hra_amount DECIMAL(10,2) DEFAULT 0,
    travel_allowance DECIMAL(10,2) DEFAULT 0,
    other_allowances DECIMAL(10,2) DEFAULT 0,
    overtime_hours DECIMAL(6,2) DEFAULT 0,
    overtime_amount DECIMAL(10,2) DEFAULT 0,
    gross_salary DECIMAL(12,2) NOT NULL,
    pf_deduction DECIMAL(10,2) DEFAULT 0,
    tax_deduction DECIMAL(10,2) DEFAULT 0,
    other_deductions DECIMAL(10,2) DEFAULT 0,
    total_deductions DECIMAL(12,2) DEFAULT 0,
    net_salary DECIMAL(12,2) NOT NULL,
    status payroll_status DEFAULT 'draft',
    processed_by UUID REFERENCES profiles(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    payment_date DATE,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Leave requests table
CREATE TABLE IF NOT EXISTS leave_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    leave_type VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    reason TEXT,
    status leave_status DEFAULT 'pending',
    approved_by UUID REFERENCES profiles(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    check_in_time TIME,
    check_out_time TIME,
    total_hours DECIMAL(4,2) DEFAULT 0,
    overtime_hours DECIMAL(4,2) DEFAULT 0,
    is_present BOOLEAN DEFAULT FALSE,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(employee_id, date)
);

-- Create indexes for better performance
CREATE INDEX idx_employees_user_id ON employees(user_id);
CREATE INDEX idx_employees_employee_id ON employees(employee_id);
CREATE INDEX idx_employees_department ON employees(department);
CREATE INDEX idx_payroll_records_employee_id ON payroll_records(employee_id);
CREATE INDEX idx_payroll_records_pay_period ON payroll_records(pay_period_start, pay_period_end);
CREATE INDEX idx_leave_requests_employee_id ON leave_requests(employee_id);
CREATE INDEX idx_attendance_employee_date ON attendance(employee_id, date);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_salary_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "HR managers can view all profiles" ON profiles FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role IN ('hr_manager', 'admin')
    )
);

-- RLS Policies for employees
CREATE POLICY "HR managers can manage all employees" ON employees FOR ALL USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role IN ('hr_manager', 'admin')
    )
);
CREATE POLICY "Employees can view own record" ON employees FOR SELECT USING (user_id = auth.uid());

-- RLS Policies for salary_components
CREATE POLICY "HR managers can manage salary components" ON salary_components FOR ALL USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role IN ('hr_manager', 'admin')
    )
);
CREATE POLICY "Employees can view salary components" ON salary_components FOR SELECT USING (true);

-- RLS Policies for employee_salary_components
CREATE POLICY "HR managers can manage employee salary components" ON employee_salary_components FOR ALL USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role IN ('hr_manager', 'admin')
    )
);
CREATE POLICY "Employees can view own salary components" ON employee_salary_components FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM employees 
        WHERE id = employee_id AND user_id = auth.uid()
    )
);

-- RLS Policies for payroll_records
CREATE POLICY "HR managers can manage all payroll records" ON payroll_records FOR ALL USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role IN ('hr_manager', 'admin')
    )
);
CREATE POLICY "Employees can view own payroll records" ON payroll_records FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM employees 
        WHERE id = employee_id AND user_id = auth.uid()
    )
);

-- RLS Policies for leave_requests
CREATE POLICY "HR managers can manage all leave requests" ON leave_requests FOR ALL USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role IN ('hr_manager', 'admin')
    )
);
CREATE POLICY "Employees can manage own leave requests" ON leave_requests FOR ALL USING (
    EXISTS (
        SELECT 1 FROM employees 
        WHERE id = employee_id AND user_id = auth.uid()
    )
);

-- RLS Policies for attendance
CREATE POLICY "HR managers can manage all attendance" ON attendance FOR ALL USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND role IN ('hr_manager', 'admin')
    )
);
CREATE POLICY "Employees can view own attendance" ON attendance FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM employees 
        WHERE id = employee_id AND user_id = auth.uid()
    )
);

-- Insert default salary components
INSERT INTO salary_components (component_name, component_type, is_percentage, default_value) VALUES
('House Rent Allowance (HRA)', 'allowance', TRUE, 20.00),
('Travel Allowance', 'allowance', FALSE, 2000.00),
('Medical Allowance', 'allowance', FALSE, 1500.00),
('Performance Bonus', 'allowance', FALSE, 0.00),
('Provident Fund (PF)', 'deduction', TRUE, 12.00),
('Professional Tax', 'deduction', FALSE, 200.00),
('Income Tax (TDS)', 'deduction', FALSE, 0.00);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 'employee');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payroll_records_updated_at BEFORE UPDATE ON payroll_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_leave_requests_updated_at BEFORE UPDATE ON leave_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
