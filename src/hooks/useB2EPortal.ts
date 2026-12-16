import { useCallback, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/catalog';
import { INITIAL_EMPLOYEES, SEED_SAMPLE_ORDERS } from '../data/employees';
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

interface DummyStaffSession {
  uid: string;
  staffCode: string;
  displayName: string;
  email: string;
  department: string;
  title: string;
  role: EmployeeRole;
}

const STORAGE_SESSION_KEY = 'tbt_dummy_staff_session_v1';
const STORAGE_INVENTORY_KEY = 'tbt_dummy_inventory_v1';
const STORAGE_ORDERS_KEY = 'tbt_dummy_orders_v1';
const STORAGE_DIRECTORY_KEY = 'tbt_dummy_directory_v1';
const STORAGE_NOTICES_KEY = 'tbt_dummy_notices_v1';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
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

function initialDirectory(): DirectoryMember[] {
  return INITIAL_EMPLOYEES.map((emp) => ({
    uid: emp.id,
    staffCode: emp.staffCode,
    displayName: emp.name,
    department: emp.department,
    title: emp.role === 'Admin' ? 'Store Admin' : 'Staff Member',
    role: emp.role,
    active: true,
    monthlyAllowanceRm: emp.monthlyAllowanceRm,
  }));
}

function initialOrders(): StudioOrderDoc[] {
  return SEED_SAMPLE_ORDERS.map((o) => ({
    ...o,
    itemLines: o.items.map((item) => `${item.quantity}x ${item.name} (${item.shade.name})`),
    staffUid: 'emp-1',
    handledByName: o.handledBy,
  }));
}

function formatNameFromUsername(raw: string): string {
  const local = raw.split('@')[0]?.trim() || 'Staff Member';
  return local
    .replace(/[._-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function useB2EPortal() {
  const [session, setSession] = useState<DummyStaffSession | null>(() =>
    readJson<DummyStaffSession | null>(STORAGE_SESSION_KEY, null)
  );
  const [directory, setDirectory] = useState<DirectoryMember[]>(() =>
    readJson<DirectoryMember[]>(STORAGE_DIRECTORY_KEY, initialDirectory())
  );
  const [inventoryOverrideMap, setInventoryOverrideMap] = useState<
    Record<string, InventoryRecord>
  >(() => readJson<Record<string, InventoryRecord>>(STORAGE_INVENTORY_KEY, {}));
  const [studioOrders, setStudioOrders] = useState<StudioOrderDoc[]>(() =>
    readJson<StudioOrderDoc[]>(STORAGE_ORDERS_KEY, initialOrders())
  );
  const [announcements, setAnnouncements] = useState<StaffAnnouncement[]>(() =>
    readJson<StaffAnnouncement[]>(STORAGE_NOTICES_KEY, [])
  );
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    writeJson(STORAGE_SESSION_KEY, session);
  }, [session]);

  useEffect(() => {
    writeJson(STORAGE_DIRECTORY_KEY, directory);
  }, [directory]);

  useEffect(() => {
    writeJson(STORAGE_INVENTORY_KEY, inventoryOverrideMap);
  }, [inventoryOverrideMap]);

  useEffect(() => {
    writeJson(STORAGE_ORDERS_KEY, studioOrders);
  }, [studioOrders]);

  useEffect(() => {
    writeJson(STORAGE_NOTICES_KEY, announcements);
  }, [announcements]);

  const inventoryRecords = useMemo<InventoryRecord[]>(() => {
    const mergedMap = new Map<string, InventoryRecord>();
    for (const p of PRODUCTS) {
      mergedMap.set(p.id, productToInventoryRecord(p));
    }
    for (const [id, rec] of Object.entries(inventoryOverrideMap)) {
      mergedMap.set(id, rec);
    }
    return Array.from(mergedMap.values());
  }, [inventoryOverrideMap]);

  const catalogProducts = useMemo<Product[]>(() => {
    const baseById = new Map(PRODUCTS.map((p) => [p.id, p]));
    return inventoryRecords
      .filter((rec) => rec.active !== false)
      .map((rec) => inventoryRecordToProduct(rec, baseById.get(rec.productId)));
  }, [inventoryRecords]);

  const signInDummy = useCallback(
    async (usernameOrEmail: string, _password?: string) => {
      setAuthError(null);
      const cleaned = usernameOrEmail.trim();
      if (!cleaned) {
        setAuthError('Please enter a username to continue.');
        return;
      }

      const lower = cleaned.toLowerCase();
      const matched = INITIAL_EMPLOYEES.find(
        (emp) =>
          emp.email.toLowerCase() === lower ||
          emp.email.split('@')[0].toLowerCase() === lower ||
          emp.staffCode.toLowerCase() === lower ||
          emp.name.toLowerCase() === lower
      );

      if (matched) {
        setSession({
          uid: matched.id,
          staffCode: matched.staffCode,
          displayName: matched.name,
          email: matched.email,
          department: matched.department,
          title: matched.role === 'Admin' ? 'Store Admin' : 'Staff Member',
          role: matched.role,
        });
        return;
      }

      const displayName = formatNameFromUsername(cleaned);
      const slug = lower.replace(/[^a-z0-9._-]/g, '') || 'staff';
      const email = cleaned.includes('@') ? cleaned : `${slug}@tudungsbytrisha.my`;

      setSession({
        uid: `dummy-${slug}`,
        staffCode: 'TBT-STAFF',
        displayName,
        email,
        department: 'Store Operations',
        title: 'Store Staff',
        role: 'Admin',
      });
    },
    []
  );

  const signUpWithCredentials = useCallback(
    async (displayName: string, usernameOrEmail: string, _password?: string) => {
      setAuthError(null);
      const cleanedUser = usernameOrEmail.trim();
      const cleanedName = displayName.trim();
      if (!cleanedName || !cleanedUser) {
        setAuthError('Please enter your full name and username.');
        return;
      }

      const lower = cleanedUser.toLowerCase();
      const slug = lower.replace(/[^a-z0-9._-]/g, '') || `staff-${Date.now()}`;
      const email = cleanedUser.includes('@') ? cleanedUser : `${slug}@tudungsbytrisha.my`;
      const uid = `dummy-${slug}`;

      let nextCode = `TBT-${String(directory.length + 1).padStart(3, '0')}`;
      setDirectory((prev) => {
        const existing = prev.find((m) => m.uid === uid);
        if (existing) {
          nextCode = existing.staffCode;
          return prev;
        }
        nextCode = `TBT-${String(prev.length + 1).padStart(3, '0')}`;
        return [
          ...prev,
          {
            uid,
            staffCode: nextCode,
            displayName: cleanedName,
            department: 'Store Operations',
            title: 'Staff Member',
            role: 'Staff',
            active: true,
            monthlyAllowanceRm: 300,
          },
        ];
      });

      setSession({
        uid,
        staffCode: nextCode,
        displayName: cleanedName,
        email,
        department: 'Store Operations',
        title: 'Staff Member',
        role: 'Admin',
      });
    },
    [directory.length]
  );

  const signOutEmployee = useCallback(async () => {
    setSession(null);
    setAuthError(null);
  }, []);

  const updateMemberStatus = useCallback(
    async (uid: string, active: boolean, role: EmployeeRole) => {
      setDirectory((prev) =>
        prev.map((m) => (m.uid === uid ? { ...m, active, role } : m))
      );
    },
    []
  );

  const saveInventoryItem = useCallback(async (item: InventoryRecord) => {
    const cleanId = item.productId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
    if (!cleanId) return;
    const normalized: InventoryRecord = {
      ...item,
      productId: cleanId,
      name: item.name.trim().slice(0, 80),
      collection: item.collection.trim().slice(0, 60) || item.category,
      price: Math.max(0, Math.min(5000, Number(item.price) || 0)),
      stock: Math.max(0, Math.min(10000, Math.round(Number(item.stock) || 0))),
      description: item.description.trim().slice(0, 500) || 'Lightweight breathable shawl.',
      imageUrl: item.imageUrl.trim() || '/assets/aistudio/IMG_0737_c2bbacce.jpeg',
      shadeName: item.shadeName.trim().slice(0, 60) || 'Signature Shade',
      shadeHex: item.shadeHex.trim().slice(0, 16) || '#D1568C',
      active: Boolean(item.active),
    };
    setInventoryOverrideMap((prev) => ({ ...prev, [cleanId]: normalized }));
  }, []);

  const adjustInventoryStock = useCallback(
    async (productId: string, nextStock: number) => {
      const safeStock = Math.max(0, Math.min(10000, Math.round(nextStock)));
      const current = inventoryRecords.find((r) => r.productId === productId);
      if (!current) return;
      await saveInventoryItem({ ...current, stock: safeStock });
    },
    [inventoryRecords, saveInventoryItem]
  );

  const saveOrderToFirestore = useCallback(
    async (order: OrderRecord) => {
      const newOrder: StudioOrderDoc = {
        ...order,
        itemLines: order.items.map((i) => `${i.quantity}x ${i.name} (${i.shade.name})`),
        staffUid: session?.uid ?? 'storefront',
        handledByName: session?.displayName,
      };
      setStudioOrders((prev) => [newOrder, ...prev]);
    },
    [session]
  );

  const updateStudioOrderStatus = useCallback(
    async (orderNumber: string, status: OrderStatus) => {
      setStudioOrders((prev) =>
        prev.map((o) =>
          o.orderNumber === orderNumber
            ? { ...o, status, handledByName: session?.displayName ?? 'Staff' }
            : o
        )
      );
    },
    [session]
  );

  const postNotice = useCallback(
    async (message: string) => {
      const cleanBody = message.trim().slice(0, 600);
      if (cleanBody.length < 2) return;
      const newNotice: StaffAnnouncement = {
        id: `notice-${Date.now()}`,
        title: 'Team Notice',
        body: cleanBody,
        category: 'Operations',
        authorName: session?.displayName ?? 'Staff',
        authorRole: session?.title ?? 'Staff',
        createdAt: new Date().toISOString(),
      };
      setAnnouncements((prev) => [newNotice, ...prev]);
    },
    [session]
  );

  const removeNotice = useCallback(async (annId: string) => {
    setAnnouncements((prev) => prev.filter((n) => n.id !== annId));
  }, []);

  const currentEmployee = useMemo(() => {
    if (!session) return null;
    return {
      uid: session.uid,
      email: session.email,
      staffCode: session.staffCode,
      displayName: session.displayName,
      department: session.department,
      title: session.title,
      role: session.role,
      monthlyAllowanceRm: 300,
      needsWorkspaceInit: false,
    };
  }, [session]);

  return {
    authReady: true,
    authLoading: false,
    authError,
    isEmployee: Boolean(session),
    isAdmin: Boolean(session),
    currentEmployee,
    directory,
    inventoryRecords,
    catalogProducts,
    studioOrders,
    announcements,
    signInWithCredentials: signInDummy,
    signUpWithCredentials,
    signOutEmployee,
    updateMemberStatus,
    saveInventoryItem,
    adjustInventoryStock,
    saveOrderToFirestore,
    updateStudioOrderStatus,
    postNotice,
    removeNotice,
  };
}
