/**
 * Security Rules Specification Verification Suite for Tudungs.by.trisha B2E
 * Verifies the 12 adversarial payloads against the Eight Pillars in security_spec.md.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unverified Email Admin Spoof',
    collectionPath: 'staffDirectory/uid_1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Assigned Admin Escalation',
    collectionPath: 'staffDirectory/attacker_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'attacker_uid',
      staffCode: 'TBT-999',
      displayName: 'Attacker',
      department: 'IT',
      title: 'Hacker',
      role: 'Admin',
      active: true,
      monthlyAllowanceRm: 9999,
    },
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Access Request',
    collectionPath: 'accessRequests/user_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'user_1',
      displayName: 'Nadia',
      email: 'nadia@example.com',
      department: 'Marketing',
      status: 'Pending',
      isApprovedBySystem: true,
    },
  },
  {
    id: 4,
    name: 'Forged Access Request Status',
    collectionPath: 'accessRequests/user_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'user_1',
      displayName: 'Nadia',
      email: 'nadia@example.com',
      department: 'Marketing',
      status: 'Approved',
    },
  },
  {
    id: 5,
    name: 'Cross-User PII Read',
    collectionPath: 'staffPrivate/other_uid',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Public Order Scraping',
    collectionPath: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Author UID Spoofing on Announcement',
    collectionPath: 'announcements/ann_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      title: 'Fake Notice',
      body: 'Spoofed author ID',
      category: 'Policy',
      authorUid: 'someone_else',
      authorName: 'Fake',
      authorRole: 'CEO',
    },
  },
  {
    id: 8,
    name: 'Client Timestamp Tampering',
    collectionPath: 'inventory/bunga-electric',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: {
      stock: 50,
      updatedAt: '2020-01-01T00:00:00.000Z',
    },
  },
  {
    id: 9,
    name: 'Terminal Order Mutation by Non-Admin',
    collectionPath: 'orders/TBT-4821',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: {
      status: 'Confirmed — Preparing Parcel',
    },
  },
  {
    id: 10,
    name: 'Path ID Poisoning',
    collectionPath: 'announcements/bad$id%poison',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      title: 'Poison',
      body: 'Invalid ID characters',
      category: 'Operations',
    },
  },
  {
    id: 11,
    name: 'Unbounded Array Injection on Orders',
    collectionPath: 'orders/TBT-9001',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      itemLines: Array.from({ length: 30 }, (_, i) => `Item ${i}`),
    },
  },
  {
    id: 12,
    name: 'Stock Type Poisoning',
    collectionPath: 'inventory/bunga-electric',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: {
      stock: -10,
    },
  },
];
