import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          phone: string | null
          role: 'hr_manager' | 'employee' | 'admin'
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          phone?: string | null
          role?: 'hr_manager' | 'employee' | 'admin'
          avatar_url?: string | null
        }
        Update: {
          email?: string
          full_name?: string
          phone?: string | null
          role?: 'hr_manager' | 'employee' | 'admin'
          avatar_url?: string | null
        }
      }
      employees: {
        Row: {
          id: string
          user_id: string | null
          employee_id: string
          full_name: string
          email: string
          phone: string | null
          department: string
          position: string
          joining_date: string
          employment_status: 'active' | 'inactive' | 'terminated'
          basic_salary: number
          hra_percentage: number
          travel_allowance: number
          other_allowances: number
          overtime_rate_per_hour: number
          pf_deduction_percentage: number
          tax_deduction: number
          other_deductions: number
          bank_account_number: string | null
          bank_name: string | null
          ifsc_code: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id?: string | null
          employee_id: string
          full_name: string
          email: string
          phone?: string | null
          department: string
          position: string
          joining_date: string
          employment_status?: 'active' | 'inactive' | 'terminated'
          basic_salary: number
          hra_percentage?: number
          travel_allowance?: number
          other_allowances?: number
          overtime_rate_per_hour?: number
          pf_deduction_percentage?: number
          tax_deduction?: number
          other_deductions?: number
          bank_account_number?: string | null
          bank_name?: string | null
          ifsc_code?: string | null
        }
        Update: {
          user_id?: string | null
          employee_id?: string
          full_name?: string
          email?: string
          phone?: string | null
          department?: string
          position?: string
          joining_date?: string
          employment_status?: 'active' | 'inactive' | 'terminated'
          basic_salary?: number
          hra_percentage?: number
          travel_allowance?: number
          other_allowances?: number
          overtime_rate_per_hour?: number
          pf_deduction_percentage?: number
          tax_deduction?: number
          other_deductions?: number
          bank_account_number?: string | null
          bank_name?: string | null
          ifsc_code?: string | null
        }
      }
      payroll_records: {
        Row: {
          id: string
          employee_id: string
          pay_period_start: string
          pay_period_end: string
          basic_salary: number
          hra_amount: number
          travel_allowance: number
          other_allowances: number
          overtime_hours: number
          overtime_amount: number
          gross_salary: number
          pf_deduction: number
          tax_deduction: number
          other_deductions: number
          total_deductions: number
          net_salary: number
          status: 'draft' | 'processed' | 'paid'
          processed_by: string | null
          processed_at: string | null
          payment_date: string | null
          remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          employee_id: string
          pay_period_start: string
          pay_period_end: string
          basic_salary: number
          hra_amount?: number
          travel_allowance?: number
          other_allowances?: number
          overtime_hours?: number
          overtime_amount?: number
          gross_salary: number
          pf_deduction?: number
          tax_deduction?: number
          other_deductions?: number
          total_deductions?: number
          net_salary: number
          status?: 'draft' | 'processed' | 'paid'
          processed_by?: string | null
          processed_at?: string | null
          payment_date?: string | null
          remarks?: string | null
        }
        Update: {
          employee_id?: string
          pay_period_start?: string
          pay_period_end?: string
          basic_salary?: number
          hra_amount?: number
          travel_allowance?: number
          other_allowances?: number
          overtime_hours?: number
          overtime_amount?: number
          gross_salary?: number
          pf_deduction?: number
          tax_deduction?: number
          other_deductions?: number
          total_deductions?: number
          net_salary?: number
          status?: 'draft' | 'processed' | 'paid'
          processed_by?: string | null
          processed_at?: string | null
          payment_date?: string | null
          remarks?: string | null
        }
      }
    }
  }
}
