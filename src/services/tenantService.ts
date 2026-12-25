import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  BillingCycle,
  CustomerCategory,
  PlanTier,
  TenantWorkspace,
  UserProfile,
} from '../types/domain';

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'tenant_default';
}

export async function provisionUserAndTenant(params: {
  uid: string;
  email: string;
  displayName: string;
  companyName: string;
  category: CustomerCategory;
  plan: PlanTier;
  billingCycle: BillingCycle;
}): Promise<{ profile: UserProfile; tenant: TenantWorkspace }> {
  const tenantId = sanitizeId(`t_${params.uid.slice(0, 12)}`);
  const userPath = `users/${params.uid}`;
  const tenantPath = `tenants/${tenantId}`;
  const memberPath = `tenants/${tenantId}/members/${params.uid}`;

  // Only attempt Firestore writes when email is verified (required by security rules)
  const isVerified = auth.currentUser?.emailVerified === true;
  const profile: UserProfile = {
    uid: params.uid,
    email: params.email,
    displayName: params.displayName,
    tenantId,
    role: 'owner',
    isDemo: !isVerified,
  };
  const tenant: TenantWorkspace = {
    id: tenantId,
    name: params.companyName,
    category: params.category,
    plan: params.plan,
    billingCycle: params.billingCycle,
    ownerId: params.uid,
  };

  if (!isVerified) {
    return { profile, tenant };
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, userPath), {
      uid: params.uid,
      email: params.email,
      displayName: params.displayName,
      tenantId,
      role: 'owner',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, tenantPath), {
      id: tenantId,
      name: params.companyName,
      category: params.category,
      plan: params.plan,
      billingCycle: params.billingCycle,
      ownerId: params.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, memberPath), {
      uid: params.uid,
      tenantId,
      role: 'owner',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, tenantPath);
  }

  return { profile, tenant };
}

export async function loadUserAndTenant(uid: string): Promise<{
  profile: UserProfile;
  tenant: TenantWorkspace;
} | null> {
  const userPath = `users/${uid}`;
  let userSnap;
  try {
    userSnap = await getDoc(doc(db, userPath));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
  if (!userSnap || !userSnap.exists()) {
    return null;
  }

  const userData = userSnap.data() as UserProfile;
  const tenantPath = `tenants/${userData.tenantId}`;
  let tenantSnap;
  try {
    tenantSnap = await getDoc(doc(db, tenantPath));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, tenantPath);
  }
  if (!tenantSnap || !tenantSnap.exists()) {
    return null;
  }

  const tenantData = tenantSnap.data() as TenantWorkspace;
  return { profile: userData, tenant: tenantData };
}

export async function updateTenantSubscription(params: {
  tenantId: string;
  category?: CustomerCategory;
  plan?: PlanTier;
  billingCycle?: BillingCycle;
}): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) {
    return;
  }
  const tenantPath = `tenants/${params.tenantId}`;
  const updates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (params.category) updates.category = params.category;
  if (params.plan) updates.plan = params.plan;
  if (params.billingCycle) updates.billingCycle = params.billingCycle;

  try {
    await updateDoc(doc(db, tenantPath), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, tenantPath);
  }
}
