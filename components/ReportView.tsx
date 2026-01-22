
import React, { useMemo, useState } from 'react';
import { AppData, BillStatus, Student, FeeComponentCode } from '../types';
import { CLASSES } from '../constants';
import { generateBillsForPeriod } from '../services/storageService';

interface ReportViewProps {
  data: AppData;
  period: string;
}

const ReportView: React.FC<ReportViewProps> = ({ data, period }) => {
  const [filterClass, setFilterClass] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'HAVE_DEBT' | 'LUNAS'>('ALL');

  const processedData = useMemo(() => generateBillsForPeriod(data, period), [data, period]);

  const reportData = useMemo(() => {
    const billsForPeriod = processedData.monthlyBills.filter(b => b.period === period);
    
    return processedData.students
      .filter(s => s.status_aktif)
      .filter(s => filterClass === 'ALL' || s.kelas === filterClass)
      .map(student => {
        const bill = billsForPeriod.find(b => b.student_id === student.id);
        const items = bill ? processedData.billItems.filter(i => i.monthly_bill_id === bill.id) : [];
        
        const relevantItems = items.filter(i => i.applicable);
        const totalDue = relevantItems.reduce((acc, curr) => acc + curr.amount_due, 0);
        const totalPaid = relevantItems.filter(i => i.status === BillStatus.PAID)
                                      .reduce((acc, curr) => acc + (curr.paid_amount || 0), 0);
        const debt = totalDue - totalPaid;

        return {
          student,
          items,
          totalDue,
          totalPaid,
          debt,
          isLunas: debt === 0
        };
      })
      .filter(row => {
        if (filterStatus === 'ALL') return true;
        if (filterStatus === 'HAVE_DEBT') return row.debt > 0;
        if (filterStatus === 'LUNAS') return row.debt === 0;
        return true;
      });
  }, [processedData, period, filterClass, filterStatus]);

  const exportCSV = () => {
    const headers = ['NIS', 'Nama', 'Kelas', 'Tagihan', 'Dibayar', 'Tunggakan', 'Status'];
    const rows = reportData.map(r => [
      r.student.nis,
      r.student.nama,
      r.student.kelas,
      r.totalDue,
      r.totalPaid,
      r.debt,
      r.isLunas ? 'LUNAS' : 'BELUM LUNAS'
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `rekap-tunggakan-${period.substring(0, 7)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatIDR = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-center gap-6">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase">Filter Kelas</label>
          <select 
            className="block w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={filterClass}
            onChange={e => setFilterClass(e.target.value)}
          >
            <option value="ALL">Semua Kelas</option>
            {CLASSES.map(c => <option key={c} value={c}>Kelas {c}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase">Status Pembayaran</label>
          <select 
            className="block w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as any)}
          >
            <option value="ALL">Semua Status</option>
            <option value="HAVE_DEBT">Memiliki Tunggakan</option>
            <option value="LUNAS">Sudah Lunas</option>
          </select>
        </div>

        <div className="ml-auto">
          <button 
            onClick={exportCSV}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"
          >
            <i className="fas fa-file-export"></i> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">NIS</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Siswa</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Detail Komponen</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm text-right">Total Tagihan</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm text-right">Sudah Dibayar</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm text-right">Tunggakan</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {reportData.map(({ student, items, totalDue, totalPaid, debt, isLunas }) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-xs font-mono text-slate-400">{student.nis}</td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">{student.nama}</p>
                    <p className="text-[10px] text-slate-400">Kelas {student.kelas}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1.5">
                      {items.map(i => {
                        const comp = processedData.feeComponents.find(c => c.id === i.fee_component_id);
                        let dotColor = 'bg-slate-300';
                        if (i.status === BillStatus.PAID) dotColor = 'bg-green-500';
                        if (i.status === BillStatus.UNPAID) dotColor = 'bg-rose-500';
                        if (i.status === BillStatus.NOT_APPLICABLE) dotColor = 'bg-slate-200';

                        return (
                          <div key={i.id} className="flex items-center gap-1 bg-slate-100 rounded px-1.5 py-0.5" title={`${comp?.name}: ${i.status}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></div>
                            <span className="text-[9px] font-bold text-slate-600 uppercase">{comp?.code.substring(0, 1)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-medium text-slate-600">{formatIDR(totalDue)}</td>
                  <td className="px-6 py-4 text-sm text-right font-medium text-green-600">{formatIDR(totalPaid)}</td>
                  <td className="px-6 py-4 text-sm text-right font-bold text-rose-600">{formatIDR(debt)}</td>
                  <td className="px-6 py-4 text-center">
                    {isLunas ? (
                      <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase">Lunas</span>
                    ) : (
                      <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase">Belum</span>
                    )}
                  </td>
                </tr>
              ))}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <i className="fas fa-folder-open text-4xl mb-3 opacity-20"></i>
                    <p>Tidak ada data siswa untuk filter ini.</p>
                  </td>
                </tr>
              )}
            </tbody>
            {reportData.length > 0 && (
              <tfoot className="bg-slate-50 border-t-2 border-slate-100">
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-right font-bold text-slate-600">TOTAL OUTSTANDING KELAS:</td>
                  <td className="px-6 py-4 text-right font-extrabold text-rose-600 text-lg">
                    {formatIDR(reportData.reduce((acc, curr) => acc + curr.debt, 0))}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportView;
