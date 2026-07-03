'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { Search, Plus, Edit2, KeyRound, Ban, CheckCircle2, Trash2, X } from 'lucide-react';

export default function EmployeesPage() {
  const router = useRouter();
  const { users, currentRole, currentUser, refreshData } = useApp();
  const { t } = useTranslation();

  // Garde : Ministre uniquement
  useEffect(() => {
    if (currentRole && currentRole !== 'MINISTER') router.push('/');
  }, [currentRole]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ name: '', role: 'EMPLOYEE', departmentName: '', position: '' });
  const [busy, setBusy] = useState(false);

  const filtered = users.filter((u) => {
    const s = (u.name + ' ' + u.username).toLowerCase().includes(search.toLowerCase());
    const st = statusFilter === 'ALL' || (u.status || 'ACTIVE') === statusFilter;
    return s && st;
  });

  const roleBg = (role: string) =>
    role === 'MINISTER' ? 'bg-gov-coral-light text-gov-coral-primary' :
    role === 'SUPERVISOR' ? 'bg-gov-purple-light text-gov-purple-primary' :
    'bg-gov-green-light text-gov-green-primary';

  const patch = async (id: string, body: any) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (r.ok) { await refreshData(); return true; }
      alert((await r.json()).error || 'Erreur');
      return false;
    } finally { setBusy(false); }
  };

  const toggleStatus = (u: any) => {
    const next = (u.status || 'ACTIVE') === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    patch(u.id, { status: next });
  };
  const resetPwd = async (u: any) => {
    const p = prompt(t('emp.promptNewPwd'));
    if (p && p.trim()) { const ok = await patch(u.id, { password: p.trim() }); if (ok) alert(t('emp.pwdReset')); }
  };
  const del = async (u: any) => {
    if (!confirm(t('emp.confirmDelete'))) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/users/${u.id}`, { method: 'DELETE' });
      if (r.ok) await refreshData(); else alert((await r.json()).error || 'Erreur');
    } finally { setBusy(false); }
  };
  const openEdit = (u: any) => {
    setForm({ name: u.name, role: u.role, departmentName: u.departmentName || '', position: u.position || '' });
    setEditing(u);
  };
  const saveEdit = async () => { const ok = await patch(editing.id, form); if (ok) setEditing(null); };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">{t('emp.title')}</h2>
          <p className="text-xs text-gov-text-secondary mt-1">{t('emp.subtitle')}</p>
        </div>
        <Link href="/register" className="bg-gov-purple-primary hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2">
          <Plus size={16} />
          <span>{t('emp.addBtn')}</span>
        </Link>
      </div>

      {/* Search + filter */}
      <div className="bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-96 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2">
          <Search size={18} className="text-gov-text-secondary" />
          <input type="text" placeholder={t('emp.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} className="w-full text-xs text-gov-text-primary outline-none" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2 text-xs font-semibold text-gov-text-primary outline-none w-full md:w-auto">
          <option value="ALL">{t('emp.filterAll')}</option>
          <option value="ACTIVE">{t('emp.filterActive')}</option>
          <option value="SUSPENDED">{t('emp.filterSuspended')}</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-right border-collapse text-xs">
          <thead>
            <tr className="border-b border-gov-border text-gov-text-secondary font-bold">
              <th className="pb-3">{t('emp.colName')}</th>
              <th className="pb-3">{t('emp.colUsername')}</th>
              <th className="pb-3">{t('emp.colRole')}</th>
              <th className="pb-3">{t('emp.colDept')}</th>
              <th className="pb-3">{t('emp.colStatus')}</th>
              <th className="pb-3">{t('emp.colActions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gov-border">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gov-text-secondary">{t('emp.noUsers')}</td></tr>
            ) : (
              filtered.map((u) => {
                const active = (u.status || 'ACTIVE') === 'ACTIVE';
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-white/40 dark:hover:bg-gov-card/30 transition-all">
                    <td className="py-3 font-bold text-gov-text-primary">{u.name}</td>
                    <td className="py-3 text-gov-text-secondary font-mono">{u.username}</td>
                    <td className="py-3"><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${roleBg(u.role)}`}>{t('role.' + u.role)}</span></td>
                    <td className="py-3 text-gov-text-secondary">{u.departmentName || '—'}</td>
                    <td className="py-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${active ? 'bg-gov-green-light text-gov-green-primary' : 'bg-gov-coral-light text-gov-coral-primary'}`}>
                        {active ? t('emp.statusActive') : t('emp.statusSuspended')}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(u)} disabled={busy} title={t('emp.edit')} className="p-1.5 rounded-lg hover:bg-gov-bg text-gov-text-secondary hover:text-gov-purple-primary cursor-pointer"><Edit2 size={15} /></button>
                        <button onClick={() => resetPwd(u)} disabled={busy} title={t('emp.resetPwd')} className="p-1.5 rounded-lg hover:bg-gov-bg text-gov-text-secondary hover:text-gov-amber-primary cursor-pointer"><KeyRound size={15} /></button>
                        {!isSelf && (
                          <button onClick={() => toggleStatus(u)} disabled={busy} title={active ? t('emp.suspend') : t('emp.activate')} className="p-1.5 rounded-lg hover:bg-gov-bg text-gov-text-secondary hover:text-gov-coral-primary cursor-pointer">
                            {active ? <Ban size={15} /> : <CheckCircle2 size={15} />}
                          </button>
                        )}
                        {!isSelf && (
                          <button onClick={() => del(u)} disabled={busy} title={t('emp.delete')} className="p-1.5 rounded-lg hover:bg-gov-bg text-gov-text-secondary hover:text-gov-coral-primary cursor-pointer"><Trash2 size={15} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setEditing(null)}>
          <div className="bg-white dark:bg-gov-card border border-gov-border rounded-3xl p-6 w-full max-w-md shadow-xl flex flex-col gap-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-gov-border">
              <h3 className="font-bold text-sm text-gov-text-primary">{t('emp.editTitle')}</h3>
              <button onClick={() => setEditing(null)} className="text-gov-text-secondary hover:text-gov-text-primary cursor-pointer"><X size={18} /></button>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">{t('emp.fieldName')}</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">{t('emp.fieldRole')}</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs font-semibold text-gov-text-primary outline-none">
                <option value="MINISTER">{t('role.MINISTER')}</option>
                <option value="SUPERVISOR">{t('role.SUPERVISOR')}</option>
                <option value="EMPLOYEE">{t('role.EMPLOYEE')}</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">{t('emp.fieldDept')}</label>
              <input value={form.departmentName} onChange={(e) => setForm({ ...form, departmentName: e.target.value })} className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">{t('emp.fieldPosition')}</label>
              <input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-gov-border">
              <button onClick={() => setEditing(null)} className="bg-gov-bg border border-gov-border text-gov-text-primary text-xs font-bold px-4 py-2 rounded-xl hover:bg-gov-border/30 cursor-pointer">{t('emp.cancel')}</button>
              <button onClick={saveEdit} disabled={busy} className="bg-gov-purple-primary text-white text-xs font-bold px-5 py-2 rounded-xl hover:opacity-95 disabled:opacity-50 cursor-pointer">{t('emp.save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
