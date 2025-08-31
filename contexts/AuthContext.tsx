





import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { User, Booking, UserDocuments, DocumentStatus, AppContextType, OverallVerificationStatus, Car, UserData, DocumentType, UserDocument, BookingStatus, Invoice, VehicleInspection, AppSettings, FineOrToll, WalletTransaction } from '../types';
import { verifyDocumentImage, verifyFaceImage } from '../services/geminiService';
import { mockCars as initialCars } from '../data/mockCars';

// --- MOCK DATA ---
const MOCK_USERS: Record<string, User> = {
    'user-1': { id: 'user-1', name: 'John Doe', email: 'john@example.com', signupDate: new Date().toISOString(), provider: 'email', rewardsPoints: 500, riskStatus: 'Normal', walletBalance: 150, referralCode: 'JOHN-D4E' },
    'admin-user': { id: 'admin-user', name: 'Admin', email: 'admin', signupDate: new Date('2023-01-01').toISOString(), provider: 'email', rewardsPoints: 0, riskStatus: 'Normal', walletBalance: 0, referralCode: 'ADMIN-A1B' },
};

const MOCK_PASSWORDS: Record<string, string> = {
    'john@example.com': 'password123',
    'admin': 'sheeraz@98A',
};

const ADMIN_ROLE_ID = 'admin-user'; // The ID of the user with admin privileges

const initialDocuments: UserDocuments = {
    emiratesId: { file: null, status: DocumentStatus.NotSubmitted },
    drivingLicense: { file: null, status: DocumentStatus.NotSubmitted },
    faceVerification: { file: null, status: DocumentStatus.NotSubmitted },
};

const MOCK_FINES_AND_TOLLS: FineOrToll[] = [
    { id: 'F-1', bookingId: 'B-1', userId: 'user-1', type: 'Fine', description: 'Speeding violation on E11 Sheikh Zayed Road', amount: 600, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), status: 'Unpaid' },
    { id: 'T-1', bookingId: 'B-1', userId: 'user-1', type: 'Toll', description: 'Darb Toll Gate - Sheikh Zayed Bridge', amount: 4, date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), status: 'Unpaid' },
];

const MOCK_WALLET_TRANSACTIONS: Record<string, WalletTransaction[]> = {
    'user-1': [
        { id: 'WT-1', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), type: 'Top-up', amount: 200, description: 'Initial account top-up' },
        { id: 'WT-2', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), type: 'Booking Payment', amount: -150, description: 'Payment for booking B-1' },
        { id: 'WT-3', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), type: 'Referral Bonus', amount: 100, description: 'Referral bonus from Jane Smith' },
    ]
};

// This will act as our "database" for all users' data
const MOCK_ALL_USER_DATA: Record<string, UserData> = {
    'user-1': {
        documents: initialDocuments,
        bookings: [],
        finesAndTolls: MOCK_FINES_AND_TOLLS.filter(f => f.userId === 'user-1'),
        favoriteCarIds: ['nissan-patrol-2023-1'],
        compareCarIds: [],
        walletTransactions: MOCK_WALLET_TRANSACTIONS['user-1'] || [],
    },
    'admin-user': {
        documents: {
            emiratesId: { file: null, status: DocumentStatus.Verified },
            drivingLicense: { file: null, status: DocumentStatus.Verified },
            faceVerification: { file: null, status: DocumentStatus.Verified },
        },
        bookings: [],
        finesAndTolls: [],
        favoriteCarIds: [],
        compareCarIds: [],
        walletTransactions: [],
    }
};

