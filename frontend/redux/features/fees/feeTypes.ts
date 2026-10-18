export type FeeScope = "ALL_STUDENTS" | "CLASS" | "STUDENT";
export type FeeValueType = "EDITABLE" | "AUTO" | "FIXED";
export type FeeInvoiceStatus =
  | "UNPAID"
  | "PARTIAL"
  | "PAID"
  | "WAIVED"
  | "CANCELLED";
export type FeeBillingCycle = "MONTHLY" | "ONCE";
export type FeePaymentMethod =
  | "CASH"
  | "BANK_TRANSFER"
  | "CHEQUE"
  | "ONLINE"
  | "ADVANCE"
  | "OTHER";

export interface FeeParticularItem {
  id: string;
  key: string;
  label: string;
  sortOrder: number;
  valueType: FeeValueType;
  billingCycle: FeeBillingCycle;
  isSystem: boolean;
  isActive: boolean;
}

export interface FeeStructureItem {
  particularId: string;
  key: string;
  label: string;
  valueType: FeeValueType;
  billingCycle?: FeeBillingCycle;
  sortOrder: number;
  amount: number;
  displayValue: string | number;
  isEditable: boolean;
}

export interface FeeStructureData {
  scope: FeeScope;
  scopeKey: string;
  classId?: string | null;
  studentId?: string | null;
  class?: { id: string; className: string; montlyFee: number } | null;
  student?: { id: string; name: string; registrationNo: string } | null;
  items: FeeStructureItem[];
}

export interface FeeStructureResponse {
  message: string;
  data: FeeStructureData;
}

export interface SaveFeeStructureRequest {
  scope: FeeScope;
  classId?: string;
  studentId?: string;
  items: { particularId: string; amount: number }[];
}

export interface FeeInvoiceItem {
  id: string;
  label: string;
  key?: string | null;
  amount: number;
  sortOrder: number;
  isDiscount: boolean;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId?: string;
  academicYear: string;
  billingMonth: number;
  billingYear: number;
  monthLabel?: string;
  status: FeeInvoiceStatus;
  dueDate?: string | null;
  subtotal: number;
  discountAmount: number;
  fineAmount: number;
  fineWaived?: boolean;
  fineWaivedAmount?: number;
  fineWaivedReason?: string | null;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  remarks?: string | null;
  student: {
    id: string;
    name: string;
    registrationNo: string;
    photoUrl?: string | null;
    contactPhone?: string | null;
  };
  enrollment?: {
    id: string;
    academicYear: string;
    rollNo?: string | null;
    class: { id: string; className: string; montlyFee: number };
    section?: { id: string; sectionName: string } | null;
  } | null;
  items?: FeeInvoiceItem[];
}

export interface FeeChallanData {
  id: string;
  invoiceNo: string;
  academicYear: string;
  billingMonth: number;
  billingYear: number;
  monthLabel: string;
  status: FeeInvoiceStatus;
  dueDate?: string | null;
  generatedAt?: string | null;
  subtotal: number;
  discountAmount: number;
  fineAmount: number;
  fineWaived: boolean;
  fineWaivedAmount?: number;
  fineWaivedReason?: string | null;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  previousArrears: number;
  netPayable: number;
  remarks?: string | null;
  school: {
    id: string;
    name: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    logoUrl?: string | null;
  };
  student: {
    id: string;
    name: string;
    registrationNo: string;
    photoUrl?: string | null;
    contactPhone?: string | null;
    fatherName?: string | null;
  };
  enrollment: {
    className: string;
    sectionName?: string | null;
    rollNo?: string | null;
    academicYear: string;
  };
  items: FeeInvoiceItem[];
  allocations?: any[];
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  studentId?: string;
  amount: number;
  method: FeePaymentMethod;
  status?: "COMPLETED" | "VOIDED";
  paidAt: string;
  reference?: string | null;
  remarks?: string | null;
  voidedAt?: string | null;
  voidReason?: string | null;
  student?: {
    id: string;
    name: string;
    registrationNo: string;
    enrollments?: Array<{
      class?: { className?: string } | null;
      section?: { sectionName?: string } | null;
    }>;
  };
  allocations?: Array<{
    id: string;
    amount: number;
    invoice: {
      id?: string;
      invoiceNo: string;
      billingMonth: number;
      billingYear: number;
      totalAmount?: number;
      paidAmount?: number;
      balanceAmount?: number;
      status?: string;
    };
  }>;
}

