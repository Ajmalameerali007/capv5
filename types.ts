
export type View = 'home' | 'catalogue' | 'carDetail' | 'profile' | 'privacy' | 'terms' | 'admin' | 'admin-login' | 'admin/qr-station' | 'profile/kyc' | 'profile/rentals' | 'profile/payments' | 'profile/fines-tolls' | 'profile/preferences' | 'profile/support' | 'profile/rewards' | 'profile/notifications' | 'profile/security' | 'profile/business' | 'admin/settings' | 'admin/app-control' | 'admin/fines-tolls' | 'profile/favorites' | 'admin/inspections' | 'rentalAgreement' | 'paymentStatus';

export enum CarBodyType {
  SUV = 'SUV',
  Sedan = 'Sedan',
  Coupe = 'Coupe',
  Hatchback = 'Hatchback',
  Convertible = 'Convertible',
  Luxury = 'Luxury',
}

export enum Gearbox {
  Automatic = 'Automatic',
  Manual = 'Manual',
}

export enum FuelPolicy {
  FullToFull = 'Full-to-Full',
  SameToSame = 'Same-to-Same',
}

export type CarStatus = 'Available' | 'Booked' | 'In Service';

export interface Car {
  id: string;
  name: string;
  brand: string;
  pricePerDay: number;
  pricePerWeek: number;
  pricePerMonth: number;
  mileageCap: number;
  rating: number;
  tags: string[];
  images: string[];
  status: CarStatus;
  location: {
    address: string;
    lat: number;
    lng: number;
  };
  specs: {
    horsepower: number;
    drivetrain: string;
    seats: number;
    luggage: number;
    gearbox: Gearbox;
    hasCarPlay: boolean;
    hasAndroidAuto: boolean;
  };
  policy: {
    mileage: string;
    fuel: FuelPolicy;
    age: string;
    documents: string;
    cancellation: string;
  };
  bodyType: CarBodyType;
}

// === TYPES FOR AUTH AND PROFILE ===

export interface User {
  id: string;
  name: string;
  email: string;
  signupDate: string; // ISO string
  picture?: string;
  provider: 'google' | 'email';
  rewardsPoints: number;
  riskStatus: 'Normal' | 'Flagged' | 'Blacklisted';
  walletBalance: number;
  referralCode: string;
}

export type BookingStatus = 'Confirmed' | 'On Trip' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string;
  userId: string;
  car: Car;
  startDate: string; // ISO string
  endDate: string; // ISO string
  status: BookingStatus;
  bookingDate: string; // ISO string format
  isSigned: boolean;
  agreementUrl: string | null;
}


export enum DocumentStatus {
    NotSubmitted = 'Not Submitted',
    Pending = 'Pending Review',
    Verified = 'Verified',
    Rejected = 'Rejected',
}

export enum OverallVerificationStatus {
    Verified = 'Verified',
    Pending = 'Pending',
    Unverified = 'Unverified',
}

export interface UserDocument {
    file: File | null;
    status: DocumentStatus;
    rejectionReason?: string;
    aiVerificationResult?: {
        isVerified: boolean;
        reason: string;
    }
}

export interface UserDocuments {
    emiratesId: UserDocument;
    drivingLicense: UserDocument;
    faceVerification: UserDocument;
}

export type DocumentType = 'emiratesId' | 'drivingLicense' | 'faceVerification';

export interface FineOrToll {
    id: string;
    bookingId: string;
    userId: string;
    type: 'Fine' | 'Toll';
    description: string;
    amount: number;
    date: string; // ISO string
    status: 'Unpaid' | 'Paid' | 'Disputed';
}

export type WalletTransactionType = 'Top-up' | 'Refund' | 'Referral Bonus' | 'Booking Payment';

export interface WalletTransaction {
    id: string;
    date: string; // ISO string
    type: WalletTransactionType;
    amount: number; // can be positive or negative
    description: string;
}

export interface UserData {
    documents: UserDocuments;
    bookings: Booking[];
    finesAndTolls: FineOrToll[];
    favoriteCarIds: string[];
    compareCarIds: string[];
    walletTransactions: WalletTransaction[];
}

export type InvoiceStatus = 'Pending Approval' | 'Approved' | 'Paid';

export interface Invoice {
    id: string;
    bookingId: string;
    userId: string;
    amount: number;
    issueDate: string; // ISO string
    status: InvoiceStatus;
}