const initialSettings: AppSettings = {
    appName: "Capital Rental Cars",
    contactEmail: "support@capitalrent.ae",
    basePriceModifier: 0,
    weekendSurcharge: 15,
    maintenanceMode: false,
    heroTitle: 'Your Perfect Car,<br/>One Click Away.',
    heroSubtitle: 'Reliable rentals in Abu Dhabi. No surprises, just smooth driving.',
    heroImageUrl: 'https://i.imgur.com/cA98oFp.png',
    howItWorksSteps: [
        { title: 'Discover & Book', description: 'Browse and reserve in minutes' },
        { title: 'Verify & Pay', description: 'Secure KYC + digital agreement' },
        { title: 'Unlock & Drive', description: 'Collect keys and enjoy the ride' },
    ],
    privacyPolicy: `<h1>Privacy Policy for Capital Rental Cars</h1>
<p class="lead">Last updated: August 1, 2024</p>
<h2>1. Introduction</h2>
<p>Welcome to Capital Rental Cars. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our web application.</p>
<h2>2. Information We Collect</h2>
<p>We may collect information about you in a variety of ways. The information we may collect on the Site includes:</p>
<h3>Personal Data</h3>
<p>Personally identifiable information, such as your name, email address, and telephone number, and demographic information, such as your age, gender, hometown, and interests, that you voluntarily give to us when you register with the application or when you choose to participate in various activities related to the application, such as online chat and message boards.</p>
<h3>Identity Documents</h3>
<p>For verification purposes, we require you to upload images of your government-issued identification (such as an Emirates ID or Driving License) and a facial photo for a liveness check. These images are processed securely and used solely for the purpose of identity verification.</p>
<h2>3. Use of Your Information</h2>
<p>Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the application to:</p>
<ul><li>Create and manage your account.</li><li>Process your bookings and payments.</li><li>Verify your identity to prevent fraud.</li><li>Email you regarding your account or order.</li><li>Increase the efficiency and operation of the application.</li></ul>
<h2>4. Security of Your Information</h2>
<p>We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.</p>
<h2>5. Contact Us</h2>
<p>If you have questions or comments about this Privacy Policy, please contact us at:<br/>Capital Rental Cars<br>Abu Dhabi, United Arab Emirates<br>contact@capitalrentalcars.ae</p>`,
    termsOfService: `<h1>Terms of Service for Capital Rental Cars</h1>
<p class="lead">Last updated: August 1, 2024</p>
<h2>1. Agreement to Terms</h2>
<p>By using our web application, you agree to be bound by these Terms of Service. If you do not agree to these Terms, do not use the application. We may modify the Terms at any time, and such modifications shall be effective immediately upon posting.</p>
<h2>2. User Accounts</h2>
<p>To use certain features of our application, you must register for an account. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate, current, and complete. You are responsible for safeguarding your password.</p>
<h2>3. Verification Process</h2>
<p>To book a vehicle, you must complete our Know Your Customer (KYC) process. This involves submitting valid identification documents (Emirates ID, Driving License) and completing a facial verification check. You grant us permission to use AI-powered services to analyze these submissions for authenticity and validity. Any attempt to upload fraudulent documents will result in account termination.</p>
<h2>4. Bookings and Payments</h2>
<p>When you make a booking, you agree to pay all charges associated with the rental, including the daily rate, mileage fees, and any other applicable charges as described in the vehicle's policy. All payments are processed through a secure third-party payment gateway.</p>
<h2>5. User Responsibilities</h2>
<p>You agree to use the rented vehicle in a responsible manner and in accordance with all applicable laws and regulations. You are responsible for any damage, loss, or theft of the vehicle during your rental period.</p>
<h2>6. Limitation of Liability</h2>
<p>In no event will Capital Rental Cars be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the service.</p>
<h2>7. Contact Us</h2>
<p>If you have any questions about these Terms, please contact us at:<br/>Capital Rental Cars<br>Abu Dhabi, United Arab Emirates<br>contact@capitalrentalcars.ae</p>`,
};


// --- END MOCK DATA ---

