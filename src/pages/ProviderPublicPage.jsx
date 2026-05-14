import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';
import { providers as providersApi, favorites as favoritesApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ServiceCard } from './ServicesPage';
import { publicUrl } from '../lib/publicUrl';

export default function ProviderPublicPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState([]);

  useEffect(() => {
    if (user?.role === 'taker') {
      favoritesApi.list().then(({ data: d }) => setFavoriteIds(d.favoriteIds || [])).catch(() => {});
    } else {
      setFavoriteIds([]);
    }
  }, [user?.role]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    providersApi
      .get(id)
      .then(({ data }) => {
        if (cancelled) return;
        setProvider(data.provider);
        setServices(data.services || []);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) setNotFound(true);
        else setProvider(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleToggleFavorite = useCallback(async (serviceId) => {
    if (user?.role !== 'taker') {
      Swal.fire({ icon: 'info', title: 'Sign in to save', text: 'Create a customer account to save services.' });
      return;
    }
    const isFav = favoriteIds.includes(serviceId);
    try {
      if (isFav) {
        await favoritesApi.remove(serviceId);
        setFavoriteIds((prev) => prev.filter((x) => x !== serviceId));
      } else {
        await favoritesApi.add(serviceId);
        setFavoriteIds((prev) => [...prev, serviceId]);
      }
    } catch {
      Swal.fire({ icon: 'error', title: 'Could not update saved list' });
    }
  }, [user?.role, favoriteIds]);

  const hidePeerProviderServices = user?.role === 'provider' && user?.id !== id;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-4">
          <Link
            to="/providers"
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
          >
            <ArrowLeft size={16} /> All providers
          </Link>
        </div>
      </div>

      {loading && (
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 flex flex-col items-center">
          <div className="w-10 h-10 border-[3px] border-slate-200 border-t-emerald-500 rounded-full animate-spin mb-4" />
          <p className="text-sm text-slate-500">Loading profile…</p>
        </div>
      )}

      {!loading && notFound && (
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 text-center">
          <p className="font-bold text-slate-800 dark:text-white mb-2">Provider not found</p>
          <p className="text-sm text-slate-500 mb-6">They may not be verified or no longer available.</p>
          <Link to="/providers" className="text-emerald-600 font-semibold">Back to providers</Link>
        </div>
      )}

      {!loading && !notFound && provider && (
        <>
          <div className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-emerald-50 via-white to-slate-50 dark:from-emerald-950/40 dark:via-slate-950 dark:to-slate-950">
            <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10 lg:py-14 flex flex-col sm:flex-row gap-8 items-start">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/50 dark:to-emerald-950/30 flex items-center justify-center overflow-hidden border border-emerald-100/80 dark:border-emerald-800/50 flex-shrink-0">
                {provider.avatar_url ? (
                  <img src={publicUrl(provider.avatar_url)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-black text-emerald-700 dark:text-emerald-400">{provider.full_name?.[0] || '?'}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h1 className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white">{provider.full_name}</h1>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100/80 dark:bg-emerald-900/40 px-2 py-0.5 rounded-lg">
                    <ShieldCheck size={14} aria-hidden /> Verified
                  </span>
                </div>
                {provider.business_name && (
                  <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400 mb-2">{provider.business_name}</p>
                )}
                {provider.bio && (
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-3xl mb-4">{provider.bio}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                  {provider.address && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={16} className="text-emerald-600 shrink-0" aria-hidden />
                      {provider.address}
                    </span>
                  )}
                  {provider.phone && (
                    <a href={`tel:${provider.phone}`} className="inline-flex items-center gap-1.5 text-emerald-600 hover:underline">
                      <Phone size={16} aria-hidden />
                      {provider.phone}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">
              Services
              {!hidePeerProviderServices && (
                <span className="text-slate-400 font-semibold"> ({services.length})</span>
              )}
            </h2>
            {hidePeerProviderServices ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 px-6 py-12 text-center">
                <p className="text-slate-800 dark:text-slate-100 font-semibold mb-2">Other providers’ services are hidden</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  As a service provider you can only browse and manage your own listings. Open{' '}
                  <Link to="/dashboard/provider/services" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                    My Services
                  </Link>{' '}
                  to edit yours, or switch to a customer account to book from the marketplace.
                </p>
              </div>
            ) : !services.length ? (
              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-16 text-center text-slate-500 text-sm">
                No active listings from this provider right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {services.map((s) => (
                  <ServiceCard
                    key={s.id}
                    s={s}
                    isFavorite={user?.role === 'taker' && favoriteIds.includes(s.id)}
                    onToggleFavorite={user?.role === 'taker' ? handleToggleFavorite : undefined}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
