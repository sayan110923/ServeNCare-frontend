import React, { useState, useEffect } from 'react';
import {
  Save, CheckCircle, User, Mail, Phone, Camera, Clock,
  Calendar, MapPin, ShoppingBag, Info, ChevronRight, Shield,
} from 'lucide-react';
import { auth as authApi, uploadImage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { publicUrl } from '../../lib/publicUrl';

const GENDER_OPTIONS = [
  { value: '', label: 'Select gender' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const TABS = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'preferences', label: 'Preferences', icon: ShoppingBag },
];

const COMPLETION_FIELDS = [
  { key: 'full_name', label: 'Full name', weight: 30 },
  { key: 'phone', label: 'Phone', weight: 25 },
  { key: 'gender', label: 'Gender', weight: 15 },
  { key: 'address', label: 'Address', weight: 20 },
  { key: 'date_of_birth', label: 'Date of birth', weight: 10 },
];

export default function TakerProfile() {
  const { user: authUser, refreshUser } = useAuth();
  const { isDark } = useTheme();
  const fileInputRef = React.useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    gender: '',
    address: '',
    date_of_birth: '',
    preferred_language: '',
  });

  useEffect(() => {
    authApi.me().then(({ data }) => {
      setForm((f) => ({
        ...f,
        full_name: data.full_name || data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        gender: data.gender || '',
        address: data.address || '',
        date_of_birth: data.date_of_birth || '',
        preferred_language: data.preferred_language || 'en',
      }));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const completion = COMPLETION_FIELDS.reduce(
    (acc, { key, weight }) => acc + (form[key] ? weight : 0),
    0
  );
  const missingFields = COMPLETION_FIELDS.filter(({ key }) => !form[key]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    authApi
      .updateMe({
        fullName: form.full_name,
        phone: form.phone || null,
        gender: form.gender || null,
        address: form.address || null,
        date_of_birth: form.date_of_birth || null,
        preferred_language: form.preferred_language || null,
      })
      .then(({ data }) => {
        setForm((f) => ({
          ...f,
          full_name: data.full_name || '',
          phone: data.phone || '',
          gender: data.gender || '',
          address: data.address || '',
          date_of_birth: data.date_of_birth || '',
          preferred_language: data.preferred_language || 'en',
        }));
        refreshUser?.();
        setSaved(true);
        setTimeout(() => setSaved(false), 3500);
      })
      .catch((err) => alert(err.response?.data?.errors?.[0]?.msg || err.response?.data?.error || 'Update failed'))
      .finally(() => setSaving(false));
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      const avatarUrl = await uploadImage(file);
      await authApi.updateMe({ avatar_url: avatarUrl });
      await refreshUser?.();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      alert(err.response?.data?.error || 'Image upload failed');
    } finally {
      setSaving(false);
      event.target.value = '';
    }
  };

  const inputCls = isDark
    ? 'w-full border border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-100 bg-slate-800/80 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/25 transition-all'
    : 'w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 bg-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 transition-all';
  const labelCls = isDark
    ? 'block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2'
    : 'block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2';
  const readonlyCls = isDark
    ? 'w-full border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-400 bg-slate-900/60 cursor-not-allowed'
    : 'w-full border border-slate-100 rounded-xl px-4 py-3 text-sm text-slate-500 bg-slate-50 cursor-not-allowed';

  const completionColor =
    completion >= 80 ? 'bg-sky-500' :
    completion >= 50 ? 'bg-amber-500' :
    'bg-rose-500';

  const joinedDate = authUser?.created_at
    ? new Date(authUser.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className={`w-12 h-12 border-2 rounded-full animate-spin mb-4 ${isDark ? 'border-slate-600 border-t-sky-400' : 'border-slate-200 border-t-sky-500'}`} />
        <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading your profile…</p>
      </div>
    );
  }

  const initials = authUser?.full_name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pt-4 sm:pt-6">

      {/* ── HERO CARD ────────────────────────────────── */}
      <div className={`rounded-2xl overflow-hidden border shadow-sm ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
        {/* Cover */}
        <div className="relative h-36 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0ea5e9 50%, #38bdf8 100%)' }}>
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 60%, white 1px, transparent 1px), radial-gradient(circle at 80% 30%, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
          <div className={`absolute -bottom-1 left-0 right-0 h-8 ${isDark ? 'bg-slate-900' : 'bg-white'}`} style={{ borderRadius: '50% 50% 0 0 / 100% 100% 0 0', transform: 'scaleX(1.5)' }} />
        </div>

        <div className="px-6 pb-6 -mt-2">
          <div className="flex flex-wrap items-end justify-between gap-4">
            {/* Avatar + name */}
            <div className="flex items-end gap-5">
              <div className="relative -mt-14 flex-shrink-0">
                <div className="w-28 h-28 rounded-2xl border-4 border-white bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-3xl font-black text-white shadow-xl">
                  {authUser?.avatar_url
                    ? <img src={publicUrl(authUser.avatar_url)} alt="" className="w-full h-full rounded-xl object-cover" />
                    : initials}
                </div>
                <button type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`absolute -bottom-2 -right-2 w-9 h-9 rounded-xl border shadow-md flex items-center justify-center transition-all ${isDark ? 'bg-slate-800 border-slate-600 text-slate-300 hover:text-sky-400 hover:border-sky-500' : 'bg-white border-slate-200 text-slate-500 hover:text-sky-600 hover:border-sky-300'}`}
                  title="Change photo">
                  <Camera size={16} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>
              <div className="pb-1 pt-3">
                <h1 className={`text-2xl font-black leading-tight ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{form.full_name || 'Customer'}</h1>
                <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{form.email}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-700 text-xs font-bold">
                    <User size={11} /> Customer
                  </span>
                  {authUser?.is_verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 text-xs font-bold">
                      <Shield size={11} /> Verified
                    </span>
                  )}
                  {joinedDate && (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                      <Clock size={11} /> Joined {joinedDate}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Profile completion */}
            <div className="min-w-[200px] max-w-[240px] mb-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Profile completeness</span>
                <span className={`text-xs font-bold ${completion >= 80 ? 'text-sky-600' : completion >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                  {completion}%
                </span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                <div
                  className={`h-full rounded-full transition-all duration-700 ${completionColor}`}
                  style={{ width: `${completion}%` }}
                />
              </div>
              {missingFields.length > 0 && (
                <p className={`text-xs mt-1.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Add: {missingFields.slice(0, 3).map(f => f.label).join(', ')}{missingFields.length > 3 ? ` +${missingFields.length - 3}` : ''}
                </p>
              )}
            </div>
          </div>

          {/* Quick stats */}
          <div className={`grid grid-cols-3 gap-3 mt-5 pt-5 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
            {[
              { icon: ShoppingBag, label: 'Bookings', value: '—', color: 'text-sky-500' },
              { icon: Calendar, label: 'Upcoming', value: '—', color: 'text-emerald-600' },
              { icon: Clock, label: 'Member', value: joinedDate || '—', color: 'text-violet-500' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className={`flex items-center gap-3 p-3 rounded-xl border ${isDark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50/80 border-slate-100'}`}>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-sm ${isDark ? 'bg-slate-900' : 'bg-white'} ${color}`}>
                  <Icon size={18} />
                </div>
                <div>
                  <p className={`text-sm font-black truncate ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{value}</p>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── TABS + FORM ──────────────────────────────── */}
      <form onSubmit={handleSubmit}>
        {/* Tab bar */}
        <div className={`flex gap-1 p-1.5 rounded-2xl border shadow-sm mb-5 ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === id
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                  : (isDark ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50')
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* ── TAB: PERSONAL ── */}
        {activeTab === 'personal' && (
          <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
            <div className={`px-6 py-4 border-b ${isDark ? 'border-slate-700 bg-gradient-to-r from-sky-950/40 to-slate-900' : 'border-slate-100 bg-gradient-to-r from-sky-50 to-blue-50'}`}>
              <h2 className={`text-base font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Personal information</h2>
              <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Your account and contact details</p>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full name</label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => set({ full_name: e.target.value })}
                    placeholder="Your full name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Email address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="email" value={form.email} readOnly className={readonlyCls + ' pl-10'} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                    <Info size={11} /> Email cannot be changed
                  </p>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Phone number</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => set({ phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className={inputCls + ' pl-10'}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => set({ gender: e.target.value })}
                    className={inputCls}
                  >
                    {GENDER_OPTIONS.map((o) => (
                      <option key={o.value || 'empty'} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Date of birth</label>
                  <div className="relative">
                    <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="date"
                      value={form.date_of_birth}
                      onChange={(e) => set({ date_of_birth: e.target.value })}
                      className={inputCls + ' pl-10'}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Address / City</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => set({ address: e.target.value })}
                      placeholder="Your city or area"
                      className={inputCls + ' pl-10'}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: PREFERENCES ── */}
        {activeTab === 'preferences' && (
          <div className="space-y-5">
            <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
              <div className={`px-6 py-4 border-b ${isDark ? 'border-slate-700 bg-slate-800/50' : 'border-slate-100 bg-gradient-to-r from-slate-50 to-slate-100'}`}>
                <h2 className={`text-base font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Account details</h2>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Read-only account information</p>
              </div>
              <div className="p-6 grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Account type', value: 'Customer' },
                  { label: 'Verification status', value: authUser?.is_verified ? 'Verified' : 'Unverified' },
                  { label: 'Member since', value: joinedDate || '—' },
                  { label: 'Account ID', value: authUser?.id ? `#${authUser.id.slice(-6).toUpperCase()}` : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className={`p-3 rounded-xl border ${isDark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                    <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
                    <p className={`text-sm font-bold mt-1 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Save bar */}
        <div className={`flex flex-wrap items-center justify-between gap-3 mt-5 px-5 py-4 rounded-2xl border shadow-sm ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
          <div className={`flex items-center gap-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            <ChevronRight size={14} />
            <span>Changes are saved to your account immediately</span>
          </div>
          <div className="flex items-center gap-3">
            {saved && (
              <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-600">
                <CheckCircle size={17} /> Saved!
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-7 py-2.5 text-sm font-bold text-white rounded-xl disabled:opacity-60 transition-all"
              style={{ background: 'linear-gradient(135deg, #0284c7, #0ea5e9)', boxShadow: '0 4px 14px rgba(14,165,233,0.35)' }}
            >
              <Save size={16} /> {saving ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
