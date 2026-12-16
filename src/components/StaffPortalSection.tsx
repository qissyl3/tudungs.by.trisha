import {
  AlertTriangle,
  ClipboardList,
  Eye,
  EyeOff,
  LogOut,
  PackageCheck,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AccessRequestDoc,
  DirectoryMember,
  InventoryRecord,
  StudioOrderDoc,
} from '../hooks/useB2EPortal';
import type {
  EmployeeRole,
  FabricType,
  OrderRecord,
  OrderStatus,
  ProductCategory,
  StaffAnnouncement,
} from '../types/store';

type PortalTab = 'restock' | 'inventory' | 'orders' | 'directory';
type InventoryFilter = 'all' | 'soldout' | 'low';
type OrderQueueFilter = 'all' | 'pending' | 'dispatched';

interface StaffPortalSectionProps {
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  profileChecked: boolean;
  firebaseUserEmail: string | null;
  firebaseUserName: string | null;
  isEmployee: boolean;
  isAdmin: boolean;
  currentEmployee: {
    uid: string;
    email: string;
    staffCode: string;
    displayName: string;
    department: string;
    title: string;
    role: EmployeeRole;
    monthlyAllowanceRm: number;
    needsWorkspaceInit: boolean;
  } | null;
  selfAccessRequest: AccessRequestDoc | null;
  directory: DirectoryMember[];
  accessRequests: AccessRequestDoc[];
  inventoryRecords: InventoryRecord[];
  studioOrders: StudioOrderDoc[];
  localOrders: OrderRecord[];
  notices: StaffAnnouncement[];
  onSignIn: () => Promise<void>;
  onSignInWithCredentials: (usernameOrEmail: string, password: string) => Promise<void>;
  onRegisterWithCredentials: (
    displayName: string,
    usernameOrEmail: string,
    password: string
  ) => Promise<void>;
  onSignOut: () => Promise<void>;
  onBootstrapWorkspace: () => Promise<void>;
  onSubmitAccessRequest: (department: string, note: string) => Promise<void>;
  onApproveAccessRequest: (
    req: AccessRequestDoc,
    role: EmployeeRole,
    staffCode: string,
    title: string
  ) => Promise<void>;
  onDeclineAccessRequest: (uid: string) => Promise<void>;
  onUpdateMemberStatus: (uid: string, active: boolean, role: EmployeeRole) => Promise<void>;
  onAdjustStock: (productId: string, nextStock: number) => Promise<void>;
  onSaveInventoryItem: (item: InventoryRecord) => Promise<void>;
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus) => Promise<void>;
  onPostNotice: (message: string) => Promise<void>;
  onDeleteNotice: (id: string) => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Confirmed — Preparing Parcel',
  'Quality Check Complete',
  'Dispatched with Courier',
];

const CATEGORIES: ProductCategory[] = [
  'Bunga Series',
  'Shimmer & Stripes',
  'Sequin Pop',
  'Classics',
];

const FABRICS: FabricType[] = [
  'Floral Sheer Chiffon',
  'Lurex Stripe Chiffon',
  'Sequin Shimmer Shawl',
  'Glitter Crinkle Shawl',
];

const STUDIO_PHOTO_PRESETS = [
  { label: 'Bunga Hotpink Look', url: '/assets/aistudio/IMG_0737_c2bbacce.jpeg' },
  { label: 'Bunga Electric Look', url: '/assets/aistudio/IMG_0745_d00d9ce4.jpeg' },
  { label: 'Bunga Maisarah Blush', url: '/assets/aistudio/IMG_0733_8f4ec9e0.jpeg' },
  { label: 'Bunga Noir Blossom', url: '/assets/aistudio/IMG_0731_b30fa6e2.jpeg' },
  { label: 'Suhaila Rosewood Sequin', url: '/assets/aistudio/IMG_0739_f6941af2.jpeg' },
  { label: 'Suhaila Champagne Gold', url: '/assets/aistudio/IMG_0740_91173b76.jpeg' },
  { label: 'Electric Silverline', url: '/assets/aistudio/IMG_0735_f3db8e7a.jpeg' },
  { label: 'Sea Stripes Aqua', url: '/assets/aistudio/IMG_0734_274e7543.jpeg' },
  { label: 'Midnight Shimmer', url: '/assets/aistudio/IMG_0742_5cbb2cdd.jpeg' },
  { label: 'Ivory Butter Mist', url: '/assets/aistudio/IMG_0738_8fc8387c.jpeg' },
];

function slugifyProductId(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Date.now().toString(36).slice(-4);
  return `${base || 'shawl'}-${suffix}`;
}

