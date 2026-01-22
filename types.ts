
export enum BillStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
  NOT_APPLICABLE = 'NOT_APPLICABLE'
}

export enum FeeComponentCode {
  MAKAN = 'MAKAN',
  SPP = 'SPP',
  TABUNGAN = 'TABUNGAN'
}

export interface Student {
  id: string;
  nis: string;
  nama: string;
  kelas: string;
  status_aktif: boolean;
  ikut_makan: boolean;
  ikut_spp: boolean;
  ikut_tabungan: boolean;
  created_at: string;
}

export interface FeeComponent {
  id: string;
  code: FeeComponentCode;
  name: string;
  default_amount: number;
  is_active: boolean;
}

export interface MonthlyBill {
  id: string;
  student_id: string;
  period: string; // YYYY-MM-01 format
}

export interface BillItem {
  id: string;
  monthly_bill_id: string;
  fee_component_id: string;
  applicable: boolean;
  amount_due: number;
  status: BillStatus;
  paid_at: string | null;
  paid_amount: number | null;
  payment_method: string | null;
  note: string | null;
}

export interface AppData {
  students: Student[];
  feeComponents: FeeComponent[];
  monthlyBills: MonthlyBill[];
  billItems: BillItem[];
}