// --- HELPERS ---
const jwtDecode = (token: string) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        console.error("Failed to decode JWT", e);
        return null;
    }
}
// --- END HELPERS ---

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FunctionComponent<{ children: React.ReactNode }> = ({ children }) => {
    // === STATE ===
    const [user, setUser] = useState<User | null>(null);
    const [isAdminAuthenticated, setAdminAuthenticated] = useState(false);
    const [allUserData, setAllUserData] = useState<Record<string, UserData>>(MOCK_ALL_USER_DATA);
    const [cars, setCars] = useState<Car[]>(initialCars);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [inspections, setInspections] = useState<VehicleInspection[]>([]);
    const [settings, setSettings] = useState<AppSettings>(initialSettings);
    const [allFinesAndTolls, setAllFinesAndTolls] = useState<FineOrToll[]>(MOCK_FINES_AND_TOLLS);
    
    // Derived state for the logged-in user
    const currentUserData = user ? allUserData[user.id] : undefined;
    const documents = currentUserData?.documents || initialDocuments;
    const bookings = currentUserData?.bookings || [];
    const finesAndTolls = currentUserData?.finesAndTolls || [];
    const favoriteCarIds = currentUserData?.favoriteCarIds || [];
    const compareCarIds = currentUserData?.compareCarIds || [];
    const walletTransactions = currentUserData?.walletTransactions || [];

    // --- EFFECTS ---
    useEffect(() => {
        // Persist and load from localStorage could be added here for a more robust prototype
        // For simplicity, we'll work with in-memory mock data for now.
        try {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                const parsedUser: User = JSON.parse(storedUser);
                setUser(parsedUser);
            }
            const storedAdminAuth = localStorage.getItem('isAdminAuthenticated');
            if(storedAdminAuth === 'true') {
                setAdminAuthenticated(true);
            }
        } catch (error) {
            console.error("Failed to parse from localStorage", error);
            localStorage.clear();
        }
    }, []);

    const persistUserSession = (sessionUser: User | null) => {
        if (sessionUser) {
            localStorage.setItem('user', JSON.stringify(sessionUser));
        } else {
            localStorage.removeItem('user');
        }
    };
    
    const persistAdminSession = (isAdmin: boolean) => {
         localStorage.setItem('isAdminAuthenticated', String(isAdmin));
    };

    const setupUserSession = (sessionUser: User) => {
        setUser(sessionUser);
        persistUserSession(sessionUser);
        
        // Ensure user data entry exists
        if (!allUserData[sessionUser.id]) {
            setAllUserData(prev => ({
                ...prev,
                [sessionUser.id]: { documents: initialDocuments, bookings: [], finesAndTolls: [], favoriteCarIds: [], compareCarIds: [], walletTransactions: [] }
            }));
        }
    };

    // === USER AUTH METHODS ===
    const signIn = async (email: string, pass: string): Promise<User | null> => {
        const foundUser = Object.values(MOCK_USERS).find(u => u.email === email);
        if (foundUser && foundUser.provider === 'email' && MOCK_PASSWORDS[email] === pass) {
            setupUserSession(foundUser);
            return foundUser;
        }
        return null;
    };

    const signUp = async (name: string, email: string, pass: string): Promise<User | null> => {
        if (Object.values(MOCK_USERS).some(u => u.email === email)) {
           return null;
        }
        const newUser: User = { 
            id: `user-${Date.now()}`, 
            name, 
            email, 
            provider: 'email', 
            signupDate: new Date().toISOString(), 
            rewardsPoints: 0, 
            riskStatus: 'Normal',
            walletBalance: 0,
            referralCode: `${name.split(' ')[0].toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
        };
        MOCK_USERS[newUser.id] = newUser;
        MOCK_PASSWORDS[email] = pass;
        
        setupUserSession(newUser);
        return newUser;
    };

    const signInWithGoogle = async (credential: string): Promise<User | null> => {
        const decodedToken = jwtDecode(credential);
        if (!decodedToken) return null;

        const { email, name, picture } = decodedToken;
        let userToLogin = Object.values(MOCK_USERS).find(u => u.email === email);

        if (userToLogin) {
            userToLogin.name = name;
            userToLogin.picture = picture;
            userToLogin.rewardsPoints = userToLogin.rewardsPoints || 0;
            userToLogin.riskStatus = userToLogin.riskStatus || 'Normal';
            userToLogin.walletBalance = userToLogin.walletBalance || 0;
            userToLogin.referralCode = userToLogin.referralCode || `${name.split(' ')[0].toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
            MOCK_USERS[userToLogin.id] = userToLogin;
        } else {
            userToLogin = {
                id: `user-${Date.now()}`,
                name,
                email,
                picture,
                provider: 'google',
                signupDate: new Date().toISOString(),
                rewardsPoints: 0,
                riskStatus: 'Normal',
                walletBalance: 0,
                referralCode: `${name.split(' ')[0].toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
            };
            MOCK_USERS[userToLogin.id] = userToLogin;
        }
        
        setupUserSession(userToLogin);
        return userToLogin;
    };

    const signOut = () => {
        setUser(null);
        persistUserSession(null);
    };

    // --- USER ACTION METHODS ---
    const addBooking = async (bookingData: Omit<Booking, 'id' | 'status' | 'userId' | 'isSigned' | 'agreementUrl'>): Promise<Booking> => {
        if (!user) throw new Error("You must be signed in to book a car.");

        // Stability Check 1: Prevent blacklisted users from booking
        if (user.riskStatus === 'Blacklisted') {
            throw new Error("Your account is restricted from making new bookings. Please contact support.");
        }

        // Stability Check 2: Prevent double-booking
        const carToBook = cars.find(c => c.id === bookingData.car.id);
        if (carToBook?.status !== 'Available') {
            throw new Error(`Sorry, "${bookingData.car.name}" is no longer available.`);
        }
        
        const newBooking: Booking = {
            ...bookingData,
            id: `B-${Date.now()}`,
            userId: user.id,
            status: 'Confirmed', // Optimistically set to Confirmed. Webhook will be the source of truth.
            isSigned: false,
            agreementUrl: null,
        };

        // Add booking to user data
        setAllUserData(prev => {
            const userBookings = prev[user.id]?.bookings || [];
            return {
                ...prev,
                [user.id]: { ...prev[user.id], bookings: [...userBookings, newBooking] }
            };
        });
        
        // Update car status to 'Booked'
        setCars(prevCars => prevCars.map(car => 
            car.id === bookingData.car.id ? { ...car, status: 'Booked' } : car
        ));

        // Auto-generate invoice
        const startDate = new Date(newBooking.startDate);
        const endDate = new Date(newBooking.endDate);
        const rentalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24));
        const finalRentalDays = Math.max(1, rentalDays);

        const newInvoice: Invoice = {
            id: `INV-${Date.now()}`,
            bookingId: newBooking.id,
            userId: user.id,
            amount: bookingData.car.pricePerDay * finalRentalDays,
            issueDate: new Date().toISOString(),
            status: 'Pending Approval'
        };
        setInvoices(prev => [...prev, newInvoice]);

        // Auto-generate pre-rental inspection
        const newInspection: VehicleInspection = {
            bookingId: newBooking.id,
            type: 'pre-rental',
            photos: [
                'https://i.ibb.co/hL4Sg1c/scratch-detail-1.jpg', 
                'https://i.ibb.co/9hbd0Lp/dent-detail-1.jpg',
                'https://i.ibb.co/yQWd9M0/car-dent-1.jpg',
                'https://i.ibb.co/c1gB9H4/car-scratch-1.jpg'
            ],
            remarks: [
                { item: 'Front Bumper', description: 'Minor scratch on the left side.' },
                { item: 'Rear Door (Right)', description: 'Small dent near the handle.' },
                { item: 'Wheel Alloy (Front-Left)', description: 'Light scuff marks on rim.' },
            ],
            timestamp: new Date().toISOString()
        };
        setInspections(prev => [...prev, newInspection]);

        // Update rewards points
        const updatedUser = { ...user, rewardsPoints: (user.rewardsPoints || 0) + 100 };
        MOCK_USERS[user.id] = updatedUser;
        setUser(updatedUser);
        persistUserSession(updatedUser);
        return newBooking;
    };
    
    const signAgreement = async (bookingId: string, signature: string): Promise<void> => {
        if (!user) throw new Error("User not found.");

        setAllUserData(prev => {
            const userData = prev[user.id];
            if (!userData) return prev;

            const bookingIndex = userData.bookings.findIndex(b => b.id === bookingId);
            if (bookingIndex === -1) return prev;

            const updatedBookings = [...userData.bookings];
            updatedBookings[bookingIndex] = {
                ...updatedBookings[bookingIndex],
                isSigned: true,
                agreementUrl: `/agreements/${user.id}/${bookingId}.pdf` // Mock URL
            };

            return {
                ...prev,
                [user.id]: {
                    ...userData,
                    bookings: updatedBookings
                }
            };
        });
    };

    const updateDocumentState = (userId: string, docType: DocumentType, updates: Partial<UserDocument>) => {
       setAllUserData(prev => {
           const userData = prev[userId];
           if (!userData) return prev;
           return {
               ...prev,
               [userId]: {
                   ...userData,
                   documents: {
                       ...userData.documents,
                       [docType]: { ...userData.documents[docType], ...updates }
                   }
               }
           }
       });
    };

    const updateDocument = async (docType: DocumentType, file: File) => {
        if (!user) return;
        updateDocumentState(user.id, docType, { file, status: DocumentStatus.Pending, rejectionReason: undefined, aiVerificationResult: undefined });
        
        try {
            const { isVerified, reason } = await verifyDocumentImage(file);
            // Store AI result but keep status as Pending for admin review
            updateDocumentState(user.id, docType, { 
                status: DocumentStatus.Pending, 
                aiVerificationResult: { isVerified, reason }
            });

        } catch (error) {
            console.error("Verification failed:", error);
            updateDocumentState(user.id, docType, { 
                status: DocumentStatus.Rejected, 
                rejectionReason: "An error occurred during verification. Please try again." 
            });
        }
    };
    
    const updateFaceVerification = async (photoDataUrl: string) => {
        if (!user) return;
        const mockFile = new File([photoDataUrl], 'face-capture.jpg', { type: 'image/jpeg' });
        
        updateDocumentState(user.id, 'faceVerification', { file: mockFile, status: DocumentStatus.Pending, rejectionReason: undefined, aiVerificationResult: undefined });

        try {
            const { isVerified, reason } = await verifyFaceImage(photoDataUrl);
            // Store AI result but keep status as Pending for admin review
            updateDocumentState(user.id, 'faceVerification', {
                status: DocumentStatus.Pending, 
                aiVerificationResult: { isVerified, reason }
            });
            
        } catch (error) {
            console.error("Face verification failed:", error);
            updateDocumentState(user.id, 'faceVerification', { 
                status: DocumentStatus.Rejected, 
                rejectionReason: "An error occurred during verification. Please try again." 
            });
        }
    };

    const updateProfile = async (name: string): Promise<void> => {
        if (!user) throw new Error("Not signed in.");
        const updatedUser = { ...user, name };
        setUser(updatedUser);
        MOCK_USERS[user.id] = updatedUser;
        persistUserSession(updatedUser);
    };

    const changePassword = async (currentPass: string, newPass: string): Promise<void> => {
        if (!user || user.provider !== 'email' || MOCK_PASSWORDS[user.email] !== currentPass) {
            throw new Error("Incorrect current password.");
        }
        MOCK_PASSWORDS[user.email] = newPass;
    };
    
    const payFineOrToll = (fineId: string) => {
        if (!user) return;
        
        setAllFinesAndTolls(prev => prev.map(f => f.id === fineId ? { ...f, status: 'Paid' } : f));
        
        // This is a bit inefficient but fine for mock data. In a real app, you'd update the DB.
         setAllUserData(prev => ({
            ...prev,
            [user.id]: {
                ...prev[user.id],
                finesAndTolls: prev[user.id].finesAndTolls.map(f => f.id === fineId ? { ...f, status: 'Paid' } : f)
            }
        }));
    };

    const toggleFavoriteCar = (carId: string) => {
        if (!user) return;
        setAllUserData(prev => {
            const userData = prev[user.id];
            if (!userData) return prev;
            
            const currentFavorites = userData.favoriteCarIds || [];
            const isFavorite = currentFavorites.includes(carId);
            
            const newFavorites = isFavorite
                ? currentFavorites.filter(id => id !== carId)
                : [...currentFavorites, carId];

            return {
                ...prev,
                [user.id]: {
                    ...userData,
                    favoriteCarIds: newFavorites
                }
            };
        });
    };

    const toggleCompareCar = (carId: string) => {
        if (!user) return;
        setAllUserData(prev => {
            const userData = prev[user.id];
            if (!userData) return prev;
            
            const currentCompare = userData.compareCarIds || [];
            const isCompared = currentCompare.includes(carId);
            
            let newCompare: string[];
            
            if (isCompared) {
                newCompare = currentCompare.filter(id => id !== carId);
            } else {
                if (currentCompare.length >= 3) {
                    return prev; 
                }
                newCompare = [...currentCompare, carId];
            }
    
            return {
                ...prev,
                [user.id]: {
                    ...userData,
                    compareCarIds: newCompare
                }
            };
        });
    };

    const clearCompareList = () => {
        if (!user) return;
         setAllUserData(prev => {
            const userData = prev[user.id];
            if (!userData) return prev;
            return {
                ...prev,
                [user.id]: {
                    ...userData,
                    compareCarIds: []
                }
            };
        });
    }


    const verificationStatus = useMemo<OverallVerificationStatus>(() => {
        const { emiratesId, drivingLicense, faceVerification } = documents;
        if (emiratesId.status === DocumentStatus.Verified && drivingLicense.status === DocumentStatus.Verified && faceVerification.status === DocumentStatus.Verified) {
            return OverallVerificationStatus.Verified;
        }
        if (emiratesId.status === DocumentStatus.Pending || drivingLicense.status === DocumentStatus.Pending || faceVerification.status === DocumentStatus.Pending) {
            return OverallVerificationStatus.Pending;
        }
        return OverallVerificationStatus.Unverified;
    }, [documents]);

    // --- ADMIN METHODS ---
    const signInAsAdmin = async (username: string, password: string): Promise<boolean> => {
        const adminUser = MOCK_USERS[ADMIN_ROLE_ID];
        if (adminUser && adminUser.email === username && MOCK_PASSWORDS[username] === password) {
            setAdminAuthenticated(true);
            persistAdminSession(true);
            return true;
        }
        return false;
    };


    const signOutAdmin = () => {
        setAdminAuthenticated(false);
        persistAdminSession(false);
    };

    const getAllUsers = () => Object.values(MOCK_USERS);
    const getDataForUser = (userId: string) => allUserData[userId];
    
    const getUsersWithPendingKyc = () => {
        const pending: { user: User; docType: DocumentType; document: UserDocument }[] = [];
        for (const userId in allUserData) {
            const user = MOCK_USERS[userId];
            const data = allUserData[userId];
            if (user && data && user.id !== ADMIN_ROLE_ID) { // Exclude admin from KYC queue
                (Object.keys(data.documents) as DocumentType[]).forEach(docType => {
                    const doc = data.documents[docType];
                    if (doc.status === DocumentStatus.Pending) {
                        pending.push({ user, docType, document: doc });
                    }
                });
            }
        }
        return pending;
    };

    const getAllBookings = () => {
        return Object.values(allUserData).flatMap(data => data.bookings);
    };

    const getBookingById = (bookingId: string) => {
        return getAllBookings().find(b => b.id === bookingId);
    };

    const adminApproveDocument = (userId: string, docType: DocumentType) => {
        updateDocumentState(userId, docType, { status: DocumentStatus.Verified, rejectionReason: undefined });
    };

    const adminRejectDocument = (userId: string, docType: DocumentType, reason: string) => {
        updateDocumentState(userId, docType, { status: DocumentStatus.Rejected, rejectionReason: reason });
    };

    const updateBookingStatus = (bookingId: string, newStatus: BookingStatus) => {
        setAllUserData(prev => {
            const newAllUserData = { ...prev };
            for (const userId in newAllUserData) {
                const bookingIndex = newAllUserData[userId].bookings.findIndex(b => b.id === bookingId);
                if (bookingIndex !== -1) {
                    newAllUserData[userId].bookings[bookingIndex].status = newStatus;
                    break;
                }
            }
            return newAllUserData;
        });
    }

    const startRental = (bookingId: string) => {
        updateBookingStatus(bookingId, 'On Trip');
    };

    const endRental = (bookingId: string) => {
        const booking = getBookingById(bookingId);
        if(!booking) return;

        updateBookingStatus(bookingId, 'Completed');
        // Make car available again
        setCars(prevCars => prevCars.map(car => 
            car.id === booking.car.id ? { ...car, status: 'Available' } : car
        ));
    };

    const updateUserRiskStatus = (userId: string, status: User['riskStatus']) => {
        const userToUpdate = MOCK_USERS[userId];
        if (userToUpdate) {
            userToUpdate.riskStatus = status;
            // In a real app, this would also trigger a re-render if the user list is shown,
            // but for our mock setup, we just update the source of truth.
            // A state update would be needed if the AdminUserManagement component was not re-rendering on its own.
            setUser(prevUser => prevUser && prevUser.id === userId ? { ...prevUser, riskStatus: status } : prevUser);
        }
    };
    
    // --- INVOICE & INSPECTION METHODS ---
    const approveInvoice = (invoiceId: string) => {
        setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, status: 'Approved' } : inv));
    };

    const addInspection = (inspectionData: Omit<VehicleInspection, 'timestamp'>) => {
        const newInspection: VehicleInspection = {
            ...inspectionData,
            timestamp: new Date().toISOString()
        };
        setInspections(prev => [...prev, newInspection]);
    };

    const getInspectionForBooking = (bookingId: string) => {
        return inspections.find(insp => insp.bookingId === bookingId && insp.type === 'pre-rental');
    };

    const getInvoiceForBooking = (bookingId: string) => {
        return invoices.find(inv => inv.bookingId === bookingId);
    };
    
    // --- APP SETTINGS METHODS ---
    const updateSettings = (newSettings: AppSettings) => {
        setSettings(newSettings);
        // In a real app, you'd persist this to a database
    };

    // --- FINES & TOLLS METHODS (ADMIN) ---
    const addFineOrToll = (data: Omit<FineOrToll, 'id'>) => {
        const newFine: FineOrToll = {
            ...data,
            id: `${data.type.charAt(0)}-${Date.now()}`
        };
        setAllFinesAndTolls(prev => [...prev, newFine]);

        // Add to the specific user's data as well
        setAllUserData(prev => {
            const userFines = prev[data.userId]?.finesAndTolls || [];
            return {
                ...prev,
                [data.userId]: { ...prev[data.userId], finesAndTolls: [...userFines, newFine] }
            };
        });
    };
    
    const getAllFinesAndTolls = () => allFinesAndTolls;


    // --- CAR MANAGEMENT METHODS ---
    const getCarById = (id: string) => cars.find(c => c.id === id);
    
    const addCar = (carData: Omit<Car, 'id'>) => {
        const newCar: Car = { ...carData, id: `car-${Date.now()}` };
        setCars(prev => [...prev, newCar]);
    };
    
    const updateCar = (updatedCar: Car) => {
        setCars(prev => prev.map(c => c.id === updatedCar.id ? updatedCar : c));
    };

    const deleteCar = (carId: string) => {
        setCars(prev => prev.filter(c => c.id !== carId));
    };


    const value: AppContextType = {
        isAuthenticated: !!user,
        user,
        documents,
        bookings,
        finesAndTolls,
        favoriteCarIds,
        compareCarIds,
        verificationStatus,
        walletTransactions,
        signIn,
        signOut,
        signUp,
        signInWithGoogle,
        addBooking,
        signAgreement,
        updateDocument,
        updateFaceVerification,
        updateProfile,
        changePassword,
        payFineOrToll,
        toggleFavoriteCar,
        toggleCompareCar,
        clearCompareList,
        isAdminAuthenticated,
        signInAsAdmin,
        signOutAdmin,
        getAllUsers,
        getDataForUser,
        getUsersWithPendingKyc,
        getAllBookings,
        getBookingById,
        getAllFinesAndTolls,
        adminApproveDocument,
        adminRejectDocument,
        startRental,
        endRental,
        addFineOrToll,
        updateUserRiskStatus,
        invoices,
        inspections,
        approveInvoice,
        addInspection,
        getInspectionForBooking,
        getInvoiceForBooking,
        settings,
        updateSettings,
        cars,
        addCar,
        updateCar,
        deleteCar,
        getCarById
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};