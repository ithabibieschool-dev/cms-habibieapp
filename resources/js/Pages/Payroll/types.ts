export interface PayrollConfig {
    id?: number;
    employee_id: number;
    base_salary: number;
    teaching_rate_per_hour: number;
    transport_allowance: number;
    meal_allowance: number;
    position_allowance: number;
    other_allowance: number;
    late_deduction_per_day: number;
    absent_deduction_per_day: number;
    bpjs_or_tax_deduction: number;
    bank_name: string | null;
    bank_account_number: string | null;
    bank_account_holder: string | null;
}

export interface EmployeeItem {
    id: number;
    nip: string | null;
    name: string;
    type: string;
    employment_status: string;
    payroll_config?: PayrollConfig | null;
}

export interface PayrollSlipItem {
    id: number;
    payroll_run_id: number;
    employee_id: number;
    slip_number: string;
    present_days: number;
    late_days: number;
    absent_days: number;
    leave_days: number;
    teaching_hours: number;
    base_salary: number;
    teaching_rate_per_hour: number;
    teaching_honor_amount: number;
    transport_allowance: number;
    meal_allowance: number;
    position_allowance: number;
    other_allowance: number;
    performance_bonus: number;
    bonus_notes: string | null;
    gross_amount: number;
    late_deduction: number;
    absent_deduction: number;
    cash_advance_deduction: number;
    bpjs_or_tax_deduction: number;
    other_deduction: number;
    deduction_notes: string | null;
    total_deduction: number;
    net_amount: number;
    status: 'draft' | 'published' | 'paid';
    employee?: EmployeeItem;
    payroll_run?: {
        id: number;
        period_code: string;
        month: number;
        year: number;
        status: 'draft' | 'published' | 'paid';
        paid_at: string | null;
    };
}

export interface PayrollRunItem {
    id: number;
    period_code: string;
    month: number;
    year: number;
    period_start_date: string;
    period_end_date: string;
    status: 'draft' | 'published' | 'paid';
    total_employees: number;
    total_gross_amount: number;
    total_deduction_amount: number;
    total_net_amount: number;
    cash_account_id: number | null;
    expense_category_id: number | null;
    cash_transaction_id: number | null;
    paid_at: string | null;
    notes: string | null;
    slips?: PayrollSlipItem[];
    cash_account?: { id: number; name: string } | null;
    expense_category?: { id: number; code: string; name: string } | null;
    cash_transaction?: { id: number; transaction_number: string } | null;
}

export interface CashAdvanceItem {
    id: number;
    employee_id: number;
    advance_date: string;
    amount: number;
    remaining_amount: number;
    monthly_deduction: number;
    status: 'active' | 'paid_off' | 'cancelled';
    notes: string | null;
    employee?: EmployeeItem;
}

export interface CashAccountOption {
    id: number;
    name: string;
    type: string;
    current_balance: number;
}

export interface ExpenseCategoryOption {
    id: number;
    code: string;
    name: string;
    type: string;
    default_cash_account_id: number | null;
}

export interface PayrollStats {
    total_active_employees: number;
    configured_employees: number;
    active_cash_advance_total: number;
    latest_net_payroll: number;
}

export interface PayrollIndexProps {
    canManage: boolean;
    runs: PayrollRunItem[];
    activeRun: PayrollRunItem | null;
    employees: EmployeeItem[];
    cashAdvances: CashAdvanceItem[];
    cashAccounts: CashAccountOption[];
    expenseCategories: ExpenseCategoryOption[];
    payrollSettings?: {
        cash_account_id: number | null;
        expense_category_id: number | null;
    };
    mySlips: PayrollSlipItem[];
    stats: PayrollStats;
}

export const MONTH_LABELS: Record<number, string> = {
    1: 'Januari',
    2: 'Februari',
    3: 'Maret',
    4: 'April',
    5: 'Mei',
    6: 'Juni',
    7: 'Juli',
    8: 'Agustus',
    9: 'September',
    10: 'Oktober',
    11: 'November',
    12: 'Desember',
};
