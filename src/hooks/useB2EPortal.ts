import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/catalog';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import type {
  EmployeeRole,
  FabricType,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  StaffAnnouncement,
} from '../types/store';

export interface DirectoryMember {
  uid: string;
  staffCode: string;
  displayName: string;
  department: string;
  title: string;
  role: EmployeeRole;
  active: boolean;
  monthlyAllowanceRm: number;
  avatarUrl?: string;
}

export interface AccessRequestDoc {
  uid: string;
  displayName: string;
  email: string;
  department: string;
  note?: string;
  status: 'Pending' | 'Approved' | 'Declined';
}

export interface StudioOrderDoc extends OrderRecord {
  itemLines: string[];
  staffUid: string;
  handledByName?: string;
}

export interface InventoryRecord {
  productId: string;
  name: string;
  collection: string;
  category: ProductCategory;
  fabric: FabricType;
  price: number;
  stock: number;
  dimensions?: string;
  description: string;
  careInstructions?: string;
  featuredTag?: string;
  imageUrl: string;
  shadeName: string;
  shadeHex: string;
  active: boolean;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 128);
}

function clampStr(raw: string, max: number): string {
  return raw.trim().slice(0, max);
}

function productToInventoryRecord(p: Product): InventoryRecord {
  const shade = p.shades[0];
  return {
    productId: p.id,
    name: p.name,
    collection: p.collection,
    category: p.category,
    fabric: p.fabric,
    price: p.price,
    stock: shade?.stock ?? 15,
    dimensions: p.dimensions,
    description: p.description,
    careInstructions: p.careInstructions,
    featuredTag: p.featuredTag,
    imageUrl: p.imageUrl,
    shadeName: shade?.name ?? 'Signature Shade',
    shadeHex: shade?.hex ?? '#D1568C',
    active: true,
  };
}

function inventoryRecordToProduct(rec: InventoryRecord, base?: Product): Product {
  return {
    id: rec.productId,
    slug: rec.productId,
    name: rec.name,
    collection: rec.collection,
    category: rec.category,
    fabric: rec.fabric,
    price: rec.price,
    dimensions: rec.dimensions || base?.dimensions || '180cm × 70cm',
    sizeOptions: base?.sizeOptions ?? ['Standard Shawl (180 × 70cm)'],
    opacityRating: base?.opacityRating ?? 4,
    breathabilityRating: base?.breathabilityRating ?? 5,
    weightGsm: base?.weightGsm ?? `125 gsm ${rec.fabric}`,
    description: rec.description,
    careInstructions:
      rec.careInstructions || base?.careInstructions || 'Cold hand wash gently. Hang dry in shade.',
    featuredTag: rec.featuredTag || undefined,
    imageUrl: rec.imageUrl,
    shades: [
      {
        id: base?.shades[0]?.id ?? `${rec.productId}-shade`,
        name: rec.shadeName,
        hex: rec.shadeHex,
        stock: rec.stock,
      },
    ],
  };
}

