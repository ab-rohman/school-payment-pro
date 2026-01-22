
import { AppData, Student, MonthlyBill, BillItem, BillStatus, FeeComponentCode } from '../types';
import { STORAGE_KEY, DEFAULT_COMPONENTS, INITIAL_STUDENTS } from '../constants';

export const initStorage = (): AppData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);

  const initialData: AppData = {
    students: INITIAL_STUDENTS,
    feeComponents: DEFAULT_COMPONENTS,
    monthlyBills: [],
    billItems: []
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
  return initialData;
};

export const saveData = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const generateBillsForPeriod = (data: AppData, period: string): AppData => {
  const updatedData = { ...data };
  const activeStudents = updatedData.students.filter(s => s.status_aktif);

  activeStudents.forEach(student => {
    // Check if bill exists for this period
    let bill = updatedData.monthlyBills.find(b => b.student_id === student.id && b.period === period);
    
    if (!bill) {
      bill = {
        id: crypto.randomUUID(),
        student_id: student.id,
        period: period
      };
      updatedData.monthlyBills.push(bill);

      // Create bill items based on student preferences
      updatedData.feeComponents.forEach(component => {
        let applicable = false;
        if (component.code === FeeComponentCode.MAKAN) applicable = student.ikut_makan;
        if (component.code === FeeComponentCode.SPP) applicable = student.ikut_spp;
        if (component.code === FeeComponentCode.TABUNGAN) applicable = student.ikut_tabungan;

        const billItem: BillItem = {
          id: crypto.randomUUID(),
          monthly_bill_id: bill!.id,
          fee_component_id: component.id,
          applicable: applicable,
          amount_due: component.default_amount,
          status: applicable ? BillStatus.UNPAID : BillStatus.NOT_APPLICABLE,
          paid_at: null,
          paid_amount: null,
          payment_method: null,
          note: null
        };
        updatedData.billItems.push(billItem);
      });
    }
  });

  saveData(updatedData);
  return updatedData;
};