export function StaffPortalSection({
  authReady,
  authLoading,
  authError,
  profileChecked,
  firebaseUserEmail,
  firebaseUserName,
  isEmployee,
  isAdmin,
  currentEmployee,
  selfAccessRequest,
  directory,
  accessRequests,
  inventoryRecords,
  studioOrders,
  localOrders,
  notices,
  onSignIn,
  onSignInWithCredentials,
  onRegisterWithCredentials,
  onSignOut,
  onBootstrapWorkspace,
  onSubmitAccessRequest,
  onApproveAccessRequest,
  onDeclineAccessRequest,
  onUpdateMemberStatus,
  onAdjustStock,
  onSaveInventoryItem,
  onUpdateOrderStatus,
  onPostNotice,
  onDeleteNotice,
}: StaffPortalSectionProps) {
  const [activeTab, setActiveTab] = useState<PortalTab>('restock');
  const [invFilter, setInvFilter] = useState<InventoryFilter>('all');
  const [orderFilter, setOrderFilter] = useState<OrderQueueFilter>('all');
  const [busyAction, setBusyAction] = useState(false);
  const [noticeText, setNoticeText] = useState('');
  const [postingNotice, setPostingNotice] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginName, setLoginName] = useState('');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [savingStockId, setSavingStockId] = useState<string | null>(null);
  const [restockDrafts, setRestockDrafts] = useState<Record<string, string>>({});
  const [stockFeedback, setStockFeedback] = useState<string | null>(null);

  // Onboarding request state
  const [reqDept, setReqDept] = useState('Packing & Fulfilment');
  const [reqNote, setReqNote] = useState('');

  // Inventory & Order search state
  const [invSearch, setInvSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Item Editor state (Add new or Edit existing shawl item)
  const [editorMode, setEditorMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [draftItem, setDraftItem] = useState<InventoryRecord>({
    productId: '',
    name: '',
    collection: 'Bunga Series',
    category: 'Bunga Series',
    fabric: 'Floral Sheer Chiffon',
    price: 35,
    stock: 20,
    dimensions: '180cm × 70cm',
    description: '',
    careInstructions: 'Cold hand wash gently. Hang dry in shade.',
    featuredTag: '',
    imageUrl: STUDIO_PHOTO_PRESETS[0].url,
    shadeName: '',
    shadeHex: '#D1568C',
    active: true,
  });

  // Approval inputs per access request uid
  const [approvalDrafts, setApprovalDrafts] = useState<
    Record<string, { code: string; title: string; role: EmployeeRole }>
  >({});

  const activeSkuCount = useMemo(
    () => inventoryRecords.filter((r) => r.active !== false).length,
    [inventoryRecords]
  );

  const soldOutItems = useMemo(
    () => inventoryRecords.filter((r) => r.stock <= 0),
    [inventoryRecords]
  );

  const lowStockItems = useMemo(
    () => inventoryRecords.filter((r) => r.stock > 0 && r.stock <= 12),
    [inventoryRecords]
  );

  const filteredInventory = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return inventoryRecords.filter((rec) => {
      if (invFilter === 'soldout' && rec.stock > 0) return false;
      if (invFilter === 'low' && (rec.stock <= 0 || rec.stock > 12)) return false;
      if (!q) return true;
      return (
        rec.name.toLowerCase().includes(q) ||
        rec.collection.toLowerCase().includes(q) ||
        rec.fabric.toLowerCase().includes(q) ||
        rec.shadeName.toLowerCase().includes(q)
      );
    });
  }, [inventoryRecords, invSearch, invFilter]);

  const filteredStudioOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return studioOrders.filter((o) => {
      if (orderFilter === 'pending' && o.status === 'Dispatched with Courier') return false;
      if (orderFilter === 'dispatched' && o.status !== 'Dispatched with Courier') return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        o.customer.city.toLowerCase().includes(q)
      );
    });
  }, [studioOrders, orderSearch, orderFilter]);

  const pendingAccessRequests = useMemo(
    () => accessRequests.filter((r) => r.status === 'Pending'),
    [accessRequests]
  );

  const handleQuickStockUpdate = async (rec: InventoryRecord, nextStock: number) => {
    const clamped = Math.max(0, Math.min(10000, Math.round(nextStock)));
    setSavingStockId(rec.productId);
    try {
      await onAdjustStock(rec.productId, clamped);
      setRestockDrafts((prev) => ({ ...prev, [rec.productId]: String(clamped) }));
      setStockFeedback(
        clamped === 0
          ? `Marked "${rec.name}" as Sold Out (0 left).`
          : `Updated "${rec.name}" stock to ${clamped} pieces.`
      );
    } finally {
      setSavingStockId(null);
    }
  };

  const openNewItemForm = () => {
    setStockFeedback(null);
    setEditorMode('create');
    setDraftItem({
      productId: '',
      name: '',
      collection: 'Bunga Series',
      category: 'Bunga Series',
      fabric: 'Floral Sheer Chiffon',
      price: 35,
      stock: 20,
      dimensions: '180cm × 70cm',
      description: '',
      careInstructions: 'Cold hand wash gently. Hang dry in shade.',
      featuredTag: 'New Arrival',
      imageUrl: STUDIO_PHOTO_PRESETS[0].url,
      shadeName: '',
      shadeHex: '#D1568C',
      active: true,
    });
  };

  const openEditItemForm = (rec: InventoryRecord) => {
    setStockFeedback(null);
    setEditorMode('edit');
    setDraftItem({
      ...rec,
      dimensions: rec.dimensions ?? '180cm × 70cm',
      careInstructions: rec.careInstructions ?? 'Cold hand wash gently. Hang dry in shade.',
      featuredTag: rec.featuredTag ?? '',
    });
  };

  // 1. Loading auth state
  if (!authReady) {
    return (
      <section className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-10 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B]">
              Employee Portal
            </p>
            <h1 className="font-display text-3xl text-[#2D1D24]">Checking employee session...</h1>
          </div>
        </div>
      </section>
    );
  }

  // 2. Unauthenticated Staff Login Form
  if (!firebaseUserEmail) {
    return (
      <section id="staff-login" className="py-8 sm:py-14">
        <div className="max-w-md mx-auto px-4 sm:px-6">
          <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="space-y-1 text-center">
              <h1 className="font-display text-3xl text-[#2D1D24]">Staff Login</h1>
              <p className="text-xs text-[#6B4A58]">
                {authMode === 'login'
                  ? 'Sign in to access stock updates and the staff portal.'
                  : 'Create your staff account to request portal access.'}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 bg-[#FCE4EC] border border-[#E59BB5] rounded-md text-xs text-[#8C284B]"
              >
                {authError}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!loginIdentifier.trim() || !loginPassword) return;
                if (authMode === 'register') {
                  await onRegisterWithCredentials(loginName, loginIdentifier, loginPassword);
                } else {
                  await onSignInWithCredentials(loginIdentifier, loginPassword);
                }
              }}
              className="space-y-3.5"
            >
              {authMode === 'register' && (
                <div>
                  <label
                    htmlFor="staff-fullname"
                    className="block text-xs font-semibold text-[#2D1D24] mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="staff-fullname"
                    type="text"
                    required
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder="e.g. Amirah Sofia"
                    className="w-full px-3 py-2.5 text-sm bg-[#FDF8FA] border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="staff-username"
                  className="block text-xs font-semibold text-[#2D1D24] mb-1"
                >
                  Username or Email
                </label>
                <input
                  id="staff-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="username or staff@tudungsbytrisha.my"
                  className="w-full px-3 py-2.5 text-sm bg-[#FDF8FA] border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                />
              </div>

              <div>
                <label
                  htmlFor="staff-password"
                  className="block text-xs font-semibold text-[#2D1D24] mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="staff-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-3 pr-10 py-2.5 text-sm bg-[#FDF8FA] border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B4A58] hover:text-[#2D1D24] cursor-pointer p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 px-5 bg-[#D1568C] hover:bg-[#BA3E75] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Log In'
                    : 'Create Staff Account'}
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#F7DCE7]" />
              <span className="shrink mx-3 text-xs text-[#8A6574]">or</span>
              <div className="flex-grow border-t border-[#F7DCE7]" />
            </div>

            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onSignIn()}
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 bg-white hover:bg-[#FDF8FA] border border-[#F1C6D8] hover:border-[#D1568C] disabled:opacity-60 text-[#2D1D24] text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#4E868B] shrink-0" />
              <span>Sign in with Google</span>
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setAuthMode((m) => (m === 'login' ? 'register' : 'login'))}
                className="text-xs font-medium text-[#4E868B] hover:text-[#3A6A6E] underline underline-offset-4 cursor-pointer"
              >
                {authMode === 'login'
                  ? 'New staff member? Create account'
                  : 'Already have an account? Log In'}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 3. Signed in, verifying directory profile
  if (!profileChecked) {
    return (
      <section className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-10 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B]">
              Verifying Staff Access
            </p>
            <h1 className="font-display text-3xl text-[#2D1D24]">Loading employee directory...</h1>
          </div>
        </div>
      </section>
    );
  }

  // 4. Signed in but not yet approved employee
  if (!isEmployee || !currentEmployee) {
    return (
      <section className="py-8 sm:py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#F7DCE7]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B]">
                  Employee Onboarding
                </p>
                <h1 className="font-display text-3xl text-[#2D1D24] mt-1">
                  Request Staff Portal Access
                </h1>
                <p className="text-xs text-[#6B4A58] mt-1">
                  Signed in as {firebaseUserName ?? 'Team Member'} · {firebaseUserEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FDF3F8] border border-[#F1C6D8] hover:border-[#D1568C] text-[#6B4A58] hover:text-[#2D1D24] rounded-md cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {selfAccessRequest ? (
              <div className="space-y-4">
                <div className="p-4 bg-[#FDF8FA] border border-[#F1C6D8] rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#2D1D24]">
                      Department: {selfAccessRequest.department}
                    </span>
                    <span
                      className={`font-semibold ${
                        selfAccessRequest.status === 'Declined'
                          ? 'text-[#BA3E75]'
                          : 'text-[#4E868B]'
                      }`}
                    >
                      Status: {selfAccessRequest.status}
                    </span>
                  </div>
                  {selfAccessRequest.note && (
                    <p className="text-xs text-[#5C3F4C]">Note: {selfAccessRequest.note}</p>
                  )}
                </div>
                <p className="text-xs text-[#6B4A58] leading-relaxed">
                  {selfAccessRequest.status === 'Pending'
                    ? 'Your request is waiting for approval by a Tudungs.by.trisha Admin. Once approved, refresh or reopen this page to enter the workspace.'
                    : 'Please contact your studio manager if your onboarding status needs review.'}
                </p>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusyAction(true);
                  try {
                    await onSubmitAccessRequest(reqDept, reqNote);
                  } finally {
                    setBusyAction(false);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="req-dept"
                    className="block text-xs font-semibold text-[#2D1D24] mb-1"
                  >
                    Department / Team
                  </label>
                  <select
                    id="req-dept"
                    value={reqDept}
                    onChange={(e) => setReqDept(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  >
                    <option value="Packing & Fulfilment">Packing &amp; Fulfilment</option>
                    <option value="Brand & Marketing">Brand &amp; Marketing</option>
                    <option value="Creative Studio">Creative Studio</option>
                    <option value="Merchandising & Curation">Merchandising &amp; Curation</option>
                    <option value="Customer Care">Customer Care</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="req-note"
                    className="block text-xs font-semibold text-[#2D1D24] mb-1"
                  >
                    Role / Message to Admin
                  </label>
                  <textarea
                    id="req-note"
                    rows={3}
                    value={reqNote}
                    onChange={(e) => setReqNote(e.target.value)}
                    placeholder="Briefly state your role or shift team..."
                    className="w-full px-3 py-2 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busyAction}
                  className="w-full py-3 px-5 bg-[#D1568C] hover:bg-[#BA3E75] disabled:opacity-60 text-white text-sm font-semibold rounded-md cursor-pointer"
                >
                  {busyAction ? 'Submitting...' : 'Submit Access Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 5. Verified Staff Workspace
  return (
    <section className="py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Staff Header */}
        <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#FCE4EE] border border-[#F1C6D8] flex items-center justify-center font-display text-xl font-semibold text-[#BA3E75] shrink-0">
              {currentEmployee.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4E868B]">
                {currentEmployee.staffCode} · {currentEmployee.role}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl text-[#2D1D24] mt-0.5">
                Welcome back, {currentEmployee.displayName}
              </h1>
              <p className="text-xs text-[#6B4A58] mt-0.5">
                {currentEmployee.title} · {currentEmployee.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#FDF3F8] border border-[#F1C6D8] hover:border-[#D1568C] text-[#6B4A58] hover:text-[#2D1D24] rounded-md cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* One-time Admin Workspace Initializer */}
        {currentEmployee.needsWorkspaceInit && (
          <div className="bg-[#E9F5F5] border border-[#B5DADD] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2E5D61]">
                First-Time Store Setup
              </p>
              <p className="text-sm text-[#2D1D24] font-medium mt-1">
                Load your staff profile and shawl stock list into the portal so your team can start updating stock.
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction}
              onClick={async () => {
                setBusyAction(true);
                try {
                  await onBootstrapWorkspace();
                } finally {
                  setBusyAction(false);
                }
              }}
              className="px-5 py-2.5 bg-[#4E868B] hover:bg-[#3A6A6E] disabled:opacity-60 text-white text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              {busyAction ? 'Setting up...' : 'Set Up Staff Portal'}
            </button>
          </div>
        )}

        {/* 3-Column Plain-Language Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-5">
            <p className="text-xs text-[#6B4A58]">Sold Out (0 Left)</p>
            <p
              className={`font-display text-3xl font-semibold mt-1 tabular-nums ${
                soldOutItems.length > 0 ? 'text-[#BA3E75]' : 'text-[#4E868B]'
              }`}
            >
              {soldOutItems.length}
            </p>
          </div>
          <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-5">
            <p className="text-xs text-[#6B4A58]">Low Stock (1–12 Left)</p>
            <p
              className={`font-display text-3xl font-semibold mt-1 tabular-nums ${
                lowStockItems.length > 0 ? 'text-[#BA3E75]' : 'text-[#4E868B]'
              }`}
            >
              {lowStockItems.length}
            </p>
          </div>
          <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-5">
            <p className="text-xs text-[#6B4A58]">Total Shawl Designs</p>
            <p className="font-display text-3xl font-semibold text-[#2D1D24] mt-1 tabular-nums">
              {activeSkuCount}
            </p>
          </div>
        </div>

        {/* Simple 4-Tab Navigation */}
        <div
          role="tablist"
          aria-label="Staff portal sections"
          className="flex items-center gap-1 p-1 bg-white/85 border border-[#F1C6D8] rounded-lg overflow-x-auto"
        >
          {(
            [
              {
                id: 'restock',
                label:
                  soldOutItems.length > 0
                    ? `Sold Out (${soldOutItems.length})`
                    : 'Sold Out',
                icon: PackagePlus,
              },
              { id: 'inventory', label: 'All Shawls & Stock', icon: ClipboardList },
              { id: 'orders', label: 'Customer Orders', icon: PackageCheck },
              {
                id: 'directory',
                label:
                  isAdmin && pendingAccessRequests.length > 0
                    ? `Team (${pendingAccessRequests.length} New)`
                    : 'Team',
                icon: Users,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D1568C] text-white shadow-xs'
                    : 'text-[#6B4A58] hover:text-[#2D1D24]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Shared Stock Feedback Notice */}
        {stockFeedback && (activeTab === 'restock' || activeTab === 'inventory') && (
          <div className="px-4 py-3 bg-[#E9F5F5] border border-[#B5DADD] rounded-lg text-xs text-[#2E5D61] flex items-center justify-between gap-3">
            <span>{stockFeedback}</span>
            <button
              type="button"
              onClick={() => setStockFeedback(null)}
              className="text-[#2E5D61] hover:text-[#2D1D24] cursor-pointer"
              aria-label="Dismiss stock update notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* TAB 1: Sold Out & Restock */}
        {activeTab === 'restock' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl text-[#2D1D24]">
                  Update Sold-Out &amp; Low Stock
                </h2>
                <p className="text-xs text-[#6B4A58] mt-1">
                  Enter new stock numbers when a shawl sells out. The shop page updates right away.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInvFilter('all');
                  setActiveTab('inventory');
                }}
                className="px-4 py-2 text-xs font-semibold bg-white border border-[#F1C6D8] hover:border-[#D1568C] text-[#2D1D24] rounded-md cursor-pointer whitespace-nowrap shrink-0"
              >
                View All Shawls
              </button>
            </div>

            {/* Section A: Sold Out Items (0 left) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#F1C6D8] pb-2">
                <h3 className="font-display text-xl text-[#2D1D24] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#BA3E75]" />
                  <span>Sold Out Shawls ({soldOutItems.length})</span>
                </h3>
                <span className="text-xs text-[#6B4A58]">0 pieces left</span>
              </div>

              {soldOutItems.length === 0 ? (
                <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-8 text-center space-y-3">
                  <p className="font-display text-xl text-[#2D1D24]">
                    All shawls currently have stock
                  </p>
                  <p className="text-xs text-[#6B4A58] max-w-lg mx-auto leading-relaxed">
                    Nothing is sold out right now. If any shawl finishes in store, mark it as{' '}
                    <strong>0</strong> in <strong>All Shawls &amp; Stock</strong> so it shows here for
                    restocking.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {soldOutItems.map((rec) => {
                    const draftVal = restockDrafts[rec.productId] ?? '20';
                    const isBusy = savingStockId === rec.productId;
                    return (
                      <div
                        key={rec.productId}
                        className="bg-white border border-[#E59BB5] rounded-xl p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={rec.imageUrl}
                              alt={rec.name}
                              className="w-14 h-14 rounded-lg object-cover object-top border border-[#F1C6D8] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BA3E75]">
                                Sold Out · 0 Units
                              </p>
                              <h4 className="font-semibold text-sm text-[#2D1D24] truncate">
                                {rec.name}
                              </h4>
                              <p className="text-xs text-[#6B4A58] truncate">
                                {rec.collection} · {rec.shadeName}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#2D1D24] tabular-nums shrink-0">
                            RM {rec.price.toFixed(2)}
                          </span>
                        </div>

                        <div className="pt-3 border-t border-[#F7DCE7] flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {[10, 25, 50].map((qty) => (
                              <button
                                key={qty}
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleQuickStockUpdate(rec, qty)}
                                className="px-2.5 py-1.5 text-xs font-semibold bg-[#FDF8FA] border border-[#F1C6D8] hover:border-[#4E868B] hover:text-[#2E5D61] rounded-md cursor-pointer tabular-nums disabled:opacity-60"
                              >
                                +{qty}
                              </button>
                            ))}
                          </div>

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              void handleQuickStockUpdate(rec, Number(draftVal) || 0);
                            }}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="number"
                              min={0}
                              max={10000}
                              aria-label={`New stock quantity for ${rec.name}`}
                              value={draftVal}
                              onChange={(e) =>
                                setRestockDrafts((prev) => ({
                                  ...prev,
                                  [rec.productId]: e.target.value,
                                }))
                              }
                              className="w-20 px-2.5 py-1.5 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md tabular-nums"
                            />
                            <button
                              type="submit"
                              disabled={isBusy}
                              className="px-3.5 py-1.5 bg-[#4E868B] hover:bg-[#3A6A6E] disabled:opacity-60 text-white text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap"
                            >
                              {isBusy ? 'Saving...' : 'Restock'}
                            </button>
                          </form>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section B: Low Stock Items (1–12 units) + Quick Mark Sold Out */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#F1C6D8] pb-2">
                <h3 className="font-display text-xl text-[#2D1D24]">
                  Low Stock Watchlist ({lowStockItems.length})
                </h3>
                <span className="text-xs text-[#6B4A58]">1 to 12 units remaining</span>
              </div>

              {lowStockItems.length === 0 ? (
                <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-6 text-center text-xs text-[#6B4A58]">
                  No shawls are in the low-stock warning range right now.
                </div>
              ) : (
                <div className="bg-white/95 border border-[#F1C6D8] rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#F1C6D8] bg-[#FDF8FA] text-[#6B4A58] uppercase tracking-[0.06em] text-[11px]">
                        <th className="py-3 px-4 font-semibold">Shawl</th>
                        <th className="py-3 px-4 font-semibold">Collection</th>
                        <th className="py-3 px-4 font-semibold text-right">Current Stock</th>
                        <th className="py-3 px-4 font-semibold text-right">Update Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F7DCE7]">
                      {lowStockItems.map((rec) => {
                        const draftVal = restockDrafts[rec.productId] ?? String(rec.stock + 20);
                        const isBusy = savingStockId === rec.productId;
                        return (
                          <tr key={rec.productId} className="hover:bg-[#FDF8FA]">
                            <td className="py-3 px-4 font-semibold text-[#2D1D24] whitespace-nowrap">
                              {rec.name}
                            </td>
                            <td className="py-3 px-4 text-[#6B4A58] whitespace-nowrap">
                              {rec.collection} · {rec.shadeName}
                            </td>
                            <td className="py-3 px-4 text-right font-semibold text-[#BA3E75] tabular-nums whitespace-nowrap">
                              {rec.stock} units
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <input
                                  type="number"
                                  min={0}
                                  max={10000}
                                  aria-label={`Set stock for ${rec.name}`}
                                  value={draftVal}
                                  onChange={(e) =>
                                    setRestockDrafts((prev) => ({
                                      ...prev,
                                      [rec.productId]: e.target.value,
                                    }))
                                  }
                                  className="w-20 px-2.5 py-1 text-xs bg-white border border-[#F1C6D8] rounded tabular-nums"
                                />
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleQuickStockUpdate(rec, Number(draftVal) || 0)
                                  }
                                  className="px-3 py-1 bg-[#4E868B] hover:bg-[#3A6A6E] disabled:opacity-60 text-white rounded text-xs font-semibold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleQuickStockUpdate(rec, 0)}
                                  className="px-2.5 py-1 bg-white border border-[#F1C6D8] hover:border-[#BA3E75] text-[#BA3E75] rounded text-xs font-semibold cursor-pointer"
                                >
                                  Set Sold Out
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Stock & Item Management */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-[#2D1D24]">
                  All Shawls &amp; Stock
                </h2>
                <p className="text-xs text-[#6B4A58]">
                  Mark out-of-stock shawls as 0, update stock counts, edit prices, or add a new shawl.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 p-1 bg-white border border-[#F1C6D8] rounded-md">
                  {(
                    [
                      { id: 'all', label: `All (${inventoryRecords.length})` },
                      { id: 'soldout', label: `Sold Out (${soldOutItems.length})` },
                      { id: 'low', label: `Low (${lowStockItems.length})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setInvFilter(f.id)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer whitespace-nowrap tabular-nums ${
                        invFilter === f.id
                          ? 'bg-[#D1568C] text-white'
                          : 'text-[#6B4A58] hover:text-[#2D1D24]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-[#8A6574] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Filter shawl or shade..."
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#F1C6D8] rounded-md"
                  />
                </div>

                <button
                  type="button"
                  onClick={openNewItemForm}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D1568C] hover:bg-[#BA3E75] text-white text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Shawl</span>
                </button>
              </div>
            </div>

            {soldOutItems.length > 0 && invFilter !== 'soldout' && (
              <div className="px-4 py-3 bg-[#FCE4EC] border border-[#E59BB5] rounded-lg flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8C284B]">
                  {soldOutItems.length} shawl{soldOutItems.length === 1 ? ' is' : 's are'} currently{' '}
                  <strong>Sold Out (0 left)</strong> on the shop page.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('restock')}
                  className="px-3 py-1.5 bg-[#BA3E75] hover:bg-[#9D2E60] text-white text-xs font-semibold rounded cursor-pointer whitespace-nowrap"
                >
                  Update Sold Out Stock
                </button>
              </div>
            )}

            {/* Add / Edit Item Form */}
            {editorMode !== 'closed' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const cleanName = draftItem.name.trim();
                  const cleanShade = draftItem.shadeName.trim() || 'Signature Shade';
                  const cleanDesc =
                    draftItem.description.trim() ||
                    'Lightweight breathable shawl crafted for Malaysian weather.';
                  if (cleanName.length < 2) return;

                  setBusyAction(true);
                  try {
                    const productId =
                      editorMode === 'create'
                        ? slugifyProductId(cleanName)
                        : draftItem.productId;
                    await onSaveInventoryItem({
                      ...draftItem,
                      productId,
                      name: cleanName,
                      collection: draftItem.collection.trim() || draftItem.category,
                      shadeName: cleanShade,
                      shadeHex: draftItem.shadeHex.trim() || '#D1568C',
                      description: cleanDesc,
                      price: Math.max(0, Number(draftItem.price) || 0),
                      stock: Math.max(0, Math.round(Number(draftItem.stock) || 0)),
                    });
                    setStockFeedback(
                      editorMode === 'create'
                        ? `Added "${cleanName}" to live studio inventory.`
                        : `Saved updates for "${cleanName}".`
                    );
                    setEditorMode('closed');
                  } finally {
                    setBusyAction(false);
                  }
                }}
                className="bg-white border border-[#F1C6D8] rounded-xl p-6 space-y-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#F7DCE7]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4E868B]">
                      {editorMode === 'create' ? 'New Storefront Item' : 'Edit Catalog Item'}
                    </p>
                    <h3 className="font-display text-2xl text-[#2D1D24]">
                      {editorMode === 'create' ? 'Add New Shawl Drop' : draftItem.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditorMode('closed')}
                    aria-label="Close item editor"
                    className="p-1.5 text-[#6B4A58] hover:text-[#2D1D24] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="item-name"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Shawl Name *
                    </label>
                    <input
                      id="item-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={draftItem.name}
                      onChange={(e) => setDraftItem((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Bunga Lavender"
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-cat"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Collection / Category
                    </label>
                    <select
                      id="item-cat"
                      value={draftItem.category}
                      onChange={(e) => {
                        const cat = e.target.value as ProductCategory;
                        setDraftItem((p) => ({ ...p, category: cat, collection: cat }));
                      }}
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="item-fabric"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Fabric Type
                    </label>
                    <select
                      id="item-fabric"
                      value={draftItem.fabric}
                      onChange={(e) =>
                        setDraftItem((p) => ({ ...p, fabric: e.target.value as FabricType }))
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                    >
                      {FABRICS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="item-price"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Retail Price (RM) *
                    </label>
                    <input
                      id="item-price"
                      type="number"
                      min={1}
                      max={5000}
                      step="1"
                      required
                      value={draftItem.price}
                      onChange={(e) =>
                        setDraftItem((p) => ({ ...p, price: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-stock"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Stock Quantity (Units) *
                    </label>
                    <input
                      id="item-stock"
                      type="number"
                      min={0}
                      max={10000}
                      step="1"
                      required
                      value={draftItem.stock}
                      onChange={(e) =>
                        setDraftItem((p) => ({ ...p, stock: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-tag"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Featured Label (Optional)
                    </label>
                    <input
                      id="item-tag"
                      type="text"
                      maxLength={40}
                      value={draftItem.featuredTag ?? ''}
                      onChange={(e) =>
                        setDraftItem((p) => ({ ...p, featuredTag: e.target.value }))
                      }
                      placeholder="e.g. New Arrival, Bestseller"
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-shade"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Shade Name *
                    </label>
                    <input
                      id="item-shade"
                      type="text"
                      required
                      minLength={2}
                      maxLength={60}
                      value={draftItem.shadeName}
                      onChange={(e) => setDraftItem((p) => ({ ...p, shadeName: e.target.value }))}
                      placeholder="e.g. Soft Lilac Floral"
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="item-hex"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Swatch Colour Hex
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Pick swatch colour"
                        value={
                          /^#[0-9A-Fa-f]{6}$/.test(draftItem.shadeHex)
                            ? draftItem.shadeHex
                            : '#D1568C'
                        }
                        onChange={(e) =>
                          setDraftItem((p) => ({ ...p, shadeHex: e.target.value }))
                        }
                        className="w-9 h-9 p-0.5 bg-white border border-[#F1C6D8] rounded cursor-pointer shrink-0"
                      />
                      <input
                        id="item-hex"
                        type="text"
                        required
                        minLength={4}
                        maxLength={16}
                        value={draftItem.shadeHex}
                        onChange={(e) =>
                          setDraftItem((p) => ({ ...p, shadeHex: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="item-photo-preset"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Studio Photo Preset
                    </label>
                    <select
                      id="item-photo-preset"
                      value={
                        STUDIO_PHOTO_PRESETS.some((p) => p.url === draftItem.imageUrl)
                          ? draftItem.imageUrl
                          : ''
                      }
                      onChange={(e) => {
                        if (e.target.value) {
                          setDraftItem((p) => ({ ...p, imageUrl: e.target.value }));
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                    >
                      <option value="">Custom path</option>
                      {STUDIO_PHOTO_PRESETS.map((preset) => (
                        <option key={preset.url} value={preset.url}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="item-desc"
                      className="block text-xs font-semibold text-[#2D1D24] mb-1"
                    >
                      Product Description *
                    </label>
                    <textarea
                      id="item-desc"
                      rows={2}
                      required
                      minLength={3}
                      maxLength={500}
                      value={draftItem.description}
                      onChange={(e) =>
                        setDraftItem((p) => ({ ...p, description: e.target.value }))
                      }
                      placeholder="Describe the drape, embroidery, or occasion..."
                      className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="item-img-url"
                        className="block text-xs font-semibold text-[#2D1D24] mb-1"
                      >
                        Photo Path / URL
                      </label>
                      <input
                        id="item-img-url"
                        type="text"
                        required
                        minLength={2}
                        maxLength={240}
                        value={draftItem.imageUrl}
                        onChange={(e) =>
                          setDraftItem((p) => ({ ...p, imageUrl: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2D1D24] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftItem.active}
                        onChange={(e) =>
                          setDraftItem((p) => ({ ...p, active: e.target.checked }))
                        }
                        className="rounded border-[#F1C6D8] accent-[#D1568C]"
                      />
                      <span>Visible on Storefront (uncheck to hide from customers)</span>
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#F7DCE7]">
                  <button
                    type="button"
                    onClick={() => setEditorMode('closed')}
                    className="px-4 py-2 text-xs font-semibold bg-white border border-[#F1C6D8] text-[#6B4A58] hover:text-[#2D1D24] rounded-md cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-5 py-2 bg-[#D1568C] hover:bg-[#BA3E75] disabled:opacity-60 text-white text-xs font-semibold rounded-md cursor-pointer"
                  >
                    {busyAction
                      ? 'Saving...'
                      : editorMode === 'create'
                        ? 'Publish New Item'
                        : 'Save Item Changes'}
                  </button>
                </div>
              </form>
            )}

            {/* Live Inventory Table */}
            <div className="bg-white/95 border border-[#F1C6D8] rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#F1C6D8] bg-[#FDF8FA] text-[#6B4A58] uppercase tracking-[0.06em] text-[11px]">
                    <th className="py-3 px-4 font-semibold">Item</th>
                    <th className="py-3 px-4 font-semibold">Collection &amp; Shade</th>
                    <th className="py-3 px-4 font-semibold text-right">Price</th>
                    <th className="py-3 px-4 font-semibold text-right">Stock</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F7DCE7]">
                  {filteredInventory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 px-4 text-center text-[#6B4A58]">
                        No shawl items match that filter.
                      </td>
                    </tr>
                  ) : (
                    filteredInventory.map((rec) => {
                      const isSoldOut = rec.stock <= 0;
                      const isBusy = savingStockId === rec.productId;
                      return (
                        <tr key={rec.productId} className="hover:bg-[#FDF8FA]">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <img
                                src={rec.imageUrl}
                                alt={rec.name}
                                className="w-10 h-10 rounded-md object-cover object-top border border-[#F1C6D8] shrink-0"
                              />
                              <div>
                                <span className="font-semibold text-[#2D1D24] block">
                                  {rec.name}
                                </span>
                                <span className="text-[11px] text-[#6B4A58]">
                                  {!rec.active
                                    ? 'Hidden from Storefront'
                                    : isSoldOut
                                      ? 'Sold Out in Store'
                                      : rec.featuredTag || rec.fabric}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[#6B4A58] whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-stone-300 shrink-0"
                                style={{ backgroundColor: rec.shadeHex }}
                              />
                              <span>
                                {rec.collection} · {rec.shadeName}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-[#2D1D24] font-medium">
                            RM {rec.price.toFixed(2)}
                          </td>
                          <td
                            className={`py-3 px-4 text-right tabular-nums font-semibold ${
                              rec.stock <= 12 ? 'text-[#BA3E75]' : 'text-[#2D1D24]'
                            }`}
                          >
                            {isSoldOut ? 'Sold Out (0)' : `${rec.stock} left`}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy || isSoldOut}
                                onClick={() => void handleQuickStockUpdate(rec, rec.stock - 1)}
                                className="px-2.5 py-1 border border-[#F1C6D8] bg-white hover:border-[#D1568C] disabled:opacity-40 rounded text-xs font-semibold cursor-pointer"
                              >
                                -1
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleQuickStockUpdate(rec, rec.stock + 5)}
                                className="px-2.5 py-1 border border-[#F1C6D8] bg-white hover:border-[#4E868B] disabled:opacity-40 rounded text-xs font-semibold cursor-pointer"
                              >
                                +5
                              </button>
                              {isSoldOut ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleQuickStockUpdate(rec, 20)}
                                  className="px-2.5 py-1 bg-[#4E868B] hover:bg-[#3A6A6E] text-white rounded text-xs font-semibold cursor-pointer"
                                >
                                  Restock +20
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleQuickStockUpdate(rec, 0)}
                                  className="px-2.5 py-1 border border-[#F1C6D8] bg-white hover:border-[#BA3E75] text-[#BA3E75] rounded text-xs font-semibold cursor-pointer"
                                >
                                  Set 0
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditItemForm(rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#F1C6D8] bg-white hover:border-[#D1568C] text-[#2D1D24] rounded text-xs font-semibold cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Order Fulfilment Queue */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-[#2D1D24]">Order Fulfilment Queue</h2>
                <p className="text-xs text-[#6B4A58]">
                  Advance parcel stages from Confirmed to Quality Check Complete and Courier Dispatch.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 p-1 bg-white border border-[#F1C6D8] rounded-md">
                  {(
                    [
                      { id: 'all', label: `All (${studioOrders.length})` },
                      {
                        id: 'pending',
                        label: `Pending (${studioOrders.filter((o) => o.status !== 'Dispatched with Courier').length})`,
                      },
                      {
                        id: 'dispatched',
                        label: `Dispatched (${studioOrders.filter((o) => o.status === 'Dispatched with Courier').length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setOrderFilter(f.id)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer whitespace-nowrap tabular-nums ${
                        orderFilter === f.id
                          ? 'bg-[#D1568C] text-white'
                          : 'text-[#6B4A58] hover:text-[#2D1D24]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[220px]">
                  <Search className="w-3.5 h-3.5 text-[#8A6574] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order # or customer..."
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#F1C6D8] rounded-md"
                  />
                </div>
              </div>
            </div>

            {filteredStudioOrders.length === 0 && localOrders.length === 0 ? (
              <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-10 text-center space-y-2">
                <p className="font-display text-2xl text-[#2D1D24]">No orders match this view</p>
                <p className="text-xs text-[#6B4A58]">
                  Orders placed while signed into the studio workspace sync here automatically for
                  fulfilment tracking.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredStudioOrders.map((order) => {
                  const locked = order.status === 'Dispatched with Courier' && !isAdmin;
                  return (
                    <div
                      key={order.orderNumber}
                      className="bg-white/95 border border-[#F1C6D8] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4E868B] tabular-nums">
                          #{order.orderNumber} · {order.isStaffOrder ? 'Staff Order' : 'Studio Order'} · RM{' '}
                          {order.total.toFixed(2)}
                        </p>
                        <p className="text-sm font-semibold text-[#2D1D24]">
                          {order.customer.fullName} — {order.customer.city} ({order.customer.postcode})
                        </p>
                        <p className="text-xs text-[#5C3F4C]">
                          {order.itemLines.join(', ')}
                          {order.customer.giftNote ? ` · Gift Note: "${order.customer.giftNote}"` : ''}
                        </p>
                        {order.handledByName && (
                          <p className="text-[11px] text-[#6B4A58]">
                            Last updated by {order.handledByName}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Update status for ${order.orderNumber}`}
                          disabled={locked}
                          value={order.status}
                          onChange={(e) =>
                            void onUpdateOrderStatus(order.orderNumber, e.target.value as OrderStatus)
                          }
                          className="px-3 py-2 text-xs font-medium bg-[#FDF8FA] border border-[#F1C6D8] rounded-md text-[#2D1D24] disabled:opacity-60 cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Staff Team & Approvals */}
        {activeTab === 'directory' && (
          <div className="space-y-8">
            {isAdmin && pendingAccessRequests.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl text-[#2D1D24]">
                  Pending Employee Access Approvals ({pendingAccessRequests.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingAccessRequests.map((reqDoc) => {
                    const draft = approvalDrafts[reqDoc.uid] ?? {
                      code: `TBT-00${directory.length + 2}`,
                      title: 'Studio Associate',
                      role: 'Staff' as EmployeeRole,
                    };
                    return (
                      <div
                        key={reqDoc.uid}
                        className="bg-white border border-[#F1C6D8] rounded-xl p-5 space-y-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#2D1D24]">
                            {reqDoc.displayName}
                          </p>
                          <p className="text-xs text-[#6B4A58]">
                            {reqDoc.email} · {reqDoc.department}
                          </p>
                          {reqDoc.note && (
                            <p className="text-xs text-[#5C3F4C] mt-1">“{reqDoc.note}”</p>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={draft.code}
                            onChange={(e) =>
                              setApprovalDrafts((prev) => ({
                                ...prev,
                                [reqDoc.uid]: { ...draft, code: e.target.value },
                              }))
                            }
                            placeholder="TBT-006"
                            aria-label="Assigned Staff Code"
                            className="px-2.5 py-1.5 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded"
                          />
                          <input
                            type="text"
                            value={draft.title}
                            onChange={(e) =>
                              setApprovalDrafts((prev) => ({
                                ...prev,
                                [reqDoc.uid]: { ...draft, title: e.target.value },
                              }))
                            }
                            placeholder="Title"
                            aria-label="Assigned Job Title"
                            className="px-2.5 py-1.5 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded"
                          />
                          <select
                            value={draft.role}
                            onChange={(e) =>
                              setApprovalDrafts((prev) => ({
                                ...prev,
                                [reqDoc.uid]: { ...draft, role: e.target.value as EmployeeRole },
                              }))
                            }
                            aria-label="Assigned Role"
                            className="px-2.5 py-1.5 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded"
                          >
                            <option value="Staff">Staff</option>
                            <option value="Admin">Admin</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void onApproveAccessRequest(
                                reqDoc,
                                draft.role,
                                draft.code,
                                draft.title
                              )
                            }
                            className="px-3.5 py-1.5 bg-[#4E868B] hover:bg-[#3A6A6E] text-white text-xs font-semibold rounded cursor-pointer"
                          >
                            Approve Access
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeclineAccessRequest(reqDoc.uid)}
                            className="px-3.5 py-1.5 bg-white border border-[#F1C6D8] text-[#BA3E75] text-xs font-semibold rounded cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h2 className="font-display text-2xl text-[#2D1D24]">
                Staff Team ({directory.length})
              </h2>
              {directory.length === 0 ? (
                <div className="bg-white/95 border border-[#F1C6D8] rounded-xl p-8 text-center">
                  <p className="text-sm text-[#6B4A58]">
                    Click “Set Up Staff Portal” above to load your staff list.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {directory.map((member) => (
                    <div
                      key={member.uid}
                      className="bg-white/95 border border-[#F1C6D8] rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4E868B] tabular-nums">
                          {member.staffCode} · {member.role} ·{' '}
                          {member.active ? 'Active' : 'Suspended'}
                        </p>
                        <h3 className="font-display text-xl font-semibold text-[#2D1D24]">
                          {member.displayName}
                        </h3>
                        <p className="text-xs text-[#6B4A58]">{member.title}</p>
                        <p className="text-xs text-[#5C3F4C]">{member.department}</p>
                      </div>

                      {isAdmin && member.uid !== currentEmployee.uid && (
                        <div className="pt-3 border-t border-[#F7DCE7] flex items-center justify-between gap-2 text-xs">
                          <select
                            aria-label={`Change role for ${member.displayName}`}
                            value={member.role}
                            onChange={(e) =>
                              void onUpdateMemberStatus(
                                member.uid,
                                member.active,
                                e.target.value as EmployeeRole
                              )
                            }
                            className="px-2.5 py-1 bg-[#FDF8FA] border border-[#F1C6D8] rounded"
                          >
                            <option value="Staff">Staff</option>
                            <option value="Admin">Admin</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdateMemberStatus(member.uid, !member.active, member.role)
                            }
                            className="text-[#BA3E75] hover:underline font-semibold cursor-pointer"
                          >
                            {member.active ? 'Revoke Access' : 'Restore Access'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Simple Team Notice Board (only inside Team tab) */}
            <div className="bg-white/95 border border-[#DFC1CD] rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#2D1D24]">Team notice board</h2>

              {notices.length === 0 ? (
                <p className="text-sm text-[#5C3F4C]">
                  Sample notice: restock Bunga Hotpink by 9 AM.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {notices.map((notice) => (
                    <li
                      key={notice.id}
                      className="flex items-start justify-between gap-3 text-sm text-[#2D1D24]"
                    >
                      <div className="space-y-0.5">
                        <p className="leading-snug">{notice.body}</p>
                        <p className="text-[11px] text-[#8A6574]">
                          {notice.authorName} ·{' '}
                          {new Date(notice.createdAt).toLocaleDateString('en-MY', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </p>
                      </div>
                      {(isAdmin || notice.authorName === currentEmployee.displayName) && (
                        <button
                          type="button"
                          onClick={() => void onDeleteNotice(notice.id)}
                          aria-label="Remove notice"
                          className="p-1 text-[#9D7A89] hover:text-[#BA3E75] cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const trimmed = noticeText.trim();
                  if (trimmed.length < 3) return;
                  setPostingNotice(true);
                  try {
                    await onPostNotice(trimmed);
                    setNoticeText('');
                  } finally {
                    setPostingNotice(false);
                  }
                }}
                className="pt-4 border-t border-[#F7DCE7] space-y-3"
              >
                <div>
                  <label
                    htmlFor="team-notice-input"
                    className="block text-xs font-semibold text-[#2D1D24] mb-1.5"
                  >
                    Post a notice
                  </label>
                  <input
                    id="team-notice-input"
                    type="text"
                    required
                    minLength={3}
                    maxLength={600}
                    value={noticeText}
                    onChange={(e) => setNoticeText(e.target.value)}
                    placeholder="e.g. Weekend shift starts at 9 AM"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D8B6C4] rounded-md focus:outline-none focus:border-[#3E2B33]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={postingNotice}
                  className="w-full py-3 px-4 bg-[#3E2B33] hover:bg-[#2D1D24] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  {postingNotice ? 'Posting...' : 'Post notice'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
