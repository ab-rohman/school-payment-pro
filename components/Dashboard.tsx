
import React, { useMemo } from 'react';
import { AppData, BillStatus } from '../types';
import { generateBillsForPeriod } from '../services/storageService';

interface DashboardProps {
  data: AppData;
  period: string;
}

const Dashboard: React.FC<DashboardProps> = ({ data, period }) => {
  // Ensure bills exist for stats
  const processedData = useMemo(() => generateBillsForPeriod(data, period), [data, period]);

  const stats = useMemo(() => {
    const activeStudents = processedData.students.filter(s => s.status_aktif).length;
    
    const billsForPeriod = processedData.monthlyBills.filter(b => b.period === period);
    const billIds = billsForPeriod.map(b => b.id);
    
    const relevantItems = processedData.billItems.filter(i => billIds.includes(i.monthly_bill_id) && i.applicable);
    
    const totalTagihan = relevantItems.reduce((acc, curr) => acc + curr.amount_due, 0);
    const totalDibayar = relevantItems.filter(i => i.status === BillStatus.PAID)
                                     .reduce((acc, curr) => acc + (curr.paid_amount || 0), 0);
    const totalTunggakan = totalTagihan - totalDibayar;

    return { activeStudents, totalTagihan, totalDibayar, totalTunggakan };
  }, [processedData, period]);

  const formatIDR = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
              <i className="fas fa-users text-xl"></i>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Siswa Aktif</p>
              <p className="text-2xl font-bold">{stats.activeStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
              <i className="fas fa-file-invoice text-xl"></i>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Tagihan Bulan Ini</p>
              <p className="text-2xl font-bold">{formatIDR(stats.totalTagihan)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-xl">
              <i className="fas fa-check-circle text-xl"></i>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Sudah Dibayar</p>
              <p className="text-2xl font-bold">{formatIDR(stats.totalDibayar)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
              <i className="fas fa-exclamation-triangle text-xl"></i>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Tunggakan</p>
              <p className="text-2xl font-bold text-rose-600">{formatIDR(stats.totalTunggakan)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <h3 className="text-lg font-bold mb-6">Status Pembayaran Periode {new Date(period).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h3>
        <div className="w-full bg-slate-100 rounded-full h-4 mb-4 overflow-hidden flex">
          <div 
            className="bg-green-500 h-full transition-all duration-1000" 
            style={{ width: `${(stats.totalDibayar / (stats.totalTagihan || 1)) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-green-600 font-medium">Terbayar: {Math.round((stats.totalDibayar / (stats.totalTagihan || 1)) * 100)}%</span>
          <span className="text-rose-600 font-medium">Tunggakan: {Math.round((stats.totalTunggakan / (stats.totalTagihan || 1)) * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
