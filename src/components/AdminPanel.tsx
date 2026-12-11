import React, { useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Save,
  LogOut,
  ShieldCheck,
  Layers,
  Wrench,
  LayoutTemplate,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  auth,
  db,
  ADMIN_EMAIL,
  signInAdminWithGoogle,
} from '../lib/firebase';
import {
  saveCategoryToCms,
  deleteCategoryFromCms,
  saveServiceToCms,
  deleteServiceFromCms,
  saveSiteConfigToCms,
  slugifyId,
} from '../lib/catalogService';
import { ServiceCategory, ServiceItem, SiteConfigData } from '../types';
import { HERO_IMAGE } from '../data/servicesData';
import { ImagePickerField } from './ImagePickerField';
import { SafeImage } from './SafeImage';

interface AdminPanelProps {
  categories: ServiceCategory[];
  siteConfig: SiteConfigData;
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  onCmsUpdated: () => Promise<void>;
  onExitAdmin: () => void;
}

type AdminTab = 'services' | 'categories' | 'site';
type ServerAuthMode = 'loading' | 'unclaimed' | 'claimed' | 'env';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  categories,
  siteConfig,
  adminToken,
  onAdminTokenChange,
  onCmsUpdated,
  onExitAdmin,
}) => {
  const [serverAuthMode, setServerAuthMode] = useState<ServerAuthMode>('loading');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(auth.currentUser);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('services');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Service Editor Modal/Form State
  const [serviceFilterCat, setServiceFilterCat] = useState<string>('all');
  const [editingService, setEditingService] = useState<{
    isNew: boolean;
    id: string;
    categoryId: string;
    title: string;
    tagline: string;
    description: string;
    image: string;
    duration: string;
    rating: number;
    reviewsCount: number;
    badge: string;
    priceSuffix: string;
    includedText: string;
    excludedText: string;
    sortOrder: number;
  } | null>(null);

  // Category Editor Form State
  const [editingCategory, setEditingCategory] = useState<{
    isNew: boolean;
    id: string;
    name: string;
    tagline: string;
    description: string;
    heroImage: string;
    sortOrder: number;
  } | null>(null);

  // Site Config Editor Form State
  const [draftSite, setDraftSite] = useState<SiteConfigData>(siteConfig);

  useEffect(() => {
    setDraftSite(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    let cancelled = false;
    async function checkServerAuth() {
      try {
        const res = await fetch('/api/admin/status', {
          headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
        });
        if (!res.ok) throw new Error('Unable to reach admin verification server.');
        const data = (await res.json()) as {
          mode: 'unclaimed' | 'claimed' | 'env';
          authenticated: boolean;
        };
        if (cancelled) return;
        setServerAuthMode(data.mode);
        if (adminToken && !data.authenticated) {
          onAdminTokenChange(null);
        }
      } catch (err) {
        if (!cancelled) {
          setServerAuthMode('env');
          setPasswordError(
            err instanceof Error ? err.message : 'Unable to reach admin authentication service.'
          );
        }
      }
    }
    checkServerAuth();
    return () => {
      cancelled = true;
    };
  }, [adminToken, onAdminTokenChange]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setAuthUser(u);
      if (!u) {
        setIsAuthorizedAdmin(false);
        return;
      }

      if (u.emailVerified && u.email === ADMIN_EMAIL) {
        setIsAuthorizedAdmin(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', u.uid));
        setIsAuthorizedAdmin(Boolean(u.emailVerified && adminSnap.exists()));
      } catch {
        setIsAuthorizedAdmin(false);
      }
    });
    return () => unsub();
  }, []);

  const flashSuccess = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handlePasswordSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordBusy) return;
    setPasswordError(null);
    if (passwordInput.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmInput) {
      setPasswordError('Passwords do not match.');
      return;
    }
    setPasswordBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput, confirmPassword: confirmInput }),
      });
      const data = (await res.json()) as { token?: string; mode?: 'claimed'; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Failed to set admin password.');
      }
      setPasswordInput('');
      setConfirmInput('');
      setServerAuthMode('claimed');
      onAdminTokenChange(data.token);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setPasswordBusy(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordBusy) return;
    setPasswordError(null);
    setPasswordBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Incorrect admin password.');
      }
      setPasswordInput('');
      onAdminTokenChange(data.token);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setPasswordBusy(false);
    }
  };

  const handleLockAdmin = () => {
    setPasswordInput('');
    setConfirmInput('');
    onAdminTokenChange(null);
  };

  const handleGoogleCloudConnect = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setErrorMsg(null);
    try {
      await signInAdminWithGoogle();
      flashSuccess('Cloud Firestore mirror connected for backup sync.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const openNewServiceEditor = () => {
    const defaultCat = categories[0]?.id || 'gardening';
    setEditingService({
      isNew: true,
      id: '',
      categoryId: serviceFilterCat !== 'all' ? serviceFilterCat : defaultCat,
      title: '',
      tagline: '',
      description: '',
      image: categories.find((c) => c.id === defaultCat)?.heroImage || HERO_IMAGE,
      duration: '1 - 2 hours',
      rating: 4.9,
      reviewsCount: 45,
      badge: '',
      priceSuffix: 'session',
      includedText: 'Verified specialist visit\nAll tools & safety gear included\n30-day Ghar Pe assurance',
      excludedText: '',
      sortOrder: 50,
    });
  };

  const openEditService = (srv: ServiceItem, idx: number) => {
    setEditingService({
      isNew: false,
      id: srv.id,
      categoryId: srv.categoryId,
      title: srv.title,
      tagline: srv.tagline,
      description: srv.description,
      image: srv.image,
      duration: srv.duration,
      rating: srv.rating,
      reviewsCount: srv.reviewsCount,
      badge: srv.badge || '',
      priceSuffix: srv.priceSuffix || 'session',
      includedText: (srv.included || []).join('\n'),
      excludedText: (srv.excluded || []).join('\n'),
      sortOrder: srv.sortOrder ?? idx,
    });
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService || busy || !adminToken) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const targetId = editingService.isNew
        ? slugifyId(editingService.title)
        : editingService.id;

      await saveServiceToCms(
        {
          id: targetId,
          categoryId: editingService.categoryId,
          title: editingService.title,
          tagline: editingService.tagline,
          description: editingService.description,
          image: editingService.image,
          priceSuffix: editingService.priceSuffix || 'session',
          duration: editingService.duration,
          rating: editingService.rating,
          reviewsCount: editingService.reviewsCount,
          badge: editingService.badge,
          included: editingService.includedText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          excluded: editingService.excludedText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          sortOrder: editingService.sortOrder,
        },
        adminToken,
        isAuthorizedAdmin
      );

      await onCmsUpdated();
      flashSuccess(`Saved "${editingService.title}" — live on all visitor devices!`);
      setEditingService(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteService = async (srv: ServiceItem) => {
    if (busy || !adminToken) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteServiceFromCms(srv.id, adminToken, isAuthorizedAdmin);
      await onCmsUpdated();
      flashSuccess(`Removed "${srv.title}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove service.');
    } finally {
      setBusy(false);
    }
  };

  const openNewCategoryEditor = () => {
    setEditingCategory({
      isNew: true,
      id: '',
      name: '',
      tagline: '',
      description: '',
      heroImage: HERO_IMAGE,
      sortOrder: categories.length,
    });
  };

  const openEditCategory = (cat: ServiceCategory, idx: number) => {
    setEditingCategory({
      isNew: false,
      id: cat.id,
      name: cat.name,
      tagline: cat.tagline,
      description: cat.description,
      heroImage: cat.heroImage,
      sortOrder: cat.sortOrder ?? idx,
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || busy || !adminToken) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const targetId = editingCategory.isNew
        ? slugifyId(editingCategory.name)
        : editingCategory.id;

      await saveCategoryToCms(
        {
          id: targetId,
          name: editingCategory.name,
          tagline: editingCategory.tagline,
          description: editingCategory.description,
          heroImage: editingCategory.heroImage,
          sortOrder: editingCategory.sortOrder,
        },
        adminToken,
        isAuthorizedAdmin
      );

      await onCmsUpdated();
      flashSuccess(`Saved category "${editingCategory.name}" — now visible publicly!`);
      setEditingCategory(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: ServiceCategory) => {
    if (busy || !adminToken) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteCategoryFromCms(cat.id, adminToken, isAuthorizedAdmin);
      await onCmsUpdated();
      flashSuccess(`Deleted category "${cat.name}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !adminToken) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveSiteConfigToCms(draftSite, adminToken, isAuthorizedAdmin);
      await onCmsUpdated();
      flashSuccess('Tagline, hero slides, and spotlight images updated for all visitors!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update site visuals.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddHeroSlide = () => {
    if (draftSite.heroSlides.length >= 6) return;
    setDraftSite((prev) => ({
      ...prev,
      heroSlides: [
        ...prev.heroSlides,
        {
          src: HERO_IMAGE,
          caption: 'Custom Kolkata Residential Care',
          tag: 'Kolkata',
        },
      ],
    }));
  };

  const handleDeleteHeroSlide = (idx: number) => {
    if (draftSite.heroSlides.length <= 1) {
      setErrorMsg('Keep at least 1 slide in the hero gallery.');
      return;
    }
    setDraftSite((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, i) => i !== idx),
    }));
  };

  if (serverAuthMode === 'loading') {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-8 bg-[#F6EFE6]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
          <Loader2 className="w-5 h-5 animate-spin text-[#EA7B1E]" />
          <span>Loading Admin Access...</span>
        </div>
      </div>
    );
  }

  if (!adminToken) {
    const isUnclaimed = serverAuthMode === 'unclaimed';

    return (
      <div className="min-h-[78vh] bg-[#F6EFE6] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#DFD3C5] p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D949E]">
              <Lock className="w-4 h-4" />
              <span>GHAR PE Admin · Password Protected</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">
              {isUnclaimed ? 'Set Admin Password' : 'Admin Sign In'}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {isUnclaimed
                ? 'Choose a password to unlock and manage all photos, services, and categories.'
                : 'Enter your admin password to upload or delete photos and update services.'}
            </p>
          </div>

          {passwordError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{passwordError}</span>
            </div>
          )}

          <form
            onSubmit={isUnclaimed ? handlePasswordSetup : handlePasswordLogin}
            autoComplete="on"
            className="space-y-4 text-xs"
          >
            <div>
              <label htmlFor="admin-password" className="block font-bold text-[#334155] mb-1.5">
                {isUnclaimed ? 'New Password' : 'Password'}
              </label>
              <div className="relative flex items-center">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isUnclaimed ? 'new-password' : 'current-password'}
                  required
                  minLength={isUnclaimed ? 6 : 1}
                  maxLength={128}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full min-h-[44px] pl-3.5 pr-10 py-2.5 rounded-lg border border-[#D8CEC2] bg-white text-[#0F172A] text-sm focus:outline-none focus:border-[#0F172A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 p-1.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isUnclaimed && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block font-bold text-[#334155] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  maxLength={128}
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D8CEC2] bg-white text-[#0F172A] text-sm focus:outline-none focus:border-[#0F172A]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={passwordBusy}
              className="w-full min-h-[46px] py-3 px-4 rounded-lg bg-[#0F172A] hover:bg-[#EA7B1E] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {passwordBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4 text-[#EA7B1E]" />
              )}
              <span>
                {passwordBusy
                  ? 'Verifying...'
                  : isUnclaimed
                  ? 'Save Password & Unlock'
                  : 'Unlock Admin Panel'}
              </span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full min-h-[42px] py-2.5 px-4 rounded-lg bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border border-[#D8CEC2] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const allServicesFlat: { srv: ServiceItem; catName: string; idx: number }[] = [];
  categories.forEach((c) => {
    if (serviceFilterCat === 'all' || c.id === serviceFilterCat) {
      c.services.forEach((s, idx) => {
        allServicesFlat.push({ srv: s, catName: c.name, idx });
      });
    }
  });

  return (
    <div className="bg-[#F6EFE6] min-h-screen pb-20">
      {/* Top Admin Header Bar */}
      <div className="bg-white border-b border-[#E5DBD0]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border border-[#D8CEC2] rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Live Site</span>
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                GHAR PE Admin Panel
              </h1>
              <div className="text-[11px] text-[#64748B]">
                Live CMS Unlocked · All photo uploads, deletes, and edits publish immediately
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAuthorizedAdmin && authUser ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0D949E] bg-[#FBF7F1] border border-[#D8CEC2] rounded-lg">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Firestore Synced</span>
              </span>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleCloudConnect}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border border-[#D8CEC2] rounded-lg cursor-pointer"
              >
                {signingIn ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D949E]" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0D949E]" />
                )}
                <span>Cloud Backup Sync</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLockAdmin}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white hover:bg-red-50 text-[#334155] hover:text-red-700 border border-[#D8CEC2] rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-5 space-y-4">
        {statusMsg && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-900 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('services')}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'services'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white text-[#334155] border border-[#DFD3C5] hover:text-[#0F172A]'
            }`}
          >
            <Wrench className="w-4 h-4 text-[#EA7B1E]" />
            <span>Services ({categories.reduce((acc, c) => acc + c.services.length, 0)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white text-[#334155] border border-[#DFD3C5] hover:text-[#0F172A]'
            }`}
          >
            <Layers className="w-4 h-4 text-[#0D949E]" />
            <span>Categories ({categories.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('site')}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'site'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white text-[#334155] border border-[#DFD3C5] hover:text-[#0F172A]'
            }`}
          >
            <LayoutTemplate className="w-4 h-4 text-[#EA7B1E]" />
            <span>Hero, Slider & Spotlights</span>
          </button>
        </div>

        {/* TAB 1: SERVICES CMS */}
        {activeTab === 'services' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#DFD3C5]">
              <div className="flex items-center gap-2.5 flex-wrap">
                <label className="text-xs font-bold text-[#334155]">Filter Category:</label>
                <select
                  value={serviceFilterCat}
                  onChange={(e) => setServiceFilterCat(e.target.value)}
                  className="min-h-[38px] px-3 py-2 text-xs font-semibold rounded-lg border border-[#D8CEC2] bg-[#FBF7F1] text-[#0F172A]"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.services.length})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={openNewServiceEditor}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#EA7B1E] hover:bg-[#D4660F] text-white rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allServicesFlat.map(({ srv, catName, idx }) => (
                <div
                  key={srv.id}
                  className="bg-white rounded-xl border border-[#DFD3C5] overflow-hidden flex flex-col justify-between"
                >
                  <div className="flex flex-row gap-3 p-3.5">
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-[#FAF6F0] border border-[#E5DBD0] shrink-0">
                      <SafeImage
                        src={srv.image}
                        alt={srv.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-bold text-[#0D949E] truncate">
                        {catName}
                      </div>
                      <h3 className="text-sm font-bold text-[#0F172A] truncate">{srv.title}</h3>
                      <p className="text-xs text-[#64748B] line-clamp-2">{srv.tagline}</p>
                      <div className="text-[11px] text-[#64748B]">{srv.duration}</div>
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 bg-[#FBF7F1] border-t border-[#EFE7DC] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditService(srv, idx)}
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0F172A] hover:bg-[#EA7B1E] text-white rounded-md cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit Text & Photo</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteService(srv)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORIES CMS */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#DFD3C5]">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0F172A]">
                  Service Categories
                </h2>
                <p className="text-xs text-[#64748B]">
                  Add a new category or update category titles, descriptions, and banner pictures.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewCategoryEditor}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#EA7B1E] hover:bg-[#D4660F] text-white rounded-lg cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-xl border border-[#DFD3C5] overflow-hidden flex flex-col justify-between"
                >
                  <div className="flex flex-col sm:flex-row gap-4 p-4">
                    <div className="w-full sm:w-36 h-32 sm:h-28 rounded-lg overflow-hidden bg-[#FAF6F0] border border-[#E5DBD0] shrink-0">
                      <SafeImage
                        src={cat.heroImage}
                        alt={cat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-xs font-bold text-[#0D949E]">
                        {cat.services.length} Services · ID: {cat.id}
                      </div>
                      <h3 className="text-base font-extrabold text-[#0F172A]">{cat.name}</h3>
                      <div className="text-xs font-semibold text-[#475569]">{cat.tagline}</div>
                      <p className="text-xs text-[#64748B] line-clamp-2">{cat.description}</p>
                    </div>
                  </div>

                  <div className="px-4 py-2.5 bg-[#FBF7F1] border-t border-[#EFE7DC] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditCategory(cat, idx)}
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#0F172A] hover:bg-[#EA7B1E] text-white rounded-md cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit Category</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteCategory(cat)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SITE HERO, SLIDER & SPOTLIGHTS */}
        {activeTab === 'site' && (
          <form onSubmit={handleSaveSiteSettings} className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#DFD3C5] space-y-4">
              <h2 className="text-base font-extrabold text-[#0F172A]">
                Hero Text & Brand Tagline
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#334155] mb-1">Brand Tagline</label>
                  <input
                    type="text"
                    required
                    value={draftSite.brandTagline}
                    onChange={(e) =>
                      setDraftSite((prev) => ({ ...prev, brandTagline: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-2.5 rounded-lg border border-[#D8CEC2] text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#334155] mb-1">Hero Subtitle</label>
                  <input
                    type="text"
                    required
                    value={draftSite.heroSubtitle}
                    onChange={(e) =>
                      setDraftSite((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-2.5 rounded-lg border border-[#D8CEC2] text-[#0F172A]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#DFD3C5] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  Hero Sliding Gallery Pictures ({draftSite.heroSlides.length} Slides)
                </h2>
                {draftSite.heroSlides.length < 6 && (
                  <button
                    type="button"
                    onClick={handleAddHeroSlide}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0F172A] hover:bg-[#EA7B1E] text-white rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Slide</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {draftSite.heroSlides.map((slide, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FBF7F1] border border-[#E2D6C8] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-[#0D949E]">Slide #{idx + 1}</div>
                      {draftSite.heroSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteHeroSlide(idx)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete Slide</span>
                        </button>
                      )}
                    </div>
                    <ImagePickerField
                      label={`Slide ${idx + 1} Image`}
                      value={slide.src}
                      adminToken={adminToken}
                      onChange={(newSrc) =>
                        setDraftSite((prev) => ({
                          ...prev,
                          heroSlides: prev.heroSlides.map((s, i) =>
                            i === idx ? { ...s, src: newSrc } : s
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <input
                        type="text"
                        value={slide.tag}
                        onChange={(e) =>
                          setDraftSite((prev) => ({
                            ...prev,
                            heroSlides: prev.heroSlides.map((s, i) =>
                              i === idx ? { ...s, tag: e.target.value } : s
                            ),
                          }))
                        }
                        placeholder="Short tag"
                        className="px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white"
                      />
                      <input
                        type="text"
                        value={slide.caption}
                        onChange={(e) =>
                          setDraftSite((prev) => ({
                            ...prev,
                            heroSlides: prev.heroSlides.map((s, i) =>
                              i === idx ? { ...s, caption: e.target.value } : s
                            ),
                          }))
                        }
                        placeholder="Slide caption"
                        className="px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#DFD3C5] space-y-5">
              <h2 className="text-base font-extrabold text-[#0F172A]">
                Spotlight & Turnkey Section Pictures & Copy
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="p-4 rounded-xl bg-[#FBF7F1] border border-[#E2D6C8] space-y-3 text-xs">
                  <div className="font-bold text-[#EA7B1E]">Electrician Spotlight</div>
                  <ImagePickerField
                    label="Electrician Picture"
                    value={draftSite.electricianImage}
                    adminToken={adminToken}
                    onChange={(url) =>
                      setDraftSite((prev) => ({ ...prev, electricianImage: url }))
                    }
                  />
                  <input
                    type="text"
                    value={draftSite.electricianTitle}
                    onChange={(e) =>
                      setDraftSite((prev) => ({ ...prev, electricianTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={draftSite.electricianDescription}
                    onChange={(e) =>
                      setDraftSite((prev) => ({
                        ...prev,
                        electricianDescription: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#FBF7F1] border border-[#E2D6C8] space-y-3 text-xs">
                  <div className="font-bold text-[#0D949E]">Packers & Movers Spotlight</div>
                  <ImagePickerField
                    label="Shifting Picture"
                    value={draftSite.moversImage}
                    adminToken={adminToken}
                    onChange={(url) => setDraftSite((prev) => ({ ...prev, moversImage: url }))}
                  />
                  <input
                    type="text"
                    value={draftSite.moversTitle}
                    onChange={(e) =>
                      setDraftSite((prev) => ({ ...prev, moversTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={draftSite.moversDescription}
                    onChange={(e) =>
                      setDraftSite((prev) => ({ ...prev, moversDescription: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#FBF7F1] border border-[#E2D6C8] space-y-3 text-xs">
                  <div className="font-bold text-[#0F172A]">Turnkey Estates Section</div>
                  <ImagePickerField
                    label="Turnkey Estate Picture"
                    value={draftSite.turnkeyImage}
                    adminToken={adminToken}
                    onChange={(url) => setDraftSite((prev) => ({ ...prev, turnkeyImage: url }))}
                  />
                  <input
                    type="text"
                    value={draftSite.turnkeyTitle}
                    onChange={(e) =>
                      setDraftSite((prev) => ({ ...prev, turnkeyTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={draftSite.turnkeyDescription}
                    onChange={(e) =>
                      setDraftSite((prev) => ({ ...prev, turnkeyDescription: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2] bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#EA7B1E] hover:bg-[#D4660F] text-white rounded-lg cursor-pointer"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save All Visual & Text Changes</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* SERVICE EDIT / ADD MODAL */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveService}
            className="w-full max-w-2xl bg-white rounded-xl border border-[#DFD3C5] p-5 sm:p-7 space-y-4 my-auto max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE7DC]">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                {editingService.isNew ? 'Add New Service' : `Edit: ${editingService.title}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="p-1.5 rounded-lg hover:bg-[#F6EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ImagePickerField
              label="Service Photo"
              value={editingService.image}
              adminToken={adminToken}
              onChange={(url) =>
                setEditingService((prev) => (prev ? { ...prev, image: url } : null))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#334155] mb-1">Service Title</label>
                <input
                  type="text"
                  required
                  value={editingService.title}
                  onChange={(e) =>
                    setEditingService((prev) => (prev ? { ...prev, title: e.target.value } : null))
                  }
                  placeholder="e.g. Deep Sofa & Carpet Sanitization"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#334155] mb-1">Category</label>
                <select
                  value={editingService.categoryId}
                  onChange={(e) =>
                    setEditingService((prev) =>
                      prev ? { ...prev, categoryId: e.target.value } : null
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2] bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-bold text-[#334155] mb-1">Short Tagline</label>
              <input
                type="text"
                required
                value={editingService.tagline}
                onChange={(e) =>
                  setEditingService((prev) => (prev ? { ...prev, tagline: e.target.value } : null))
                }
                placeholder="One-line value promise"
                className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2]"
              />
            </div>

            <div className="text-xs">
              <label className="block font-bold text-[#334155] mb-1">Full Description</label>
              <textarea
                rows={3}
                required
                value={editingService.description}
                onChange={(e) =>
                  setEditingService((prev) =>
                    prev ? { ...prev, description: e.target.value } : null
                  )
                }
                className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2]"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#334155] mb-1">Duration</label>
                <input
                  type="text"
                  required
                  value={editingService.duration}
                  onChange={(e) =>
                    setEditingService((prev) =>
                      prev ? { ...prev, duration: e.target.value } : null
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#334155] mb-1">Rating (1-5)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max="5"
                  value={editingService.rating}
                  onChange={(e) =>
                    setEditingService((prev) =>
                      prev ? { ...prev, rating: Number(e.target.value) } : null
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#334155] mb-1">Badge (Optional)</label>
                <input
                  type="text"
                  value={editingService.badge}
                  onChange={(e) =>
                    setEditingService((prev) => (prev ? { ...prev, badge: e.target.value } : null))
                  }
                  placeholder="Popular"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#334155] mb-1">Sort Order</label>
                <input
                  type="number"
                  min="0"
                  max="1000"
                  value={editingService.sortOrder}
                  onChange={(e) =>
                    setEditingService((prev) =>
                      prev ? { ...prev, sortOrder: Number(e.target.value) } : null
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#334155] mb-1">
                  What Is Included (one per line)
                </label>
                <textarea
                  rows={4}
                  value={editingService.includedText}
                  onChange={(e) =>
                    setEditingService((prev) =>
                      prev ? { ...prev, includedText: e.target.value } : null
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#334155] mb-1">
                  Exclusions / Notes (one per line)
                </label>
                <textarea
                  rows={4}
                  value={editingService.excludedText}
                  onChange={(e) =>
                    setEditingService((prev) =>
                      prev ? { ...prev, excludedText: e.target.value } : null
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEC2]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFE7DC] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border border-[#D8CEC2] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#EA7B1E] hover:bg-[#D4660F] text-white rounded-lg cursor-pointer"
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save & Publish Service</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CATEGORY EDIT / ADD MODAL */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveCategory}
            className="w-full max-w-xl bg-white rounded-xl border border-[#DFD3C5] p-5 sm:p-7 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE7DC]">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                {editingCategory.isNew ? 'Add New Category' : `Edit Category: ${editingCategory.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="p-1.5 rounded-lg hover:bg-[#F6EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ImagePickerField
              label="Category Banner Photo"
              value={editingCategory.heroImage}
              adminToken={adminToken}
              onChange={(url) =>
                setEditingCategory((prev) => (prev ? { ...prev, heroImage: url } : null))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-[#334155] mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name}
                  onChange={(e) =>
                    setEditingCategory((prev) => (prev ? { ...prev, name: e.target.value } : null))
                  }
                  placeholder="e.g. Painting & Waterproofing"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#334155] mb-1">Sort Order</label>
                <input
                  type="number"
                  min="0"
                  max="1000"
                  value={editingCategory.sortOrder}
                  onChange={(e) =>
                    setEditingCategory((prev) =>
                      prev ? { ...prev, sortOrder: Number(e.target.value) } : null
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2]"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-bold text-[#334155] mb-1">Category Headline / Tagline</label>
              <input
                type="text"
                required
                value={editingCategory.tagline}
                onChange={(e) =>
                  setEditingCategory((prev) => (prev ? { ...prev, tagline: e.target.value } : null))
                }
                placeholder="Clean interior wall finish across Kolkata"
                className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2]"
              />
            </div>

            <div className="text-xs">
              <label className="block font-bold text-[#334155] mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={editingCategory.description}
                onChange={(e) =>
                  setEditingCategory((prev) =>
                    prev ? { ...prev, description: e.target.value } : null
                  )
                }
                className="w-full px-3 py-2.5 rounded-lg border border-[#D8CEC2]"
              />
            </div>

            <div className="pt-3 border-t border-[#EFE7DC] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border border-[#D8CEC2] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#EA7B1E] hover:bg-[#D4660F] text-white rounded-lg cursor-pointer"
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save & Publish Category</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
