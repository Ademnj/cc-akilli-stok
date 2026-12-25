import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './lib/firebase';
import { loadUserAndTenant, updateTenantSubscription } from './services/tenantService';
import { CATEGORY_LABELS } from './config/entitlements';
import { SEGMENT_CONFIG } from './config/segments';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { AuthView } from './components/AuthView';
import { DashboardShell } from './components/DashboardShell';
import type {
  BillingCycle,
  BusinessSegment,
  CustomerCategory,
  PlanTier,
  TenantWorkspace,
  UserProfile,
} from './types/domain';

type ViewMode = 'landing' | 'auth' | 'dashboard';

function createDemoSession(segment: BusinessSegment, plan: PlanTier = 'buyume'): {
  profile: UserProfile;
  tenant: TenantWorkspace;
} {
  const segCfg = SEGMENT_CONFIG[segment];
  return {
    profile: {
      uid: `demo_${segment}`,
      email: 'demo@ccakillistok.com',
      displayName: 'Demo Yönetici',
      tenantId: `demo_tenant_${segment}`,
      role: 'owner',
      isDemo: true,
    },
    tenant: {
      id: `demo_tenant_${segment}`,
      name: segCfg.demoCompanyName,
      category: segCfg.mappedCategory,
      plan,
      billingCycle: 'yillik',
      ownerId: `demo_${segment}`,
    },
  };
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('cc_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  const [view, setView] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'dashboard';
    }
    return 'landing';
  });

  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [authDefaults, setAuthDefaults] = useState<{
    category?: CustomerCategory;
    plan?: PlanTier;
    cycle?: BillingCycle;
  }>({});
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<{
    profile: UserProfile;
    tenant: TenantWorkspace;
  } | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return createDemoSession('zincir_market', 'buyume');
      }
    }
    return null;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('cc_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const loaded = await loadUserAndTenant(firebaseUser.uid);
          if (loaded) {
            setSession(loaded);
            setView('dashboard');
          }
        } catch {
          // Keep current session state if profile not provisioned yet
        }
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleNavigateAuth = (
    mode: 'login' | 'register',
    defaults?: { category?: CustomerCategory; plan?: PlanTier; cycle?: BillingCycle }
  ) => {
    setAuthMode(mode);
    setAuthDefaults(defaults || {});
    setView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchDemo = (segment: BusinessSegment, plan: PlanTier = 'buyume') => {
    setSession(createDemoSession(segment, plan));
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeTenantPlan = async (updates: {
    category?: CustomerCategory;
    plan?: PlanTier;
  }) => {
    if (!session) return;
    const nextTenant: TenantWorkspace = {
      ...session.tenant,
      category: updates.category ?? session.tenant.category,
      plan: updates.plan ?? session.tenant.plan,
      name:
        session.profile.isDemo && updates.category
          ? `${CATEGORY_LABELS[updates.category]} Demo`
          : session.tenant.name,
    };
    setSession({ ...session, tenant: nextTenant });
    if (!session.profile.isDemo) {
      await updateTenantSubscription({
        tenantId: session.tenant.id,
        category: updates.category,
        plan: updates.plan,
      });
    }
  };

  const handleSignOut = async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    setSession(null);
    setView('landing');
  };

  return (
    <ErrorBoundary>
      {!authReady && view === 'dashboard' && !session ? (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F9FB] dark:bg-[#0B1120] text-sm text-slate-600 dark:text-slate-400">
          Oturum hazırlanıyor...
        </div>
      ) : view === 'dashboard' && session ? (
        <DashboardShell
          profile={session.profile}
          tenant={session.tenant}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onChangeTenantPlan={handleChangeTenantPlan}
          onSignOut={handleSignOut}
        />
      ) : view === 'auth' ? (
        <AuthView
          initialMode={authMode}
          defaultCategory={authDefaults.category}
          defaultPlan={authDefaults.plan}
          defaultCycle={authDefaults.cycle}
          onBack={() => setView('landing')}
          onAuthenticated={(payload) => {
            setSession(payload);
            setView('dashboard');
          }}
          onLaunchDemo={handleLaunchDemo}
        />
      ) : (
        <LandingPage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigateAuth={handleNavigateAuth}
          onLaunchDemo={(cat) => handleLaunchDemo(cat, 'buyume')}
        />
      )}
    </ErrorBoundary>
  );
}