export interface VehicleInspection {
    bookingId: string;
    type: 'pre-rental' | 'post-rental';
    photos: string[]; // URLs of photos
    remarks: { item: string; description: string }[];
    timestamp: string; // ISO string
}


// === TYPES FOR AI ASSISTANT ===

export interface AIRecommendation {
    carId: string;
    reason: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

// === TYPES FOR NOTIFICATION SYSTEM ===
export type NotificationType = 'success' | 'error';

export interface Notification {
  message: string;
  type: NotificationType;
}

export interface NotificationContextType {
    showNotification: (message: string, type: NotificationType) => void;
}

// === TYPES FOR APP SETTINGS ===
export interface HowItWorksStep {
    title: string;
    description: string;
}

export interface AppSettings {
    appName: string;
    contactEmail: string;
    basePriceModifier: number; // as a percentage
    weekendSurcharge: number; // as a percentage
    privacyPolicy: string;
    termsOfService: string;
    maintenanceMode: boolean;
    // New fields for App Control
    heroTitle: string;
    heroSubtitle: string;
    heroImageUrl: string;
    howItWorksSteps: HowItWorksStep[];
}


// === ZIINA PAYMENT TYPES ===
export interface ZiinaPaymentIntent {
  id: string;
  status: 'requires_payment_instrument' | 'pending' | 'requires_user_action' | 'completed' | 'failed';
  amount: number;
  currency_code: string;
  message: string;
  latest_error: {
    code: string;
    message: string;
  } | null;
}


// === TYPES FOR APP CONTEXT ===
export interface AppContextType {
  // User Auth
  isAuthenticated: boolean;
  user: User | null;
  documents: UserDocuments;
  bookings: Booking[];
  finesAndTolls: FineOrToll[];
  favoriteCarIds: string[];
  compareCarIds: string[];
  verificationStatus: OverallVerificationStatus;
  walletTransactions: WalletTransaction[];
  signIn: (email: string, pass: string) => Promise<User | null>;
  signOut: () => void;
  signUp: (name: string, email: string, pass: string) => Promise<User | null>;
  signInWithGoogle: (credential: string) => Promise<User | null>;
  addBooking: (booking: Omit<Booking, 'id' | 'status' | 'userId' | 'isSigned' | 'agreementUrl'>) => Promise<Booking>;
  signAgreement: (bookingId: string, signature: string) => Promise<void>;
  updateDocument: (docType: DocumentType, file: File) => void;
  updateFaceVerification: (photoDataUrl: string) => void;
  updateProfile: (name: string) => Promise<void>;
  changePassword: (currentPass: string, newPass: string) => Promise<void>;
  payFineOrToll: (fineId: string) => void;
  toggleFavoriteCar: (carId: string) => void;
  toggleCompareCar: (carId: string) => void;
  clearCompareList: () => void;

  // Admin Auth
  isAdminAuthenticated: boolean;
  signInAsAdmin: (username: string, password: string) => Promise<boolean>;
  signOutAdmin: () => void;
  
  // Admin Data Access
  getAllUsers: () => User[];
  getDataForUser: (userId: string) => UserData | undefined;
  getUsersWithPendingKyc: () => { user: User; docType: DocumentType; document: UserDocument }[];
  getAllBookings: () => Booking[];
  getBookingById: (bookingId: string) => Booking | undefined;
  getAllFinesAndTolls: () => FineOrToll[];

  // Admin Actions
  adminApproveDocument: (userId: string, docType: DocumentType) => void;
  adminRejectDocument: (userId: string, docType: DocumentType, reason: string) => void;
  startRental: (bookingId: string) => void;
  endRental: (bookingId: string) => void;
  addFineOrToll: (data: Omit<FineOrToll, 'id'>) => void;
  updateUserRiskStatus: (userId: string, status: User['riskStatus']) => void;
  
  // Invoices & Inspections
  invoices: Invoice[];
  inspections: VehicleInspection[];
  approveInvoice: (invoiceId: string) => void;
  addInspection: (inspection: Omit<VehicleInspection, 'timestamp'>) => void;
  getInspectionForBooking: (bookingId: string) => VehicleInspection | undefined;
  getInvoiceForBooking: (bookingId: string) => Invoice | undefined;

  // App Settings
  settings: AppSettings;
  updateSettings: (newSettings: AppSettings) => void;

  // Car Management
  cars: Car[];
  addCar: (car: Omit<Car, 'id'>) => void;
  updateCar: (car: Car) => void;
  deleteCar: (carId: string) => void;
  getCarById: (id: string) => Car | undefined;
}