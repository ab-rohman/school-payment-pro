
import { FeeComponent, FeeComponentCode } from './types';

export const DEFAULT_COMPONENTS: FeeComponent[] = [
  { id: '1', code: FeeComponentCode.MAKAN, name: 'Uang Makan', default_amount: 450000, is_active: true },
  { id: '2', code: FeeComponentCode.SPP, name: 'Uang SPP', default_amount: 250000, is_active: true },
  { id: '3', code: FeeComponentCode.TABUNGAN, name: 'Uang Tabungan', default_amount: 50000, is_active: true },
];

export const CLASSES = ['7A', '7B', '8A', '8B', '9A', '9B'];

export const STORAGE_KEY = 'school_payment_db';

export const INITIAL_STUDENTS = [
  { id: 's1', nis: '2023001', nama: 'Budi Santoso', kelas: '7A', status_aktif: true, ikut_makan: true, ikut_spp: true, ikut_tabungan: true, created_at: new Date().toISOString() },
  { id: 's2', nis: '2023002', nama: 'Siti Aminah', kelas: '7A', status_aktif: true, ikut_makan: false, ikut_spp: true, ikut_tabungan: true, created_at: new Date().toISOString() },
  { id: 's3', nis: '2023003', nama: 'Andi Wijaya', kelas: '8B', status_aktif: true, ikut_makan: true, ikut_spp: true, ikut_tabungan: false, created_at: new Date().toISOString() },
  { id: 's4', nis: '2023004', nama: 'Lestari Putri', kelas: '8B', status_aktif: true, ikut_makan: true, ikut_spp: true, ikut_tabungan: true, created_at: new Date().toISOString() },
  { id: 's5', nis: '2023005', nama: 'Eko Prasetyo', kelas: '9A', status_aktif: false, ikut_makan: true, ikut_spp: true, ikut_tabungan: true, created_at: new Date().toISOString() },
];
