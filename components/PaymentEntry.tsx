
import React, { useState, useMemo } from 'react';
import { AppData, BillStatus, BillItem, Student, MonthlyBill, FeeComponentCode } from '../types';
import { generateBillsForPeriod } from '../services/storageService';

interface PaymentEntryProps {
  data: AppData;
  period: string;
  onUpdate: (data: AppData) => void;
}

const PaymentEntry: React.FC<PaymentEntryProps> = ({ data, period, onUpdate }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [overrideAmount, setOverrideAmount] = useState<{[key: string]: number}>({});
  const [notes, setNotes] = useState<{[key: string]: string}>({});

  // Ensure bills exist
  const processedData = useMemo(() => generateBillsForPeriod(data, period), [data, period]);

  const selectedStudent = useMemo(() => 
    processedData.students.find(s => s.id === selectedStudentId), 
    [processedData, selectedStudentId]
  );

  const currentBill = useMemo(() => 
    processedData.monthlyBills.find(b => b.student_id === selectedStudentId && b.period === period),
    [processedData, selectedStudentId, period]
  );

  const billItems = useMemo(() => 
    currentBill ? processedData.billItems.filter(i => i.monthly_bill_id === currentBill.id) : [],
    [processedData, currentBill]
  );

  const handlePay = (itemId: string) => {
    const item = processedData.billItems.find(i => i.id === itemId);
    if (!item) return;

    const amount = overrideAmount[itemId] || item.amount_due;
    const note = notes[itemId] || '';

    const newData = { ...processedData };
    newData.billItems = newData.billItems.map(i => i.id === itemId ? {
      ...i,
      status: BillStatus.PAID,
      paid_at: new Date().toISOString(),
      paid_amount: amount,
      note: note,
      payment_method: 'CASH'
    } : i);

    onUpdate(newData);
    alert('Pembayaran berhasil dicatat!');
  };

  const handlePayAll = () => {
    if (!currentBill) return;

    const newData = { ...processedData };
    newData.billItems = newData.billItems.map(i => {
      if (i.monthly_bill_id === currentBill.id && i.status === BillStatus.UNPAID) {
        return {
          ...i,
          status: BillStatus.PAID,
          paid_at: new Date().toISOString(),
          paid_amount: i.amount_due,
          payment_method: 'CASH'
        };
      }
      return i;
    });

    onUpdate(newData);
    alert('Semua tagihan aktif telah ditandai Lunas!');
  };

  const formatIDR = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Sidebar List */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b bg-slate-50">
            <h4 className="font-bold text-slate-700">Pilih Siswa</h4>
            <p className="text-xs text-slate-400">Hanya menampilkan siswa aktif</p>
          </div>
          <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-50">
            {processedData.students.filter(s => s.status_aktif).map(student => (
              <button
                key={student.id}
                onClick={() => setSelectedStudentId(student.id)}
                className={`w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-center justify-between ${selectedStudentId === student.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''}`}
              >
                <div>
                  <p className={`font-bold text-sm ${selectedStudentId === student.id ? 'text-blue-700' : 'text-slate-800'}`}>{student.nama}</p>
                  <p className="text-xs text-slate-400">{student.nis} • Kelas {student.kelas}</p>
                </div>
                <i className={`fas fa-chevron-right text-xs ${selectedStudentId === student.id ? 'text-blue-600' : 'text-slate-300'}`}></i>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Form */}
      <div className="lg:col-span-2">
        {selectedStudent ? (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800">{selectedStudent.nama}</h3>
                  <p className="text-slate-500">Tagihan Periode: <span className="font-bold text-slate-700">{new Date(period).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</span></p>
                </div>
                <button 
                  onClick={handlePayAll}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md shadow-emerald-100 transition-all"
                >
                  <i className="fas fa-check-double mr-2"></i> Lunas Semua Komponen
                </button>
              </div>

              <div className="space-y-4">
                {billItems.map(item => {
                  const comp = processedData.feeComponents.find(c => c.id === item.fee_component_id);
                  const isPaid = item.status === BillStatus.PAID;
                  const isNotApplicable = item.status === BillStatus.NOT_APPLICABLE;

                  return (
                    <div key={item.id} className={`p-5 border rounded-2xl transition-all ${isNotApplicable ? 'bg-slate-50 border-slate-100 opacity-60' : isPaid ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'}`}>
                      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isPaid ? 'bg-green-200 text-green-800' : isNotApplicable ? 'bg-slate-200 text-slate-600' : 'bg-blue-100 text-blue-700'}`}>
                              {comp?.code}
                            </span>
                            <h5 className="font-bold text-slate-700">{comp?.name}</h5>
                          </div>
                          <p className="text-lg font-bold text-slate-900">{formatIDR(item.amount_due)}</p>
                          {isPaid && (
                            <p className="text-xs text-green-600 mt-1">
                              <i className="fas fa-check-circle mr-1"></i> Dibayar pada {new Date(item.paid_at!).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          )}
                        </div>

                        {!isPaid && !isNotApplicable && (
                          <div className="flex flex-col md:flex-row items-end gap-3 w-full md:w-auto">
                            <div className="space-y-1 w-full md:w-32">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Override Nominal</label>
                              <input 
                                type="number" 
                                placeholder="Opsional"
                                className="w-full text-sm border p-2 rounded bg-slate-50 outline-none focus:ring-1 focus:ring-blue-500"
                                onChange={(e) => setOverrideAmount({...overrideAmount, [item.id]: parseInt(e.target.value)})}
                              />
                            </div>
                            <button 
                              onClick={() => handlePay(item.id)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold text-sm w-full md:w-auto shadow-lg shadow-blue-100"
                            >
                              Bayar Sekarang
                            </button>
                          </div>
                        )}

                        {isNotApplicable && (
                          <span className="text-xs font-bold text-slate-400 italic">Tidak Berlaku</span>
                        )}

                        {isPaid && (
                          <div className="text-green-600 text-center">
                            <i className="fas fa-check-circle text-3xl"></i>
                            <p className="text-[10px] font-bold mt-1 uppercase">Lunas</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-xl flex items-center gap-6 overflow-hidden relative">
              <i className="fas fa-info-circle text-4xl opacity-20 absolute -right-2 -bottom-2 transform rotate-12"></i>
              <div className="z-10">
                <h4 className="font-bold mb-1">Butuh Kwitansi?</h4>
                <p className="text-sm text-indigo-100">Setelah pembayaran diverifikasi, sistem akan mencatat user pencatat (Admin) dan waktu transaksi secara otomatis untuk keperluan audit.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-center">
            <i className="fas fa-user-check text-6xl mb-4 opacity-20"></i>
            <h4 className="text-xl font-bold text-slate-600">Pilih Siswa Terlebih Dahulu</h4>
            <p className="max-w-xs mt-2 text-sm">Gunakan daftar di sebelah kiri untuk memilih siswa yang akan melakukan pembayaran periode ini.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentEntry;
