
import React, { useState } from 'react';
import { AppData, Student, BillStatus } from '../types';
import { CLASSES } from '../constants';

interface StudentListProps {
  data: AppData;
  onUpdate: (data: AppData) => void;
}

const StudentList: React.FC<StudentListProps> = ({ data, onUpdate }) => {
  const [isEditing, setIsEditing] = useState<string | 'new' | null>(null);
  const [viewHistoryId, setViewHistoryId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Student>>({});

  const handleEdit = (student: Student) => {
    setFormData(student);
    setIsEditing(student.id);
  };

  const handleCreate = () => {
    setFormData({
      nis: '',
      nama: '',
      kelas: CLASSES[0],
      status_aktif: true,
      ikut_makan: true,
      ikut_spp: true,
      ikut_tabungan: true,
    });
    setIsEditing('new');
  };

  const handleSave = () => {
    if (!formData.nis || !formData.nama) {
      alert('NIS dan Nama wajib diisi');
      return;
    }

    const newData = { ...data };
    if (isEditing === 'new') {
      const existing = data.students.find(s => s.nis === formData.nis);
      if (existing) {
        alert('NIS sudah terdaftar');
        return;
      }
      const newStudent: Student = {
        ...formData as Student,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      };
      newData.students = [...newData.students, newStudent];
    } else {
      newData.students = newData.students.map(s => s.id === isEditing ? { ...s, ...formData } as Student : s);
    }

    onUpdate(newData);
    setIsEditing(null);
  };

  const toggleStatus = (id: string) => {
    const newData = { ...data };
    newData.students = newData.students.map(s => s.id === id ? { ...s, status_aktif: !s.status_aktif } : s);
    onUpdate(newData);
  };

  const getStudentHistory = (studentId: string) => {
    const bills = data.monthlyBills.filter(b => b.student_id === studentId);
    return bills.map(b => ({
      period: b.period,
      items: data.billItems.filter(i => i.monthly_bill_id === b.id)
    })).sort((a, b) => b.period.localeCompare(a.period));
  };

  const formatIDR = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Daftar Siswa</h3>
        <button 
          onClick={handleCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors"
        >
          <i className="fas fa-plus"></i> Tambah Siswa
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">NIS</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Nama Lengkap</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Kelas</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Komponen</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Status</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.students.map(student => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-600">{student.nis}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-800">{student.nama}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <span className="px-2 py-1 bg-slate-100 rounded text-xs font-bold">{student.kelas}</span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-1">
                    {student.ikut_makan && <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100">MAKAN</span>}
                    {student.ikut_spp && <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded border border-indigo-100">SPP</span>}
                    {student.ikut_tabungan && <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded border border-emerald-100">TABUNGAN</span>}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button 
                      onClick={() => toggleStatus(student.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold ${student.status_aktif ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-500'}`}
                    >
                      {student.status_aktif ? 'Aktif' : 'Non-Aktif'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-sm text-center space-x-2">
                    <button 
                      onClick={() => setViewHistoryId(student.id)}
                      className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-colors"
                      title="Riwayat Pembayaran"
                    >
                      <i className="fas fa-history"></i>
                    </button>
                    <button 
                      onClick={() => handleEdit(student)}
                      className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors"
                      title="Edit Siswa"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* History Modal */}
      {viewHistoryId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
             <div className="p-6 border-b flex justify-between items-center bg-emerald-600 text-white">
              <div>
                <h4 className="text-lg font-bold">Riwayat Pembayaran</h4>
                <p className="text-xs opacity-90">{data.students.find(s => s.id === viewHistoryId)?.nama}</p>
              </div>
              <button onClick={() => setViewHistoryId(null)} className="hover:text-slate-200">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              {getStudentHistory(viewHistoryId).length > 0 ? (
                getStudentHistory(viewHistoryId).map((entry, idx) => (
                  <div key={idx} className="border-l-4 border-slate-200 pl-4 py-1">
                    <h5 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
                      <i className="fas fa-calendar-alt text-slate-400"></i>
                      {new Date(entry.period).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                    </h5>
                    <div className="space-y-2">
                      {entry.items.map(item => {
                        const comp = data.feeComponents.find(c => c.id === item.fee_component_id);
                        return (
                          <div key={item.id} className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded">
                            <span className="font-medium text-slate-600">{comp?.name}</span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono">{formatIDR(item.amount_due)}</span>
                              {item.status === BillStatus.PAID ? (
                                <span className="text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full uppercase">Lunas</span>
                              ) : item.status === BillStatus.NOT_APPLICABLE ? (
                                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">N/A</span>
                              ) : (
                                <span className="text-[10px] font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full uppercase">Tunggakan</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <i className="fas fa-receipt text-4xl mb-3 opacity-20"></i>
                  <p>Belum ada riwayat tagihan atau pembayaran.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit/Create Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h4 className="text-lg font-bold">{isEditing === 'new' ? 'Tambah Siswa Baru' : 'Edit Profil Siswa'}</h4>
              <button onClick={() => setIsEditing(null)} className="text-slate-400 hover:text-slate-600">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">NIS (Nomor Siswa)</label>
                  <input 
                    type="text" 
                    className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.nis || ''}
                    onChange={e => setFormData({...formData, nis: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Kelas</label>
                  <select 
                    className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.kelas || ''}
                    onChange={e => setFormData({...formData, kelas: e.target.value})}
                  >
                    {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Lengkap</label>
                <input 
                  type="text" 
                  className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.nama || ''}
                  onChange={e => setFormData({...formData, nama: e.target.value})}
                />
              </div>

              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 mt-6">
                <h5 className="text-sm font-bold text-blue-800 mb-3 flex items-center gap-2">
                  <i className="fas fa-cog"></i> Pengaturan Komponen Pembayaran
                </h5>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 rounded accent-blue-600"
                      checked={formData.ikut_makan || false}
                      onChange={e => setFormData({...formData, ikut_makan: e.target.checked})}
                    />
                    <span className="text-sm font-medium text-slate-700">Wajib Uang Makan (Catering)</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 rounded accent-blue-600"
                      checked={formData.ikut_spp || false}
                      onChange={e => setFormData({...formData, ikut_spp: e.target.checked})}
                    />
                    <span className="text-sm font-medium text-slate-700">Wajib Uang SPP Bulanan</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 rounded accent-blue-600"
                      checked={formData.ikut_tabungan || false}
                      onChange={e => setFormData({...formData, ikut_tabungan: e.target.checked})}
                    />
                    <span className="text-sm font-medium text-slate-700">Wajib Uang Tabungan Sekolah</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
              <button 
                onClick={() => setIsEditing(null)}
                className="px-6 py-2.5 rounded-lg border border-slate-300 font-semibold hover:bg-white transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={handleSave}
                className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-md shadow-blue-200 transition-all"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