export function useB2EPortal() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [selfProfile, setSelfProfile] = useState<DirectoryMember | null>(null);
  const [selfAccessRequest, setSelfAccessRequest] = useState<AccessRequestDoc | null>(null);
  const [profileChecked, setProfileChecked] = useState(false);

  const [directory, setDirectory] = useState<DirectoryMember[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequestDoc[]>([]);
  const [remoteInventory, setRemoteInventory] = useState<Record<string, InventoryRecord>>({});
  const [studioOrders, setStudioOrders] = useState<StudioOrderDoc[]>([]);
  const [announcements, setAnnouncements] = useState<StaffAnnouncement[]>([]);

  const isVerifiedBootstrappedAdmin = Boolean(
    firebaseUser?.emailVerified &&
      firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );

  const isAdmin = Boolean(
    isVerifiedBootstrappedAdmin || (selfProfile?.active && selfProfile.role === 'Admin')
  );

  const isEmployee = Boolean(isAdmin || selfProfile?.active);

  // Merge static catalog + Firestore inventory records cleanly
  const inventoryRecords = useMemo<InventoryRecord[]>(() => {
    const mergedMap = new Map<string, InventoryRecord>();
    for (const p of PRODUCTS) {
      mergedMap.set(p.id, productToInventoryRecord(p));
    }
    for (const [id, rec] of Object.entries(remoteInventory)) {
      mergedMap.set(id, rec);
    }
    return Array.from(mergedMap.values());
  }, [remoteInventory]);

  const catalogProducts = useMemo<Product[]>(() => {
    const baseById = new Map(PRODUCTS.map((p) => [p.id, p]));
    return inventoryRecords
      .filter((rec) => rec.active !== false)
      .map((rec) => inventoryRecordToProduct(rec, baseById.get(rec.productId)));
  }, [inventoryRecords]);

  // 1. Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setSelfProfile(null);
        setSelfAccessRequest(null);
        setProfileChecked(true);
        setDirectory([]);
        setAccessRequests([]);
        setStudioOrders([]);
        setAnnouncements([]);
      }
    });
    return unsubscribe;
  }, []);

  // 2. Public inventory fetch (non-PII, live items & stock for storefront)
  useEffect(() => {
    let cancelled = false;
    async function loadPublicInventory() {
      try {
        const snap = await getDocs(query(collection(db, 'inventory'), limit(50)));
        if (cancelled || snap.empty) return;
        const nextMap: Record<string, InventoryRecord> = {};
        snap.forEach((d) => {
          const data = d.data() as Partial<InventoryRecord>;
          if (data.productId && data.name && typeof data.stock === 'number') {
            nextMap[data.productId] = data as InventoryRecord;
          }
        });
        if (Object.keys(nextMap).length > 0) {
          setRemoteInventory(nextMap);
        }
      } catch (err) {
        console.warn('Inventory fetch note:', err);
      }
    }
    void loadPublicInventory();
    return () => {
      cancelled = true;
    };
  }, []);

  // 3. Load signed-in user's directory profile & access request
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    let cancelled = false;
    const uid = firebaseUser.uid;

    async function loadSelf() {
      setProfileChecked(false);
      try {
        const dirSnap = await getDoc(doc(db, 'staffDirectory', uid));
        if (!cancelled) {
          setSelfProfile(dirSnap.exists() ? (dirSnap.data() as DirectoryMember) : null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `staffDirectory/${uid}`);
      }

      try {
        const reqSnap = await getDoc(doc(db, 'accessRequests', uid));
        if (!cancelled) {
          setSelfAccessRequest(reqSnap.exists() ? (reqSnap.data() as AccessRequestDoc) : null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `accessRequests/${uid}`);
      } finally {
        if (!cancelled) setProfileChecked(true);
      }
    }

    void loadSelf();
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser]);

  // 4. Live B2E listeners gated strictly on authReady + isEmployee
  useEffect(() => {
    if (!authReady || !firebaseUser || !isEmployee) return;

    const unsubDir = onSnapshot(
      query(collection(db, 'staffDirectory'), orderBy('staffCode', 'asc'), limit(50)),
      (snap) => {
        const rows: DirectoryMember[] = [];
        snap.forEach((d) => rows.push(d.data() as DirectoryMember));
        setDirectory(rows);
        const me = rows.find((r) => r.uid === firebaseUser.uid);
        if (me) setSelfProfile(me);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'staffDirectory')
    );

    const unsubInv = onSnapshot(
      query(collection(db, 'inventory'), limit(50)),
      (snap) => {
        if (snap.empty) return;
        const map: Record<string, InventoryRecord> = {};
        snap.forEach((d) => {
          const data = d.data() as Partial<InventoryRecord>;
          if (data.productId && data.name && typeof data.stock === 'number') {
            map[data.productId] = data as InventoryRecord;
          }
        });
        setRemoteInventory(map);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'inventory')
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50)),
      (snap) => {
        const list: StudioOrderDoc[] = [];
        snap.forEach((d) => {
          const data = d.data() as Record<string, unknown>;
          const created =
            typeof (data.createdAt as { toDate?: () => Date })?.toDate === 'function'
              ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
              : new Date().toISOString();
          list.push({
            orderNumber: String(data.orderNumber ?? d.id),
            createdAt: created,
            status: (data.status as OrderStatus) ?? 'Confirmed — Preparing Parcel',
            items: [],
            itemLines: Array.isArray(data.itemLines) ? (data.itemLines as string[]) : [],
            subtotal: Number(data.subtotal ?? 0),
            discount: Number(data.discount ?? 0),
            promoCode: (data.promoCode as string | undefined) ?? null,
            shippingFee: Number(data.shippingFee ?? 0),
            giftWrap: Boolean(data.giftWrap),
            total: Number(data.total ?? 0),
            paymentMethod: (data.paymentMethod as 'fpx' | 'card' | 'cod') ?? 'fpx',
            isStaffOrder: Boolean(data.isStaffOrder),
            staffUid: String(data.staffUid ?? ''),
            handledByName: data.handledByName as string | undefined,
            customer: {
              fullName: String(data.customerName ?? ''),
              email: String(data.customerEmail ?? ''),
              phone: String(data.customerPhone ?? ''),
              address: String(data.customerAddress ?? ''),
              city: String(data.customerCity ?? ''),
              postcode: String(data.customerPostcode ?? ''),
              region: (data.region as 'peninsular' | 'east') ?? 'peninsular',
              giftNote: data.giftNote as string | undefined,
            },
          });
        });
        setStudioOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubAnn = onSnapshot(
      query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(20)),
      (snap) => {
        const list: StaffAnnouncement[] = [];
        snap.forEach((d) => {
          const data = d.data() as Record<string, unknown>;
          const created =
            typeof (data.createdAt as { toDate?: () => Date })?.toDate === 'function'
              ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
              : new Date().toISOString();
          list.push({
            id: d.id,
            title: String(data.title ?? 'Team Notice'),
            body: String(data.body ?? ''),
            category: (data.category as StaffAnnouncement['category']) ?? 'Operations',
            authorName: String(data.authorName ?? ''),
            authorRole: String(data.authorRole ?? ''),
            createdAt: created,
          });
        });
        setAnnouncements(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'announcements')
    );

    let unsubAccess: (() => void) | undefined;
    if (isAdmin) {
      unsubAccess = onSnapshot(
        query(collection(db, 'accessRequests'), orderBy('createdAt', 'desc'), limit(25)),
        (snap) => {
          const list: AccessRequestDoc[] = [];
          snap.forEach((d) => list.push(d.data() as AccessRequestDoc));
          setAccessRequests(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'accessRequests')
      );
    }

    return () => {
      unsubDir();
      unsubInv();
      unsubOrders();
      unsubAnn();
      unsubAccess?.();
    };
  }, [authReady, firebaseUser, isEmployee, isAdmin]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google Sign-In popup. Please allow popups for this site and tap Sign in with Google again.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing login. Tap Sign in with Google to try again.');
      } else {
        const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const toStaffAuthEmail = (usernameOrEmail: string): string => {
    const cleaned = usernameOrEmail.trim();
    if (cleaned.includes('@')) return cleaned;
    const handle = cleaned.toLowerCase().replace(/[^a-z0-9._\-]/g, '');
    return `${handle || 'staff'}@tudungsbytrisha.my`;
  };

  const signInWithCredentials = useCallback(async (usernameOrEmail: string, password: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const email = toStaffAuthEmail(usernameOrEmail);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
        setAuthError(
          'Username/Password login needs Email/Password enabled in Firebase Console (Authentication → Sign-in method), or use Google Sign-In below.'
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('Incorrect username/email or password. Please check your details and try again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Unable to log in.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const registerWithCredentials = useCallback(
    async (displayName: string, usernameOrEmail: string, password: string) => {
      setAuthError(null);
      setAuthLoading(true);
      try {
        const email = toStaffAuthEmail(usernameOrEmail);
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const cleanName = clampStr(displayName || usernameOrEmail, 80);
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
      } catch (err) {
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
          setAuthError(
            'Account creation needs Email/Password enabled in Firebase Console (Authentication → Sign-in method), or use Google Sign-In below.'
          );
        } else if (code === 'auth/email-already-in-use') {
          setAuthError('An account with that username/email already exists. Switch to Log In.');
        } else if (code === 'auth/weak-password') {
          setAuthError('Please use a password with at least 6 characters.');
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to create account.');
        }
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const signOutEmployee = useCallback(async () => {
    await signOut(auth);
  }, []);

  const buildInventoryPayload = useCallback(
    (rec: InventoryRecord, uid: string) => {
      const payload: Record<string, unknown> = {
        productId: sanitizeId(rec.productId),
        name: clampStr(rec.name, 80),
        collection: clampStr(rec.collection, 60),
        category: rec.category,
        fabric: rec.fabric,
        price: Math.max(0, Math.min(5000, Number(rec.price) || 0)),
        stock: Math.max(0, Math.min(10000, Math.round(Number(rec.stock) || 0))),
        description: clampStr(rec.description || 'Lightweight breathable shawl.', 500),
        imageUrl: clampStr(rec.imageUrl || '/assets/aistudio/IMG_0737_c2bbacce.jpeg', 240),
        shadeName: clampStr(rec.shadeName || 'Signature Shade', 60),
        shadeHex: clampStr(rec.shadeHex || '#D1568C', 16),
        active: Boolean(rec.active),
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      };
      if (rec.dimensions) payload.dimensions = clampStr(rec.dimensions, 60);
      if (rec.careInstructions) payload.careInstructions = clampStr(rec.careInstructions, 240);
      if (rec.featuredTag) payload.featuredTag = clampStr(rec.featuredTag, 40);
      return payload;
    },
    []
  );

  const bootstrapAdminWorkspace = useCallback(async () => {
    if (!firebaseUser || !isAdmin) return;
    const uid = sanitizeId(firebaseUser.uid);
    const displayName = clampStr(firebaseUser.displayName || 'Store Admin', 80);
    const email = clampStr(firebaseUser.email || BOOTSTRAPPED_ADMIN_EMAIL, 120);

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'staffDirectory', uid), {
        uid,
        staffCode: 'TBT-001',
        displayName,
        department: 'Store Operations',
        title: 'Store Admin',
        role: 'Admin',
        active: true,
        monthlyAllowanceRm: 400,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'staffPrivate', uid), {
        uid,
        email,
        updatedAt: serverTimestamp(),
      });

      for (const product of PRODUCTS) {
        const rec = productToInventoryRecord(product);
        batch.set(doc(db, 'inventory', rec.productId), buildInventoryPayload(rec, uid));
      }

      await batch.commit();
      setSelfProfile({
        uid,
        staffCode: 'TBT-001',
        displayName,
        department: 'Store Operations',
        title: 'Store Admin',
        role: 'Admin',
        active: true,
        monthlyAllowanceRm: 400,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'staffDirectory/bootstrap');
    }
  }, [firebaseUser, isAdmin, buildInventoryPayload]);

  const submitAccessRequest = useCallback(
    async (department: string, note: string) => {
      if (!firebaseUser || !firebaseUser.email) return;
      const uid = sanitizeId(firebaseUser.uid);
      const payload = {
        uid,
        displayName: clampStr(firebaseUser.displayName || 'Team Member', 80),
        email: clampStr(firebaseUser.email, 120),
        department: clampStr(department || 'Operations', 60),
        note: clampStr(note, 300),
        status: 'Pending' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'accessRequests', uid), payload);
        setSelfAccessRequest({
          uid,
          displayName: payload.displayName,
          email: payload.email,
          department: payload.department,
          note: payload.note,
          status: 'Pending',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `accessRequests/${uid}`);
      }
    },
    [firebaseUser]
  );

  const approveAccessRequest = useCallback(
    async (reqDoc: AccessRequestDoc, assignedRole: EmployeeRole, staffCode: string, title: string) => {
      if (!isAdmin) return;
      const cleanCode = staffCode.toUpperCase().replace(/[^A-Z0-9\-]/g, '').slice(0, 20) || 'TBT-010';
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'staffDirectory', reqDoc.uid), {
          uid: reqDoc.uid,
          staffCode: cleanCode,
          displayName: clampStr(reqDoc.displayName, 80),
          department: clampStr(reqDoc.department, 60),
          title: clampStr(title || 'Studio Associate', 80),
          role: assignedRole,
          active: true,
          monthlyAllowanceRm: assignedRole === 'Admin' ? 400 : 300,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'staffPrivate', reqDoc.uid), {
          uid: reqDoc.uid,
          email: clampStr(reqDoc.email, 120),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'accessRequests', reqDoc.uid), {
          status: 'Approved',
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `staffDirectory/${reqDoc.uid}`);
      }
    },
    [isAdmin]
  );

  const declineAccessRequest = useCallback(
    async (uid: string) => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'accessRequests', uid), {
          status: 'Declined',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `accessRequests/${uid}`);
      }
    },
    [isAdmin]
  );

  const updateMemberStatus = useCallback(
    async (uid: string, active: boolean, role: EmployeeRole) => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'staffDirectory', uid), {
          active,
          role,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `staffDirectory/${uid}`);
      }
    },
    [isAdmin]
  );

  const saveInventoryItem = useCallback(
    async (item: InventoryRecord) => {
      if (!firebaseUser || !isEmployee) return;
      const productId = sanitizeId(item.productId);
      if (!productId) return;
      const payload = buildInventoryPayload({ ...item, productId }, firebaseUser.uid);
      try {
        await setDoc(doc(db, 'inventory', productId), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `inventory/${productId}`);
      }
    },
    [firebaseUser, isEmployee, buildInventoryPayload]
  );

  const adjustInventoryStock = useCallback(
    async (productId: string, nextStock: number) => {
      if (!firebaseUser || !isEmployee) return;
      const safeStock = Math.max(0, Math.min(10000, Math.round(nextStock)));
      const current = inventoryRecords.find((r) => r.productId === productId);
      if (!current) return;
      await saveInventoryItem({ ...current, stock: safeStock });
    },
    [firebaseUser, isEmployee, inventoryRecords, saveInventoryItem]
  );

  const saveOrderToFirestore = useCallback(
    async (order: OrderRecord) => {
      if (!firebaseUser || !isEmployee) return;
      const orderId = sanitizeId(order.orderNumber);
      const itemLines = order.items
        .slice(0, 25)
        .map((i) => clampStr(`${i.quantity}x ${i.name} (${i.shade.name})`, 160));
      if (itemLines.length === 0) return;

      const payload: Record<string, unknown> = {
        orderNumber: orderId,
        status: 'Confirmed — Preparing Parcel',
        itemLines,
        subtotal: order.subtotal,
        discount: order.discount,
        shippingFee: order.shippingFee,
        giftWrap: order.giftWrap,
        total: order.total,
        paymentMethod: order.paymentMethod,
        customerName: clampStr(order.customer.fullName, 80),
        customerEmail: clampStr(order.customer.email, 120),
        customerPhone: clampStr(order.customer.phone, 30),
        customerAddress: clampStr(order.customer.address, 200),
        customerCity: clampStr(order.customer.city, 80),
        customerPostcode: clampStr(order.customer.postcode, 16),
        region: order.customer.region,
        isStaffOrder: Boolean(order.isStaffOrder),
        staffUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (order.promoCode) {
        payload.promoCode = clampStr(order.promoCode, 40);
      }
      if (order.customer.giftNote) {
        payload.giftNote = clampStr(order.customer.giftNote, 240);
      }

      try {
        await setDoc(doc(db, 'orders', orderId), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
      }
    },
    [firebaseUser, isEmployee]
  );

  const updateStudioOrderStatus = useCallback(
    async (orderNumber: string, status: OrderStatus) => {
      if (!firebaseUser || !isEmployee) return;
      const orderId = sanitizeId(orderNumber);
      const handler = clampStr(
        selfProfile?.displayName || firebaseUser.displayName || 'Studio Staff',
        80
      );
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          handledByName: handler,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [firebaseUser, isEmployee, selfProfile]
  );

  const currentEmployeeSummary = useMemo(() => {
    if (!firebaseUser || !isEmployee) return null;
    const rawTitle = selfProfile?.title;
    const cleanTitle =
      rawTitle && rawTitle !== 'Founder & Chief Executive Officer (CEO)'
        ? rawTitle
        : isAdmin
          ? 'Store Admin'
          : 'Staff Member';
    const cleanDept =
      selfProfile?.department && selfProfile.department !== 'Executive & Strategy'
        ? selfProfile.department
        : 'Store Operations';
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email ?? '',
      staffCode: selfProfile?.staffCode ?? (isVerifiedBootstrappedAdmin ? 'TBT-001' : 'TBT-STAFF'),
      displayName: selfProfile?.displayName ?? firebaseUser.displayName ?? 'Staff Member',
      department: cleanDept,
      title: cleanTitle,
      role: (isAdmin ? 'Admin' : 'Staff') as EmployeeRole,
      monthlyAllowanceRm: selfProfile?.monthlyAllowanceRm ?? (isAdmin ? 400 : 300),
      needsWorkspaceInit: isVerifiedBootstrappedAdmin && !selfProfile,
    };
  }, [firebaseUser, isEmployee, isAdmin, selfProfile, isVerifiedBootstrappedAdmin]);

  const postNotice = useCallback(
    async (message: string) => {
      if (!firebaseUser || !isEmployee) return;
      const cleanBody = clampStr(message, 600);
      if (cleanBody.length < 3) return;
      const annId = `notice-${Date.now()}`;
      try {
        await setDoc(doc(db, 'announcements', annId), {
          title: 'Team Notice',
          body: cleanBody,
          category: 'Operations',
          authorUid: firebaseUser.uid,
          authorName: clampStr(selfProfile?.displayName || firebaseUser.displayName || 'Staff', 80),
          authorRole: isAdmin ? 'Store Admin' : 'Staff',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `announcements/${annId}`);
      }
    },
    [firebaseUser, isEmployee, isAdmin, selfProfile]
  );

  const removeNotice = useCallback(
    async (annId: string) => {
      if (!isEmployee) return;
      try {
        await deleteDoc(doc(db, 'announcements', sanitizeId(annId)));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `announcements/${annId}`);
      }
    },
    [isEmployee]
  );

  return {
    authReady,
    firebaseUser,
    authError,
    authLoading,
    profileChecked,
    isEmployee,
    isAdmin,
    currentEmployee: currentEmployeeSummary,
    selfAccessRequest,
    directory,
    accessRequests,
    inventoryRecords,
    catalogProducts,
    studioOrders,
    announcements,
    signInWithGoogle,
    signInWithCredentials,
    registerWithCredentials,
    signOutEmployee,
    bootstrapAdminWorkspace,
    submitAccessRequest,
    approveAccessRequest,
    declineAccessRequest,
    updateMemberStatus,
    saveInventoryItem,
    adjustInventoryStock,
    saveOrderToFirestore,
    updateStudioOrderStatus,
    postNotice,
    removeNotice,
  };
}
