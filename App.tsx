
import React, { useState, useEffect, useMemo } from 'react';
import { initStorage, generateBillsForPeriod, saveData } from './services/storageService';
import { AppData, Student, BillStatus } from './types';
import Dashboard from './components/Dashboard';
import StudentList from './components/StudentList';
import PaymentEntry from './components/PaymentEntry';
import ReportView from './components/ReportView';

const App: React.FC = () => {
  const [data, setData] = useState<AppData | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'students' | 'payments' | 'reports'>('dashboard');
  const [currentPeriod, setCurrentPeriod] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });

  useEffect(() => {
    const initialData = initStorage();
    setData(initialData);
  }, []);

  const handleUpdateData = (newData: AppData) => {
    setData(newData);
    saveData(newData);
  };

  if (!data) return <div class="p-8 text-center">Loading...</div>;

  const NavItem = ({ id, label, icon }: { id: typeof activeTab, label: string, icon: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-3 px-6 py-4 w-full transition-colors ${
        activeTab === id 
          ? 'bg-blue-600 text-white shadow-lg' 
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <i className={`fas ${icon} w-5`}></i>
      <span className="font-semibold">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 z-10">
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-xl font-bold text-blue-700 flex items-center gap-2">
            <i className="fas fa-graduation-cap"></i>
            PaySchool
          </h1>
          <p className="text-xs text-slate-400 mt-1">Sistem Keuangan Siswa</p>
        </div>
        <nav className="mt-4">
          <NavItem id="dashboard" label="Dashboard" icon="fa-chart-pie" />
          <NavItem id="students" label="Data Siswa" icon="fa-user-graduate" />
          <NavItem id="payments" label="Pembayaran" icon="fa-wallet" />
          <NavItem id="reports" label="Tunggakan" icon="fa-file-invoice-dollar" />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-50">
        <header className="bg-white border-b border-slate-200 p-6 flex justify-between items-center sticky top-0 z-20 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-800 capitalize">{activeTab.replace('dashboard', 'Ringkasan')}</h2>
          <div className="flex items-center gap-4">
            <input 
              type="month" 
              className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={currentPeriod.substring(0, 7)}
              onChange={(e) => setCurrentPeriod(`${e.target.value}-01`)}
            />
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                AD
              </div>
              <span className="text-sm font-medium hidden md:block">Admin Sekolah</span>
            </div>
          </div>
        </header>

        <div className="p-6 md:p-8">
          {activeTab === 'dashboard' && <Dashboard data={data} period={currentPeriod} />}
          {activeTab === 'students' && <StudentList data={data} onUpdate={handleUpdateData} />}
          {activeTab === 'payments' && (
            <PaymentEntry 
              data={data} 
              period={currentPeriod} 
              onUpdate={handleUpdateData} 
            />
          )}
          {activeTab === 'reports' && <ReportView data={data} period={currentPeriod} />}
        </div>
      </main>
    </div>
  );
};

export default App;
