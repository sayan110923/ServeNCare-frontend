import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderTree, ChevronRight, Plus, RefreshCw, Layers, Tag,
  Pencil, Trash2, X, Check, AlertTriangle,
} from 'lucide-react';
import { admin as adminApi } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';
import Swal from 'sweetalert2';

const emptyForm = () => ({ name: '', icon: '', parentId: '' });

export default function AdminCategories() {
  const { isDark } = useTheme();
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm());

  const load = () => {
    setLoading(true);
    adminApi
      .categories()
      .then(({ data }) => setTree(Array.isArray(data) ? data : []))
      .catch(() => setTree([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (item, isChild = false, parentId = null) => {
    setEditTarget({ ...item, isChild, parentId });
    setForm({ name: item.name, icon: item.icon || '' });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditTarget(null);
    setForm(emptyForm());
  };

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      Swal.fire({ icon: 'warning', title: 'Name required', text: 'Enter a category name.' });
      return;
    }

    setSaving(true);

    if (editTarget) {
      const payload = { name: form.name.trim() };
      if (!editTarget.isChild) payload.icon = form.icon.trim();

      adminApi
        .updateCategory(editTarget.id, payload)
        .then(() => {
          Swal.fire({
            icon: 'success', title: 'Category updated',
            timer: 1800, showConfirmButton: false,
          });
          closeModal();
          load();
        })
        .catch((err) => {
          const msg = err.response?.data?.error
            || err.response?.data?.errors?.[0]?.msg
            || 'Could not update category.';
          Swal.fire({ icon: 'error', title: 'Error', text: msg });
        })
        .finally(() => setSaving(false));
    } else {
      const payload = { name: form.name.trim() };
      if (form.parentId) {
        payload.parent_id = form.parentId;
      } else if (form.icon.trim()) {
        payload.icon = form.icon.trim();
      }

      adminApi
        .createCategory(payload)
        .then(() => {
          const isSubcat = !!form.parentId;
          Swal.fire({
            icon: 'success',
            title: isSubcat ? 'Subcategory created' : 'Category created',
            text: isSubcat
              ? 'The subcategory has been added under the selected parent.'
              : 'It will appear in filters and marketplace.',
            timer: 2000, showConfirmButton: false,
          });
          closeModal();
          load();
        })
        .catch((err) => {
          const msg = err.response?.data?.error
            || err.response?.data?.errors?.[0]?.msg
            || 'Could not create category.';
          Swal.fire({ icon: 'error', title: 'Error', text: msg });
        })
        .finally(() => setSaving(false));
    }
  };

  const handleDelete = (item, isChild = false) => {
    const label = isChild ? `subcategory "${item.name}"` : `category "${item.name}" and all its subcategories`;
    Swal.fire({
      icon: 'warning',
      title: 'Delete category?',
      text: `This will permanently delete the ${label}.`,
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      confirmButtonColor: '#ef4444',
      cancelButtonText: 'Cancel',
    }).then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      adminApi
        .deleteCategory(item.id)
        .then(() => {
          Swal.fire({ icon: 'success', title: 'Deleted', timer: 1500, showConfirmButton: false });
          load();
        })
        .catch((err) => {
          const msg = err.response?.data?.error || 'Could not delete category.';
          Swal.fire({ icon: 'error', title: 'Error', text: msg });
        });
    });
  };

  /* ── Theme helpers ─────────────────────────────────────── */
  const card = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const heading = isDark ? 'text-slate-100' : 'text-slate-900';
  const inputCls = isDark
    ? 'w-full border border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-100 bg-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500'
    : 'w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500';
  const labelCls = isDark
    ? 'block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2'
    : 'block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2';
  const overlayBg = isDark ? 'bg-slate-950/80' : 'bg-black/50';
  const modalBg = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200';
  const divider = isDark ? 'divide-slate-700 border-slate-700' : 'divide-slate-100 border-slate-100';

  const actionBtn = (color) =>
    color === 'violet'
      ? `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${isDark ? 'text-violet-300 hover:bg-violet-500/15' : 'text-violet-600 hover:bg-violet-50'}`
      : `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${isDark ? 'text-red-400 hover:bg-red-500/15' : 'text-red-500 hover:bg-red-50'}`;

  /* ── total counts ──────────────────────────────────────── */
  const totalParents = tree.length;
  const totalChildren = tree.reduce((acc, p) => acc + (p.children || []).length, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${heading}`}>Categories</h1>
          <p className={`text-sm mt-0.5 ${muted}`}>
            Manage top-level groups and subcategories for services and filters.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard/admin"
            className={`text-sm font-semibold inline-flex items-center gap-1 ${muted} hover:text-violet-500`}
          >
            <ChevronRight size={14} className="rotate-180" /> Overview
          </Link>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border disabled:opacity-50 ${
              isDark
                ? 'text-slate-200 bg-slate-800 border-slate-600 hover:bg-slate-700'
                : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-bold text-white rounded-xl transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#8b5cf6)', boxShadow: '0 4px 14px rgba(124,58,237,0.35)' }}
          >
            <Plus size={16} />
            New Category
          </button>
        </div>
      </div>

      {/* Stats row */}
      {!loading && tree.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Top-level', value: totalParents, color: 'text-violet-500' },
            { label: 'Subcategories', value: totalChildren, color: 'text-emerald-500' },
            { label: 'Total', value: totalParents + totalChildren, color: 'text-blue-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className={`rounded-2xl border p-4 ${card}`}>
              <p className={`text-2xl font-black ${color}`}>{value}</p>
              <p className={`text-xs font-semibold mt-0.5 ${muted}`}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Category list */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden ${card}`}>
        <div className={`px-5 py-4 border-b flex items-center justify-between ${divider}`}>
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-violet-500" />
            <h2 className={`text-base font-bold ${heading}`}>Category list</h2>
          </div>
          {!loading && tree.length > 0 && (
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>
              {totalParents} {totalParents === 1 ? 'group' : 'groups'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-16">
            <div className={`w-10 h-10 border-2 rounded-full animate-spin mb-3 ${isDark ? 'border-slate-600 border-t-violet-400' : 'border-slate-200 border-t-violet-500'}`} />
            <p className={`text-sm ${muted}`}>Loading categories…</p>
          </div>
        ) : !tree.length ? (
          <div className="flex flex-col items-center py-16 px-5 text-center">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <FolderTree size={26} className={muted} />
            </div>
            <p className={`text-sm font-semibold ${heading}`}>No categories yet</p>
            <p className={`text-xs mt-1 mb-4 ${muted}`}>Create your first category to get started.</p>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white rounded-xl"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#8b5cf6)' }}
            >
              <Plus size={14} /> New Category
            </button>
          </div>
        ) : (
          <ul className={`divide-y ${divider}`}>
            {tree.map((parent) => (
              <li key={parent.id}>
                {/* Parent row */}
                <div className={`flex items-center gap-3 px-5 py-4 ${isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'} transition-colors`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-emerald-500/15' : 'bg-emerald-50'}`}>
                    <FolderTree size={16} className="text-emerald-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`font-bold ${heading}`}>{parent.name}</p>
                      {parent.icon && (
                        <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>
                          <Tag size={9} />
                          {parent.icon}
                        </span>
                      )}
                    </div>
                    {(parent.children || []).length > 0 && (
                      <p className={`text-xs mt-0.5 ${muted}`}>
                        {parent.children.length} subcategor{parent.children.length === 1 ? 'y' : 'ies'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button type="button" onClick={() => openEdit(parent)} className={actionBtn('violet')}>
                      <Pencil size={12} /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(parent)} className={actionBtn('red')}>
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>

                {/* Children rows */}
                {(parent.children || []).length > 0 && (
                  <ul className={`border-t ${divider}`}>
                    {parent.children.map((ch) => (
                      <li key={ch.id}
                        className={`flex items-center gap-3 pl-14 pr-5 py-3 ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/70'} transition-colors`}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-violet-500/10' : 'bg-violet-50'}`}>
                          <Tag size={12} className="text-violet-500" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{ch.name}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button type="button" onClick={() => openEdit(ch, true, parent.id)} className={actionBtn('violet')}>
                            <Pencil size={12} /> Edit
                          </button>
                          <button type="button" onClick={() => handleDelete(ch, true)} className={actionBtn('red')}>
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── Modal ─────────────────────────────────────────── */}
      {modalOpen && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${overlayBg} backdrop-blur-sm`}
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className={`w-full max-w-md rounded-2xl border shadow-2xl ${modalBg}`}>
            {/* Modal header */}
            <div className={`flex items-center justify-between px-6 py-5 border-b ${divider}`}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${editTarget ? 'bg-violet-500/15' : 'bg-violet-500/15'}`}>
                  {editTarget ? <Pencil size={17} className="text-violet-500" /> : <Plus size={17} className="text-violet-500" />}
                </div>
                <div>
                  <h3 className={`text-base font-bold ${heading}`}>
                    {editTarget ? 'Edit category' : form.parentId ? 'New subcategory' : 'New category'}
                  </h3>
                  <p className={`text-xs ${muted}`}>
                    {editTarget
                      ? `Editing "${editTarget.name}"`
                      : form.parentId
                        ? `Under: ${tree.find(p => p.id === form.parentId)?.name || '—'}`
                        : 'Fill in the details below'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-400 hover:bg-slate-100'}`}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">

              {/* Category type — only shown when creating */}
              {!editTarget && (
                <div>
                  <label className={labelCls}>Category type</label>
                  <div className={`flex rounded-xl border overflow-hidden ${isDark ? 'border-slate-600' : 'border-slate-200'}`}>
                    <button
                      type="button"
                      onClick={() => set({ parentId: '', icon: '' })}
                      className={`flex-1 py-2.5 text-xs font-bold transition-colors ${
                        !form.parentId
                          ? 'bg-violet-500 text-white'
                          : isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Top-level category
                    </button>
                    <button
                      type="button"
                      onClick={() => set({ parentId: tree[0]?.id || '', icon: '' })}
                      className={`flex-1 py-2.5 text-xs font-bold transition-colors border-l ${isDark ? 'border-slate-600' : 'border-slate-200'} ${
                        form.parentId
                          ? 'bg-violet-500 text-white'
                          : isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Subcategory
                    </button>
                  </div>
                </div>
              )}

              {/* Parent selector — only for subcategory creation */}
              {!editTarget && form.parentId !== '' && (
                <div>
                  <label className={labelCls}>Parent category <span className="text-red-400">*</span></label>
                  <select
                    className={inputCls}
                    value={form.parentId}
                    onChange={(e) => set({ parentId: e.target.value })}
                    required
                  >
                    {tree.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                    {tree.length === 0 && (
                      <option disabled value="">No top-level categories yet</option>
                    )}
                  </select>
                  <p className={`text-xs mt-1.5 ${muted}`}>The subcategory will be nested under the selected parent.</p>
                </div>
              )}

              <div>
                <label className={labelCls}>
                  Name <span className="text-red-400">*</span>
                </label>
                <input
                  className={inputCls}
                  value={form.name}
                  onChange={(e) => set({ name: e.target.value })}
                  placeholder={form.parentId ? 'e.g. Pipe Repair' : 'e.g. Home Services'}
                  autoFocus
                  required
                />
              </div>

              {/* Icon — only for top-level categories */}
              {(!editTarget || !editTarget.isChild) && !form.parentId && (
                <div>
                  <label className={labelCls}>Icon key (optional)</label>
                  <input
                    className={inputCls}
                    value={form.icon}
                    onChange={(e) => set({ icon: e.target.value })}
                    placeholder="e.g. home, wrench, heart"
                  />
                  <p className={`text-xs mt-1.5 ${muted}`}>Used by the landing page to render a category icon.</p>
                </div>
              )}

              <div className={`flex items-center gap-3 pt-2 border-t ${divider}`}>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-bold text-white rounded-xl disabled:opacity-60 transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#8b5cf6)', boxShadow: '0 4px 14px rgba(124,58,237,0.3)' }}
                >
                  {saving ? (
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Check size={15} />
                  )}
                  {saving ? 'Saving…' : editTarget ? 'Save changes' : form.parentId ? 'Create subcategory' : 'Create category'}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className={`px-5 py-3 text-sm font-semibold rounded-xl border transition-colors ${
                    isDark
                      ? 'text-slate-300 border-slate-600 hover:bg-slate-800'
                      : 'text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