export interface FeesDashboardData {
  totalBilled: number;
  totalCollected: number;
  totalOutstanding: number;
  unpaidInvoiceCount: number;
  paidInvoiceCount?: number;
  partialInvoiceCount?: number;
  overdueInvoices?: {
    count: number;
    amount: number;
  };
  defaulterCount: number;
  thisMonth: {
    label: string;
    billed: number;
    collected: number;
    outstanding: number;
    invoiceCount: number;
  };
  today: { collected: number; paymentCount: number };
  recentPayments?: Array<{
    id: string;
    studentId?: string;
    receiptNo: string;
    amount: number;
    method: string;
    status: string;
    paidAt: string;
    studentName: string;
    registrationNo: string;
    className: string;
  }>;
}

export interface FeeDefaulter {
  student: {
    id: string;
    name: string;
    registrationNo: string;
    contactPhone?: string | null;
    photoUrl?: string | null;
  };
  className: string | null;
  sectionName: string | null;
  rollNo: string | null;
  totalBalance: number;
  unpaidMonths: number;
  oldestDue: string | null;
  invoices: Array<{
    id: string;
    invoiceNo: string;
    monthLabel: string;
    balanceAmount: number;
    status: string;
    dueDate: string | null;
  }>;
}

export interface StudentFeeLedger {
  student: {
    id: string;
    name: string;
    registrationNo: string;
    photoUrl?: string | null;
    contactPhone?: string | null;
    enrollment: {
      academicYear: string;
      feeDiscount: number;
      rollNo?: string | null;
      class: { id: string; className: string; montlyFee: number };
      section?: { sectionName: string } | null;
    } | null;
  };
  summary: {
    totalBilled: number;
    totalPaid: number;
    totalBalance: number;
    dueNowBalance?: number;
    laterBalance?: number;
    advanceBalance?: number;
    netPayable?: number;
    unpaidMonths: number;
    paidMonths: number;
  };
  months: Array<{
    id: string;
    invoiceNo: string;
    billingMonth: number;
    billingYear: number;
    monthLabel: string;
    academicYear: string;
    status: FeeInvoiceStatus;
    totalAmount: number;
    paidAmount: number;
    balanceAmount: number;
    dueDate?: string | null;
    items: FeeInvoiceItem[];
    isPaid: boolean;
  }>;
  payments: FeePayment[];
}

export interface StudentFeePreview {
  student: { id: string; name: string; registrationNo: string };
  enrollment: {
    id: string;
    academicYear: string;
    feeDiscount: number;
    classId: string;
    className: string;
    montlyFee: number;
    sectionName: string | null;
  };
  lines: Array<{
    key: string;
    label: string;
    amount: number;
    isDiscount: boolean;
  }>;
  openInvoices: Array<{
    id: string;
    invoiceNo: string;
    monthLabel: string;
    balanceAmount: number;
    status: string;
    totalAmount: number;
    paidAmount: number;
    billingMonth: number;
    billingYear: number;
    academicYear?: string;
    dueDate?: string | null;
  }>;
  outstandingBalance: number;
  dueNowBalance?: number;
  laterBalance?: number;
  advanceBalance?: number;
}

export interface CollectionReport {
  from: string;
  to: string;
  totalCollected: number;
  paymentCount: number;
  byMethod: Record<string, number>;
  classSummary?: Array<{
    classId: string;
    className: string;
    invoiceCount: number;
    totalBilled: number;
    totalCollected: number;
    totalOutstanding: number;
    billed?: number;
    collected?: number;
    balance?: number;
    rate?: number;
  }>;
  payments: FeePayment[];
}

export interface FeeReceiptData {
  receiptNo: string;
  paidAt: string;
  amount: number;
  method: FeePaymentMethod;
  status: "COMPLETED" | "VOIDED";
  reference?: string | null;
  remarks?: string | null;
  voidedAt?: string | null;
  voidReason?: string | null;
  school: {
    id: string;
    name: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    logoUrl?: string | null;
  };
  student: {
    id: string;
    name: string;
    registrationNo: string;
    className: string;
    sectionName?: string | null;
    rollNo?: string | null;
    fatherName?: string | null;
    contactPhone?: string | null;
    advanceBalance: number;
    remainingDue: number;
  };
  allocations: Array<{
    invoiceNo: string;
    monthLabel: string;
    allocatedAmount: number;
    invoiceTotal: number;
    invoiceBalance: number;
    items: FeeInvoiceItem[];
  }>;
}
