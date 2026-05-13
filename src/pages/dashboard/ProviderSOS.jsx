import React, { useState } from 'react';
import { AlertTriangle, MapPin, ArrowLeft, Send } from 'lucide-react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { provider as providerApi } from '../../api/client';

export default function ProviderSOS() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);

  const gender = user?.provider_profile?.gender || user?.gender || '';
  const isFemale = gender === 'female';

  const handleSOS = async () => {
    if (!isFemale) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Send SOS?',
      text: 'Use this only if you are in an emergency. Your current location will be sent to the admin team.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, send SOS',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#DC2626',
    });
    if (!isConfirmed) return;

    if (!navigator.geolocation) {
      Swal.fire({ icon: 'error', title: 'Location not supported', text: 'Your browser does not support geolocation.' });
      return;
    }

    setSending(true);
    try {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
        });
      });

      const { latitude, longitude, accuracy } = pos.coords;
      await providerApi.sos({
        lat: latitude,
        lng: longitude,
        accuracy,
      });

      await Swal.fire({
        icon: 'success',
        title: 'SOS sent',
        text: 'The admin team has been notified and will coordinate with you.',
        confirmButtonColor: '#059669',
      });
      navigate('/dashboard/provider');
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to send SOS',
        text: err.message || err.response?.data?.error || 'Please try again.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6 space-y-6">
      <button
        type="button"
        onClick={() => navigate('/dashboard/provider')}
        className={`inline-flex items-center gap-1.5 text-sm mb-2 transition-colors ${
          isDark ? 'text-slate-400 hover:text-slate-100' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <ArrowLeft size={16} /> Back to dashboard
      </button>

      <div
        className={`rounded-3xl border p-6 shadow-sm ${
          isDark
            ? 'border-rose-900/50 bg-gradient-to-br from-rose-950/80 via-slate-900 to-amber-950/40'
            : 'border-rose-100 bg-gradient-to-br from-rose-50 via-white to-amber-50'
        }`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
              isDark ? 'bg-rose-950/80 ring-1 ring-rose-800/60' : 'bg-rose-100'
            }`}
          >
            <AlertTriangle size={24} className={isDark ? 'text-rose-400' : 'text-rose-600'} />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              Emergency Safety – SOS
            </h1>
            <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              If you feel unsafe while on a job, you can send an SOS to the ServeNCare admin team with your live
              location.
            </p>
          </div>
        </div>

        <div className={`mt-4 space-y-3 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          <p className={`font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>How it works:</p>
          <ul className="list-disc list-inside space-y-1 marker:text-rose-500 dark:marker:text-rose-400">
            <li>Your current location is shared with the admin team.</li>
            <li>An admin will review the alert and coordinate with you.</li>
            <li>Use this only for real emergencies.</li>
          </ul>
        </div>

        {!isFemale && (
          <div
            className={`mt-5 flex items-start gap-3 p-4 rounded-2xl border ${
              isDark ? 'bg-slate-800/70 border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <MapPin size={18} className={`mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
            <div className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <p className={`font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                Available for women providers
              </p>
              <p className="mt-1">
                SOS is only enabled when your profile gender is set to <strong>Female</strong>. You can update this
                from your profile page if needed.
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={handleSOS}
            disabled={!isFemale || sending}
            className="w-48 h-48 rounded-full flex items-center justify-center text-white text-2xl font-black tracking-wide shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: 'radial-gradient(circle at 30% 30%, #F87171, #B91C1C)',
              boxShadow: '0 25px 60px rgba(220,38,38,0.6)',
            }}
          >
            {sending ? (
              <span className="flex flex-col items-center gap-2 text-base">
                <span className="w-7 h-7 border-2 border-rose-200 border-t-white rounded-full animate-spin" />
                Sending…
              </span>
            ) : (
              'SOS'
            )}
          </button>
          <p className={`text-xs flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            <MapPin size={12} /> Your precise location is only visible to admins handling safety.
          </p>
        </div>
      </div>
    </div>
  );
}

