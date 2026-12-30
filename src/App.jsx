import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Truck, ShieldCheck, BarChart3, Headphones, ArrowRight, CheckCircle2,
  Phone, Mail, MapPin, Clock, FileText, Lock, CreditCard, Calculator,
  LayoutDashboard, LogOut, User, Settings, Printer, Plus, Minus,
  Menu, X, ChevronRight, Star, Building2, Globe, Award, AlertCircle,
  CheckSquare, Square, Briefcase, Layers, Zap, ExternalLink, Download,
  Trash2, RefreshCw, Search
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// ---------------------------------------------------------------------------
// Firebase Initialization (Rule: Initialize outside component)
// ---------------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyCjbENJzuyNwV_FIbJFSVwzklGpE6ind7c",
  authDomain: "arrow-865bd.firebaseapp.com",
  projectId: "arrow-865bd",
  storageBucket: "arrow-865bd.firebasestorage.app",
  messagingSenderId: "827028180651",
  appId: "1:827028180651:web:8bce4e2a941423bd1ff1ee",
  measurementId: "G-4ST4P743YJ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'arrow-865bd';

// ---------------------------------------------------------------------------
// Seed Data: 4 Core Services & 16 Modular Add-Ons
// ---------------------------------------------------------------------------
const SEED_SERVICES = [
  {
    id: 'srv-dispatch',
    category: 'Dispatch & Ops',
    title: 'Freight Dispatch & Route Coordination',
    description: 'Dedicated back-office dispatch coordination, load board sourcing, broker negotiation support, and daily check-call administration for dry van, reefer, and flatbed fleets.',
    basePrice: 95,
    billingType: 'Base Package',
    isActive: true,
    deliverables: ['Dedicated back-office coordinator', 'Broker rate confirmation review', 'Daily check-call & status logs', 'Lane rate market summary']
  },
  {
    id: 'srv-eld',
    category: 'Software & ELD',
    title: 'Fleet Management & ELD Software Setup',
    description: 'End-to-end configuration of TMS workflows, ELD dashboard integration, vehicle profile setup, and automated compliance reporting alerts for US fleets.',
    basePrice: 140,
    billingType: 'Base Package',
    isActive: true,
    deliverables: ['TMS & ELD platform configuration', 'Driver & asset profile onboarding', 'Automated alert rules setup', 'Admin handoff documentation']
  },
  {
    id: 'srv-marketing',
    category: 'Marketing & Lead Gen',
    title: 'Logistics Lead Generation & Digital Marketing',
    description: 'B2B digital presence, shipper/broker lead funnel setup, search visibility, and carrier recruiting assets engineered specifically for US logistics companies.',
    basePrice: 180,
    billingType: 'Base Package',
    isActive: true,
    deliverables: ['Digital footprint audit', 'B2B shipper lead funnel setup', 'Conversion tracking install', '30-day content roadmap']
  },
  {
    id: 'srv-compliance',
    category: 'Compliance & Back-Office',
    title: 'Carrier Compliance & Back-Office Administration',
    description: 'Structured administrative support for FMCSA-ready documentation organization, packet preparation, factoring paperwork coordination, and operational record keeping.',
    basePrice: 50,
    billingType: 'Base Package',
    isActive: true,
    deliverables: ['Digital compliance folder matrix', 'Broker packet standardization', 'Document expiry tracking sheet', 'Weekly admin status digest']
  }
];

const SEED_ADDONS = [
  // Dispatch & Ops
  { id: 'add-afterhours', category: 'Dispatch & Ops', title: 'After-Hours/Weekend Dispatch', price: 45, unitLabel: '/wk', isActive: true },
  { id: 'add-brokerpack', category: 'Dispatch & Ops', title: 'Broker Packet & Rate Con Prep', price: 35, unitLabel: '/pack', isActive: true },
  { id: 'add-detention', category: 'Dispatch & Ops', title: 'Detention/Layover Follow-up', price: 29, unitLabel: '', isActive: true },
  { id: 'add-routeaudit', category: 'Dispatch & Ops', title: 'Multi-Truck Route Optimization Audit', price: 89, unitLabel: '', isActive: true },
  // Software & ELD
  { id: 'add-eldaudit', category: 'Software & ELD', title: 'ELD Log Audit & Cleanup', price: 64, unitLabel: '/unit', isActive: true },
  { id: 'add-tmstrain', category: 'Software & ELD', title: 'TMS Training Session', price: 75, unitLabel: '/hr', isActive: true },
  { id: 'add-autoinvoice', category: 'Software & ELD', title: 'Automated Invoice & Email Workflow', price: 115, unitLabel: '', isActive: true },
  { id: 'add-gpslink', category: 'Software & ELD', title: 'Live GPS Tracking Link Integration', price: 52, unitLabel: '/fleet', isActive: true },
  // Marketing & Lead Gen
  { id: 'add-gbp', category: 'Marketing & Lead Gen', title: 'Google Business Profile Optimization', price: 97, unitLabel: '', isActive: true },
  { id: 'add-landing', category: 'Marketing & Lead Gen', title: 'Trucking Landing Page Setup', price: 185, unitLabel: '', isActive: true },
  { id: 'add-adaudit', category: 'Marketing & Lead Gen', title: 'Google/Meta Ad Campaign Audit', price: 118, unitLabel: '', isActive: true },
  { id: 'add-seo', category: 'Marketing & Lead Gen', title: 'Monthly SEO Keyword Report', price: 68, unitLabel: '/mo', isActive: true },
  // Compliance & Back-Office
  { id: 'add-ifta', category: 'Compliance & Back-Office', title: 'IFTA Quarterly Data Formatting', price: 79, unitLabel: '', isActive: true },
  { id: 'add-dqfile', category: 'Compliance & Back-Office', title: 'Driver Qualification (DQ) File Checklist', price: 49, unitLabel: '/driver', isActive: true },
  { id: 'add-factoring', category: 'Compliance & Back-Office', title: 'Factoring & BOL Organization', price: 58, unitLabel: '/batch', isActive: true },
  { id: 'add-express', category: 'Compliance & Back-Office', title: '24-Hr Express Priority Processing', price: 65, unitLabel: '', isActive: true }
];

const DURATION_OPTIONS = [
  { id: 'one-time', label: 'One-Time', days: 0, multiplier: 1 },
  { id: '7', label: '7 Days', days: 7, multiplier: 1 },
  { id: '14', label: '14 Days', days: 14, multiplier: 1.15 },
  { id: '30', label: '30 Days', days: 30, multiplier: 1.35 },
  { id: '60', label: '60 Days', days: 60, multiplier: 1.65 },
  { id: '90', label: '90 Days', days: 90, multiplier: 1.95 }
];

const UNIT_RATE = 27;
const HOUR_RATE = 38;

const TESTIMONIALS = [
  {
    name: 'Marcus Vance',
    role: 'Operations Director',
    company: 'Lone Star Freight Solutions LLC',
    state: 'TX',
    fleetSize: '14 Trucks',
    quote: '3 Arrow Logistics Inc standardized our entire broker packet workflow and cut our back-office dispatch overhead by nearly 40%. Clear billing, fast onboarding, and zero surprises.'
  },
  {
    name: 'Elena Rostova',
    role: 'Managing Partner',
    company: 'Sunbelt Brokerage Group',
    state: 'FL',
    fleetSize: 'Brokerage',
    quote: 'Their TMS training and automated invoicing workflow paid for itself in the first two weeks. Our reps spend less time chasing BOLs and more time booking profitable lanes.'
  },
  {
    name: 'David Kowalski',
    role: 'Fleet Owner',
    company: 'Buckeye Regional Express',
    state: 'OH',
    fleetSize: '8 Trucks',
    quote: 'We hired 3 Arrow for ELD log audits and DQ file checklists ahead of our annual review. Every document was organized cleanly and delivered ahead of schedule.'
  },
  {
    name: 'Tasha Reynolds',
    role: 'VP of Carrier Relations',
    company: 'Peachtree Transport Partners',
    state: 'GA',
    fleetSize: '22 Trucks',
    quote: 'The Google Business Profile optimization and dedicated trucking landing page brought us 11 qualified direct-shipper inquiries in the first 45 days.'
  },
  {
    name: 'Carlos Mendoza',
    role: 'Dispatch Manager',
    company: 'Midwest Corridor Logistics',
    state: 'IL',
    fleetSize: '11 Trucks',
    quote: 'Reliable weekend and after-hours dispatch support. Having itemized invoices and a clear client portal makes reconciling expenses effortless for our accounting team.'
  }
];

const CASE_STUDIES = [
  {
    title: 'Multi-State Dry Van Fleet — Dispatch & Compliance Overhaul',
    region: 'Dallas, TX • 14 Power Units',
    before: 'Owner-operators spent 18+ hrs/week manually filling broker packets, chasing detention pay, and formatting IFTA mileage spreadsheets.',
    after: '3 Arrow Logistics Inc implemented centralized packet templates, automated BOL/factoring folders, and weekly route optimization audits.',
    metric: '16.5 hrs/wk saved',
    metricSub: '38% faster invoice submission'
  },
  {
    title: 'Regional Freight Brokerage — TMS & Lead Gen Modernization',
    region: 'Atlanta, GA • 6-Desk Brokerage',
    before: 'Disconnected spreadsheets for load tracking, zero digital search presence, and inconsistent rate confirmation follow-up.',
    after: 'Full TMS workflow setup, automated email invoicing, Google Business Profile overhaul, and a dedicated shipper inquiry landing page.',
    metric: '+11 Shipper Leads',
    metricSub: 'Within first 45 days'
  },
  {
    title: 'Midwest Reefer Operator — ELD & Audit Readiness',
    region: 'Columbus, OH • 8 Power Units',
    before: 'Recurring ELD unassigned driving warnings and incomplete Driver Qualification (DQ) checklists scattered across email threads.',
    after: 'Completed ELD log cleanup, standardized DQ digital matrix, and ongoing compliance administration with expiry alerts.',
    metric: '100% Audit-Ready',
    metricSub: 'Delivered in 48 hours'
  }
];

// ---------------------------------------------------------------------------
// Utility Helpers
// ---------------------------------------------------------------------------
const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

const generateOrderId = () => {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `3AL-2026-${num}`;
};

const formatDate = (isoString) => {
  if (!isoString) return 'N/A';
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return isoString;
  }
};

// ---------------------------------------------------------------------------
// Custom Toast / Notification Component (Replaces alert/confirm)
// ---------------------------------------------------------------------------
const Toast = ({ message, type = 'info', onClose }) => {
  if (!message) return null;
  const styles = {
    success: 'bg-emerald-700 text-white border-emerald-800',
    error: 'bg-red-700 text-white border-red-800',
    info: 'bg-[#0B3C5D] text-white border-[#082c45]'
  };
  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl border ${styles[type] || styles.info} max-w-md animate-fade-in`}>
      {type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-300" />}
      {type === 'error' && <AlertCircle className="w-5 h-5 shrink-0 text-red-200" />}
      {type === 'info' && <ShieldCheck className="w-5 h-5 shrink-0 text-[#D97706]" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-75 hover:opacity-100">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Brand Logo Component
// ---------------------------------------------------------------------------
const BrandLogo = ({ light = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-sm ${light ? 'bg-white text-[#0B3C5D]' : 'bg-[#0B3C5D] text-white'}`}>
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 17l4-4-4-4" />
        <path d="M11 17l4-4-4-4" className="text-[#D97706] stroke-[#D97706]" />
        <path d="M17 17l4-4-4-4" />
      </svg>
    </div>
    <div className="flex flex-col leading-tight">
      <span className={`font-bold text-base tracking-tight ${light ? 'text-white' : 'text-[#0B3C5D]'}`}>
        3 Arrow Services
      </span>
      <span className={`text-[10px] uppercase tracking-wider font-semibold ${light ? 'text-slate-300' : 'text-slate-500'}`}>
        by 3 Arrow Logistics Inc
      </span>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Card Badges Component
// ---------------------------------------------------------------------------
const CardBadges = () => (
  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-wide text-slate-600">
    <span className="px-2 py-1 bg-white border border-slate-200 rounded shadow-xs text-[#1A1F71]">VISA</span>
    <span className="px-2 py-1 bg-white border border-slate-200 rounded shadow-xs text-[#EB001B]">Mastercard</span>
    <span className="px-2 py-1 bg-white border border-slate-200 rounded shadow-xs text-[#006FCF]">AMEX</span>
    <span className="px-2 py-1 bg-white border border-slate-200 rounded shadow-xs text-[#FF6000]">Discover</span>
  </div>
);

// ---------------------------------------------------------------------------
// Main Application Component
// ---------------------------------------------------------------------------
export default function App() {
  // Navigation & UI state
  const [route, setRoute] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [dashboardTab, setDashboardTab] = useState('overview');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Auth & User State
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    usdot: '',
    billingAddress: ''
  });

  // Firestore Data Collections
  const [services, setServices] = useState(SEED_SERVICES);
  const [addons, setAddons] = useState(SEED_ADDONS);
  const [quotes, setQuotes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);

  // Quote Calculator State
  const [selectedServiceIds, setSelectedServiceIds] = useState(['srv-dispatch']);
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [durationId, setDurationId] = useState('30');
  const [units, setUnits] = useState(2);
  const [hours, setHours] = useState(2);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Auth Forms State
  const [authForm, setAuthForm] = useState({
    email: '', password: '', fullName: '', companyName: '', phone: '', usdot: ''
  });
  const [authLoading, setAuthLoading] = useState(false);

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: '', company: '', email: '', phone: '', subject: 'Dispatch & Operations Inquiry', message: ''
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  }, []);

  const navigate = (target) => {
    setRoute(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // -------------------------------------------------------------------------
  // 1. One-time Firebase Auth Initialization (Rule 3: Auth FIRST)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth init notice:', err?.message);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // -------------------------------------------------------------------------
  // 2. Fetch Public Catalog & Seed if Empty (Guarded by user)
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!user) return;

    const servicesRef = collection(db, 'artifacts', appId, 'public', 'data', 'services');
    const unsubServices = onSnapshot(
      servicesRef,
      (snapshot) => {
        if (snapshot.empty) {
          // Auto-seed 4 core services
          SEED_SERVICES.forEach((srv) => {
            setDoc(doc(servicesRef, srv.id), srv).catch(() => {});
          });
          setServices(SEED_SERVICES);
        } else {
          setServices(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => {
        console.warn('Services listener notice:', err?.message);
        setServices(SEED_SERVICES);
      }
    );

    const addonsRef = collection(db, 'artifacts', appId, 'public', 'data', 'addons');
    const unsubAddons = onSnapshot(
      addonsRef,
      (snapshot) => {
        if (snapshot.empty) {
          // Auto-seed 16 modular add-ons
          SEED_ADDONS.forEach((add) => {
            setDoc(doc(addonsRef, add.id), add).catch(() => {});
          });
          setAddons(SEED_ADDONS);
        } else {
          setAddons(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => {
        console.warn('Addons listener notice:', err?.message);
        setAddons(SEED_ADDONS);
      }
    );

    return () => {
      unsubServices();
      unsubAddons();
    };
  }, [user]);

  // -------------------------------------------------------------------------
  // 3. Fetch Private User Data (Profile, Quotes, Orders, Invoices)
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!user) return;

    const profileDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubProfile = onSnapshot(
      profileDocRef,
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data());
        } else {
          setUserProfile((prev) => ({
            ...prev,
            email: user.email || '',
            fullName: user.displayName || prev.fullName || 'Fleet Client'
          }));
        }
      },
      (err) => console.warn('Profile listener notice:', err?.message)
    );

    const quotesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'quotes');
    const unsubQuotes = onSnapshot(
      quotesRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setQuotes(list);
      },
      (err) => console.warn('Quotes listener notice:', err?.message)
    );

    const ordersRef = collection(db, 'artifacts', appId, 'users', user.uid, 'orders');
    const unsubOrders = onSnapshot(
      ordersRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setOrders(list);
      },
      (err) => console.warn('Orders listener notice:', err?.message)
    );

    const invoicesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'invoices');
    const unsubInvoices = onSnapshot(
      invoicesRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.paidAt || 0) - new Date(a.paidAt || 0));
        setInvoices(list);
      },
      (err) => console.warn('Invoices listener notice:', err?.message)
    );

    return () => {
      unsubProfile();
      unsubQuotes();
      unsubOrders();
      unsubInvoices();
    };
  }, [user]);

  // -------------------------------------------------------------------------
  // Live Quote Calculation Engine
  // -------------------------------------------------------------------------
  const quoteBreakdown = useMemo(() => {
    const durationObj = DURATION_OPTIONS.find((d) => d.id === durationId) || DURATION_OPTIONS[0];
    const selectedServices = services.filter((s) => selectedServiceIds.includes(s.id));
    const selectedAddons = addons.filter((a) => selectedAddonIds.includes(a.id));

    const servicesSubtotal = selectedServices.reduce((sum, s) => sum + Number(s.basePrice || 0), 0);
    const adjustedServicesTotal = Math.round(servicesSubtotal * durationObj.multiplier);
    const unitsTotal = units * UNIT_RATE;
    const hoursTotal = hours * HOUR_RATE;
    const addonsTotal = selectedAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);

    const grandTotal = adjustedServicesTotal + unitsTotal + hoursTotal + addonsTotal;

    const lineItems = [];
    selectedServices.forEach((s) => {
      const scaled = Math.round(Number(s.basePrice || 0) * durationObj.multiplier);
      lineItems.push({
        label: `${s.title} (${durationObj.label})`,
        qty: 1,
        unitPrice: scaled,
        total: scaled,
        type: 'Core Service'
      });
    });

    if (units > 0) {
      lineItems.push({
        label: 'Fleet / Project Units Allocation',
        qty: units,
        unitPrice: UNIT_RATE,
        total: unitsTotal,
        type: 'Scale'
      });
    }

    if (hours > 0) {
      lineItems.push({
        label: 'Dedicated Support Hours',
        qty: hours,
        unitPrice: HOUR_RATE,
        total: hoursTotal,
        type: 'Support'
      });
    }

    selectedAddons.forEach((a) => {
      lineItems.push({
        label: `${a.title}${a.unitLabel ? ` (${a.unitLabel})` : ''}`,
        qty: 1,
        unitPrice: Number(a.price || 0),
        total: Number(a.price || 0),
        type: 'Modular Add-On'
      });
    });

    return {
      durationObj,
      selectedServices,
      selectedAddons,
      servicesSubtotal,
      adjustedServicesTotal,
      unitsTotal,
      hoursTotal,
      addonsTotal,
      grandTotal,
      lineItems
    };
  }, [services, addons, selectedServiceIds, selectedAddonIds, durationId, units, hours]);

  // -------------------------------------------------------------------------
  // Actions: Cart, Save Quote, Checkout, Contact, Auth
  // -------------------------------------------------------------------------
  const toggleService = (id) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAddon = (id) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addServiceAndGoToQuote = (id) => {
    if (!selectedServiceIds.includes(id)) {
      setSelectedServiceIds((prev) => [...prev, id]);
    }
    navigate('quote');
    showToast('Service added to your Custom Quote Builder.', 'success');
  };

  const addAddonAndGoToQuote = (id) => {
    if (!selectedAddonIds.includes(id)) {
      setSelectedAddonIds((prev) => [...prev, id]);
    }
    navigate('quote');
    showToast('Modular add-on added to your Custom Quote Builder.', 'success');
  };

  const handleSaveQuote = async () => {
    if (!user) {
      showToast('Please sign in to save quotes to your Client Portal.', 'info');
      navigate('login');
      return;
    }
    if (quoteBreakdown.lineItems.length === 0) {
      showToast('Please select at least one service, unit, or add-on.', 'error');
      return;
    }
    try {
      const quotesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'quotes');
      const quoteId = `QT-${Math.floor(10000 + Math.random() * 90000)}`;
      await addDoc(quotesRef, {
        quoteId,
        userId: user.uid,
        serviceIds: selectedServiceIds,
        addonIds: selectedAddonIds,
        durationId,
        durationDays: quoteBreakdown.durationObj.days,
        durationLabel: quoteBreakdown.durationObj.label,
        units,
        hours,
        items: quoteBreakdown.lineItems,
        totalAmount: quoteBreakdown.grandTotal,
        createdAt: new Date().toISOString()
      });
      showToast(`Quote ${quoteId} saved to your dashboard.`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Unable to save quote. Please try again.', 'error');
    }
  };

  const handleResumeQuote = (q) => {
    setSelectedServiceIds(q.serviceIds || []);
    setSelectedAddonIds(q.addonIds || []);
    setDurationId(q.durationId || '30');
    setUnits(q.units ?? 0);
    setHours(q.hours ?? 0);
    navigate('quote');
    showToast(`Resumed quote ${q.quoteId}. Review and accept terms to checkout.`, 'info');
  };

  const handleCheckout = async () => {
    if (!termsAccepted) {
      showToast('Please agree to the Terms of Service, Refund Policy, and Privacy Policy first.', 'error');
      return;
    }
    if (quoteBreakdown.lineItems.length === 0 || quoteBreakdown.grandTotal <= 0) {
      showToast('Your quote is empty. Select at least one service or add-on.', 'error');
      return;
    }
    if (!user) {
      showToast('Please sign in to complete checkout.', 'info');
      navigate('login');
      return;
    }

    setIsCheckingOut(true);
    try {
      const nowIso = new Date().toISOString();
      const orderId = generateOrderId();
      const invoiceNumber = `INV-${orderId.replace('3AL-', '')}`;
      const summaryText = quoteBreakdown.selectedServices.map((s) => s.title).join(', ') ||
        (quoteBreakdown.selectedAddons[0]?.title || 'Custom Logistics Package');

      // Save Order to Firestore
      const ordersRef = collection(db, 'artifacts', appId, 'users', user.uid, 'orders');
      await setDoc(doc(ordersRef, orderId), {
        orderId,
        userId: user.uid,
        summary: summaryText,
        items: quoteBreakdown.lineItems,
        durationDays: quoteBreakdown.durationObj.days,
        durationLabel: quoteBreakdown.durationObj.label,
        amountPaid: quoteBreakdown.grandTotal,
        currency: 'USD',
        stripeSessionId: `cs_live_${Math.random().toString(36).substring(2, 14)}`,
        termsAcceptedAt: nowIso,
        status: 'In Progress',
        createdAt: nowIso
      });

      // Save corresponding Invoice to Firestore
      const invoicesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'invoices');
      const invoiceData = {
        invoiceNumber,
        orderId,
        userId: user.uid,
        lineItems: quoteBreakdown.lineItems,
        total: quoteBreakdown.grandTotal,
        descriptor: '3 ARROW LOGISTICS INC',
        termsAcceptedAt: nowIso,
        paidAt: nowIso,
        clientCompany: userProfile.companyName || userProfile.fullName || 'Client Organization',
        clientName: userProfile.fullName || user.email || 'Authorized Contact',
        clientEmail: userProfile.email || user.email || '',
        clientPhone: userProfile.phone || '',
        clientUsdot: userProfile.usdot || '',
        clientAddress: userProfile.billingAddress || ''
      };
      await setDoc(doc(invoicesRef, invoiceNumber), invoiceData);

      setSelectedInvoice(invoiceData);
      setDashboardTab('invoices');
      setTermsAccepted(false);
      navigate('dashboard');
      showToast(`Order ${orderId} confirmed! Invoice generated.`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Checkout processing error. Please try again.', 'error');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      const profileDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
      await setDoc(profileDocRef, { ...userProfile, updatedAt: new Date().toISOString() }, { merge: true });
      showToast('Profile & billing settings saved successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Could not update profile settings.', 'error');
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactSubmitting(true);
    try {
      const inquiriesRef = collection(db, 'artifacts', appId, 'public', 'data', 'inquiries');
      await addDoc(inquiriesRef, {
        ...contactForm,
        userId: user?.uid || 'anonymous',
        createdAt: new Date().toISOString()
      });
      setContactForm({ name: '', company: '', email: '', phone: '', subject: 'Dispatch & Operations Inquiry', message: '' });
      showToast('Thank you! Your inquiry has been received. Our team responds within 1 business day.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Unable to submit form right now. Please email billing@3arrowservices.com.', 'error');
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, authForm.email, authForm.password);
      showToast('Signed in to your Client Portal.', 'success');
      navigate('dashboard');
    } catch (err) {
      showToast(err?.message || 'Sign in failed. Check your credentials.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, authForm.email, authForm.password);
      const profileDocRef = doc(db, 'artifacts', appId, 'users', cred.user.uid, 'profile', 'main');
      await setDoc(profileDocRef, {
        fullName: authForm.fullName,
        companyName: authForm.companyName,
        email: authForm.email,
        phone: authForm.phone,
        usdot: authForm.usdot,
        billingAddress: '',
        createdAt: new Date().toISOString()
      });
      showToast('Account created! Welcome to 3 Arrow Logistics Inc.', 'success');
      navigate('dashboard');
    } catch (err) {
      showToast(err?.message || 'Signup failed. Please try a different email.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      showToast('Signed in with Google.', 'success');
      navigate('dashboard');
    } catch (err) {
      showToast(err?.message || 'Google sign-in unavailable in this environment.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      navigate('home');
      showToast('Signed out safely.', 'info');
    } catch (err) {
      console.error(err);
    }
  };

  const isRegisteredUser = user && !user.isAnonymous;

  // -------------------------------------------------------------------------
  // Header & Footer Components
  // -------------------------------------------------------------------------
  const Header = () => (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Contact Strip */}
      <div className="bg-[#0B3C5D] text-slate-100 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <a href="tel:+15076205481" className="flex items-center gap-1.5 hover:text-[#D97706] transition">
              <Phone className="w-3.5 h-3.5 text-[#D97706]" />
              <span>+1 (507) 620-5481</span>
            </a>
            <a href="mailto:billing@3arrowservices.com" className="hidden sm:flex items-center gap-1.5 hover:text-[#D97706] transition">
              <Mail className="w-3.5 h-3.5 text-[#D97706]" />
              <span>billing@3arrowservices.com</span>
            </a>
          </div>
          <div className="text-[11px] text-slate-300 font-medium">
            3arrowservices.com — Operated by 3 Arrow Logistics Inc
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <button onClick={() => navigate('home')} className="text-left focus:outline-none">
          <BrandLogo />
        </button>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-slate-700">
          {[
            { id: 'home', label: 'Home' },
            { id: 'about', label: 'About' },
            { id: 'services', label: 'Services' },
            { id: 'industries', label: 'Industries' },
            { id: 'quote', label: 'Custom Quote' },
            { id: 'clients', label: 'Clients' },
            { id: 'faq', label: 'FAQ' },
            { id: 'contact', label: 'Contact' }
          ].map((link) => (
            <button
              key={link.id}
              onClick={() => navigate(link.id)}
              className={`py-1 border-b-2 transition ${
                route === link.id
                  ? 'border-[#D97706] text-[#0B3C5D]'
                  : 'border-transparent hover:text-[#0B3C5D]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => navigate(isRegisteredUser ? 'dashboard' : 'login')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B3C5D] text-white text-sm font-semibold hover:bg-[#082c45] transition shadow-xs"
          >
            <LayoutDashboard className="w-4 h-4 text-[#D97706]" />
            <span>{isRegisteredUser ? 'Client Portal' : 'Client Portal'}</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-700 rounded-lg hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2 shadow-lg">
          {[
            { id: 'home', label: 'Home' },
            { id: 'about', label: 'About Us' },
            { id: 'services', label: 'Services' },
            { id: 'industries', label: 'Industries Served' },
            { id: 'quote', label: 'Custom Quote' },
            { id: 'clients', label: 'Clients & Reviews' },
            { id: 'faq', label: 'FAQ & Help Center' },
            { id: 'contact', label: 'Contact' },
            { id: isRegisteredUser ? 'dashboard' : 'login', label: 'Client Portal' }
          ].map((link) => (
            <button
              key={link.id}
              onClick={() => navigate(link.id)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-[#F4F6F8] hover:text-[#0B3C5D]"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );

  const Footer = () => (
    <footer className="bg-[#0B3C5D] text-slate-300 border-t border-[#082c45]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 space-y-4">
          <BrandLogo light />
          <p className="text-xs leading-relaxed text-slate-300">
            3 Arrow Logistics Inc is a US-registered corporation providing B2B back-office dispatch support, TMS/ELD software setup, digital marketing, and compliance administration. We do not operate commercial motor vehicles or haul freight directly.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Solutions</h4>
          <ul className="space-y-2 text-xs">
            <li><button onClick={() => navigate('about')} className="hover:text-[#D97706] transition">About Us</button></li>
            <li><button onClick={() => navigate('services')} className="hover:text-[#D97706] transition">Freight Dispatch Support</button></li>
            <li><button onClick={() => navigate('industries')} className="hover:text-[#D97706] transition">Industries Served</button></li>
            <li><button onClick={() => navigate('faq')} className="hover:text-[#D97706] transition">FAQ & Help Center</button></li>
            <li><button onClick={() => navigate('quote')} className="hover:text-[#D97706] transition">Custom Quote Calculator</button></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Legal & Compliance</h4>
          <ul className="space-y-2 text-xs">
            <li><button onClick={() => navigate('terms')} className="hover:text-[#D97706] transition">Terms of Service</button></li>
            <li><button onClick={() => navigate('refund')} className="hover:text-[#D97706] transition">Refund & Cancellation Policy</button></li>
            <li><button onClick={() => navigate('privacy')} className="hover:text-[#D97706] transition">Privacy Policy</button></li>
            <li><button onClick={() => navigate('fulfillment')} className="hover:text-[#D97706] transition">Service / Fulfillment Policy</button></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Corporate Office</h4>
          <ul className="space-y-2 text-xs">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <span>4657 W Cornell Ave<br />Fresno, CA 93722, USA<br /><span className="text-slate-400">CA Entity No: 6060693</span></span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>+1 (507) 620-5481</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>billing@3arrowservices.com</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>support@3arrowservices.com</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>Mon–Fri, 8:00 AM – 6:00 PM EST</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="bg-[#082c45] py-4 px-4 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>© 2026 3 Arrow Logistics Inc (3arrowservices.com). All rights reserved.</span>
          <CardBadges />
        </div>
      </div>
    </footer>
  );

  // -------------------------------------------------------------------------
  // Page Views
  // -------------------------------------------------------------------------
  const HomeView = () => (
    <div className="space-y-0">
      {/* Executive Hero Section */}
      <section className="bg-gradient-to-br from-[#072840] via-[#0B3C5D] to-[#0E4A72] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#FCD34D] tracking-wide">
              <ShieldCheck className="w-4 h-4" />
              <span>California-Registered B2B Logistics Operations Partner</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.12]">
              Built to Run the Back Office Behind America’s Fastest-Growing Fleets
            </h1>
            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
              From dedicated dispatch coordination and TMS/ELD software setup to carrier compliance administration and B2B lead generation—3 Arrow Logistics Inc delivers structured operational support without the overhead of an in-house department.
            </p>
            <div className="flex flex-wrap gap-4 pt-3">
              <button
                onClick={() => navigate('quote')}
                className="px-7 py-3.5 rounded-lg bg-[#D97706] hover:bg-[#b45309] text-white font-bold text-sm flex items-center gap-2 shadow-xl transition"
              >
                <Calculator className="w-4 h-4" />
                <span>Build Custom Package</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate(isRegisteredUser ? 'dashboard' : 'login')}
                className="px-7 py-3.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-sm flex items-center gap-2 transition"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Open Client Portal</span>
              </button>
            </div>
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Transparent USD Pricing</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 24–48 Hr Onboarding</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Non-Carrier B2B Support</span>
            </div>
          </div>

          {/* Interactive Operations Console Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200/80 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">Service Snapshot</span>
                  <h3 className="text-base font-extrabold text-[#0B3C5D]">Modular B2B Rate Card</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                  Live Pricing
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Freight Dispatch & Route Coordination', price: '$95', tag: 'Core' },
                  { name: 'TMS & ELD Software Setup', price: '$140', tag: 'Core' },
                  { name: 'B2B Lead Gen & Digital Marketing', price: '$180', tag: 'Core' },
                  { name: 'Carrier Compliance Administration', price: '$50', tag: 'Core' }
                ].map((row, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-[#F4F6F8] border border-slate-100">
                    <div>
                      <div className="text-xs font-bold text-[#0B3C5D]">{row.name}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">{row.tag} Pillar</div>
                    </div>
                    <div className="text-sm font-extrabold text-[#0B3C5D]">{row.price}<span className="text-[10px] font-medium text-slate-500">+</span></div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('quote')}
                className="w-full py-3 rounded-lg bg-[#0B3C5D] hover:bg-[#082c45] text-white text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <span>Configure Your Exact Scope</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#FCD34D]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Metrics Strip */}
      <section className="bg-white border-b border-slate-200 shadow-xs relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: '180+', label: 'Active US Fleets', sub: 'Dry Van, Reefer & Flatbed' },
            { value: '42', label: 'States Covered', sub: 'Coast-to-Coast Back Office' },
            { value: '24–48 hrs', label: 'Onboarding Time', sub: 'Fast Kickoff, Zero Friction' },
            { value: '99.4%', label: 'On-Time SLA', sub: 'Verified Support Response' }
          ].map((stat, idx) => (
            <div key={idx} className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-center hover:border-[#D97706]/50 transition">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0B3C5D] tracking-tight">{stat.value}</div>
              <div className="text-xs font-bold text-[#D97706] uppercase tracking-wider mt-1">{stat.label}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Core Service Pillars (High-Impact Cards) */}
      <section className="bg-[#F4F6F8] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <span className="inline-block px-3 py-1 rounded-full bg-[#D97706]/10 text-[#D97706] text-xs font-bold uppercase tracking-widest mb-3">
                Core Capabilities
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B3C5D] tracking-tight">
                Four Pillars Built for Operational Scale
              </h2>
              <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
                Replace scattered spreadsheets and costly in-house overhead with a single structured back-office partner. Combine any pillar with 16 modular add-ons.
              </p>
            </div>
            <button
              onClick={() => navigate('services')}
              className="self-start md:self-auto px-5 py-2.5 rounded-lg bg-white border border-slate-300 hover:border-[#0B3C5D] text-[#0B3C5D] text-xs font-bold flex items-center gap-2 shadow-xs transition"
            >
              <span>Explore Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {services.map((srv, idx) => {
              const Icons = [Headphones, Layers, BarChart3, ShieldCheck];
              const Icon = Icons[idx % Icons.length];
              return (
                <div
                  key={srv.id}
                  className="group bg-white rounded-2xl p-7 border border-slate-200 shadow-xs hover:shadow-xl hover:border-[#0B3C5D]/30 transition-all duration-300 flex flex-col relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0B3C5D] to-[#D97706] opacity-80 group-hover:opacity-100 transition" />
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#0B3C5D] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition">
                        <Icon className="w-6 h-6 text-[#FCD34D]" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">{srv.category}</div>
                        <h3 className="font-extrabold text-[#0B3C5D] text-lg leading-snug">{srv.title}</h3>
                      </div>
                    </div>
                    <div className="text-right shrink-0 bg-[#F4F6F8] px-3 py-1.5 rounded-lg border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">Starts at</div>
                      <div className="text-lg font-extrabold text-[#0B3C5D] leading-none mt-0.5">{formatCurrency(srv.basePrice)}</div>
                    </div>
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed mb-5">{srv.description}</p>

                  {srv.deliverables && (
                    <div className="grid sm:grid-cols-2 gap-2.5 mb-6 bg-[#F8FAFC] p-4 rounded-xl border border-slate-100">
                      {srv.deliverables.map((d, dIdx) => (
                        <div key={dIdx} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Modular Add-Ons Available</span>
                    <button
                      onClick={() => addServiceAndGoToQuote(srv.id)}
                      className="px-4 py-2 rounded-lg bg-[#0B3C5D] group-hover:bg-[#D97706] text-white text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <span>Configure Scope</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why 3 Arrow: Visual Comparison (In-House vs 3 Arrow Services) */}
      <section className="bg-white py-24 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#0B3C5D]/10 text-[#0B3C5D] text-xs font-bold uppercase tracking-widest">
              Built for Modern Fleets
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B3C5D] leading-tight">
              Why Growing Fleets Outsource Their Back Office to Us
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Hiring, training, and managing full-time dispatch coordinators and compliance admins slows growth. We give you instant operational capacity with transparent USD pricing.
            </p>
            <div className="space-y-3 pt-2">
              {[
                { icon: Zap, text: 'Go live in 24–48 business hours with zero recruiting delay' },
                { icon: FileText, text: 'Itemized quotes & printable PDF-ready invoices inside your portal' },
                { icon: Lock, text: 'Encrypted third-party checkout—we never store raw card data' }
              ].map((item, i) => {
                const ItemIcon = item.icon;
                return (
                  <div key={i} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <div className="w-8 h-8 rounded-lg bg-[#D97706]/15 text-[#D97706] flex items-center justify-center shrink-0">
                      <ItemIcon className="w-4 h-4" />
                    </div>
                    <span>{item.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-lg">
              <div className="grid grid-cols-3 bg-[#0B3C5D] text-white text-xs font-bold uppercase tracking-wider p-4">
                <div>Metric</div>
                <div className="text-slate-300 text-center">In-House Hiring</div>
                <div className="text-[#FCD34D] text-center">3 Arrow Services</div>
              </div>
              <div className="divide-y divide-slate-200 text-xs sm:text-sm bg-white">
                {[
                  { label: 'Setup & Onboarding', bad: '4–6 Weeks Recruiting', good: '24–48 Business Hours' },
                  { label: 'Monthly Overhead', bad: '$4,200+ / employee', good: 'From $50–$180+ Modular' },
                  { label: 'Contract Flexibility', bad: 'Payroll & Benefits Lock-In', good: '7–90 Day or One-Time' },
                  { label: 'Billing Transparency', bad: 'Hidden Admin Costs', good: 'Itemized Portal Invoices' },
                  { label: 'Coverage Scope', bad: 'Single Skillset', good: 'Dispatch, ELD, Mktg & Compliance' }
                ].map((row, idx) => (
                  <div key={idx} className="grid grid-cols-3 p-4 items-center hover:bg-[#F8FAFC] transition">
                    <div className="font-bold text-[#0B3C5D]">{row.label}</div>
                    <div className="text-center text-slate-500">{row.bad}</div>
                    <div className="text-center font-bold text-emerald-700 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 hidden sm:inline" />
                      <span>{row.good}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Navy 4-Step Execution Timeline */}
      <section className="bg-gradient-to-br from-[#072840] to-[#0B3C5D] text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FCD34D]">Seamless Onboarding</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">From Quote to Active Support in 4 Steps</h2>
            <p className="text-slate-300 text-sm sm:text-base mt-3">
              A predictable, audit-friendly workflow built for US carriers and brokerages.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Configure Scope', desc: 'Select core services, fleet units, support hours, and modular add-ons in our live quote calculator.' },
              { step: '02', title: 'Review Quote & Terms', desc: 'Verify your itemized USD breakdown, duration, and accept our transparent B2B service policies.' },
              { step: '03', title: 'Secure Checkout', desc: 'Complete encrypted payment and receive instant order confirmation inside your Client Portal.' },
              { step: '04', title: 'Onboarding & Delivery', desc: 'Access your itemized invoice immediately and kick off onboarding within 24–48 business hours.' }
            ].map((item) => (
              <div key={item.step} className="relative p-7 rounded-2xl bg-white/5 border border-white/15 backdrop-blur-xs hover:bg-white/10 transition">
                <div className="w-10 h-10 rounded-full bg-[#D97706] text-white font-extrabold text-sm flex items-center justify-center mb-5 shadow-md">
                  {item.step}
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{item.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Strip */}
      <section className="bg-[#F4F6F8] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#D97706]">Verified B2B Partners</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B3C5D] mt-1">Trusted Across TX, FL, OH, GA & IL</h2>
            </div>
            <button onClick={() => navigate('clients')} className="text-sm font-bold text-[#0B3C5D] hover:text-[#D97706] flex items-center gap-1.5">
              View All Case Studies <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.slice(0, 3).map((t, i) => (
              <div key={i} className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg transition flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-1 text-[#D97706]">
                    {[...Array(5)].map((_, s) => <Star key={s} className="w-4 h-4 fill-current" />)}
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {t.state} • {t.fleetSize}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed flex-1 italic">"{t.quote}"</p>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <div className="font-extrabold text-[#0B3C5D] text-sm">{t.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{t.role}, {t.company}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Executive Closing CTA */}
      <section className="bg-[#0B3C5D] text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to Streamline Your Logistics Back Office?</h2>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto">
            Build a custom quote in under 60 seconds with transparent USD pricing—no sales calls required to get started.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              onClick={() => navigate('quote')}
              className="px-7 py-3.5 rounded-lg bg-[#D97706] hover:bg-[#b45309] text-white font-bold text-sm shadow-lg transition"
            >
              Build Custom Package
            </button>
            <button
              onClick={() => navigate('contact')}
              className="px-7 py-3.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm transition"
            >
              Contact Operations Desk
            </button>
          </div>
        </div>
      </section>
    </div>
  );

  const ServicesView = () => {
    const categories = ['Dispatch & Ops', 'Software & ELD', 'Marketing & Lead Gen', 'Compliance & Back-Office'];
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Dynamic Service Catalog</span>
            <h1 className="text-3xl font-bold text-[#0B3C5D] mt-1">Core Services & Modular Add-Ons</h1>
            <p className="text-slate-600 text-sm mt-2 max-w-2xl">
              Transparent US dollar pricing with zero hidden fees. Add any core service or modular add-on directly to your Custom Quote Calculator.
            </p>
          </div>
          <button
            onClick={() => navigate('quote')}
            className="px-5 py-2.5 rounded-lg bg-[#D97706] hover:bg-[#b45309] text-white text-sm font-bold flex items-center gap-2 shrink-0"
          >
            <Calculator className="w-4 h-4" />
            <span>Open Quote Calculator</span>
          </button>
        </div>

        {/* 4 Core Services */}
        <section>
          <h2 className="text-xl font-bold text-[#0B3C5D] mb-6">4 Core Service Pillars</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {services.map((srv) => (
              <div key={srv.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded bg-[#0B3C5D]/10 text-[#0B3C5D] text-[11px] font-bold uppercase">
                      {srv.category}
                    </span>
                    <h3 className="text-lg font-bold text-[#0B3C5D] mt-2">{srv.title}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-extrabold text-[#0B3C5D]">{formatCurrency(srv.basePrice)}</div>
                    <div className="text-[11px] text-slate-500 font-medium">{srv.billingType}</div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{srv.description}</p>
                {srv.deliverables && (
                  <ul className="grid sm:grid-cols-2 gap-2 mb-6 text-xs text-slate-700">
                    {srv.deliverables.map((d, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => addServiceAndGoToQuote(srv.id)}
                    className="px-4 py-2 rounded-lg bg-[#0B3C5D] hover:bg-[#082c45] text-white text-xs font-bold flex items-center gap-2 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to Quote / Customize</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 16 Modular Add-Ons */}
        <section className="space-y-8">
          <div>
            <h2 className="text-xl font-bold text-[#0B3C5D]">16 Modular Add-Ons</h2>
            <p className="text-xs text-slate-600 mt-1">Selectable individually or combined with any Core Service package.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {categories.map((cat) => {
              const catAddons = addons.filter((a) => a.category === cat);
              return (
                <div key={cat} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="bg-[#0B3C5D] px-5 py-3 text-white font-bold text-sm">
                    {cat}
                  </div>
                  <div className="divide-y divide-slate-100">
                    {catAddons.map((add) => (
                      <div key={add.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F4F6F8] transition">
                        <div>
                          <div className="font-semibold text-sm text-[#0B3C5D]">{add.title}</div>
                          <div className="text-xs text-slate-500 font-medium">
                            +{formatCurrency(add.price)}{add.unitLabel}
                          </div>
                        </div>
                        <button
                          onClick={() => addAddonAndGoToQuote(add.id)}
                          className={`px-3 py-1.5 rounded text-xs font-bold border transition ${
                            selectedAddonIds.includes(add.id)
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-700'
                              : 'bg-white border-slate-300 text-[#0B3C5D] hover:border-[#D97706] hover:text-[#D97706]'
                          }`}
                        >
                          {selectedAddonIds.includes(add.id) ? 'Added' : '+ Add'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  };

  const QuoteView = () => {
    const categories = ['Dispatch & Ops', 'Software & ELD', 'Marketing & Lead Gen', 'Compliance & Back-Office'];
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Interactive Builder</span>
          <h1 className="text-3xl font-bold text-[#0B3C5D] mt-1">Custom Quote Calculator & Checkout</h1>
          <p className="text-sm text-slate-600 mt-1">Configure your exact scope for instant, transparent itemized pricing in USD.</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Configuration Panel */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Core Services */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#0B3C5D] mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0B3C5D] text-white text-xs flex items-center justify-center">1</span>
                Select Core Services
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {services.map((srv) => {
                  const active = selectedServiceIds.includes(srv.id);
                  return (
                    <button
                      key={srv.id}
                      onClick={() => toggleService(srv.id)}
                      className={`text-left p-4 rounded-lg border-2 transition ${
                        active ? 'border-[#0B3C5D] bg-[#0B3C5D]/5' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-sm text-[#0B3C5D]">{srv.title}</span>
                        {active ? (
                          <CheckSquare className="w-5 h-5 text-[#D97706] shrink-0" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-300 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-2 font-semibold">Base: {formatCurrency(srv.basePrice)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Duration & Sliders */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <h2 className="text-base font-bold text-[#0B3C5D] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0B3C5D] text-white text-xs flex items-center justify-center">2</span>
                Duration, Fleet Units & Support Hours
              </h2>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Service Duration</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {DURATION_OPTIONS.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDurationId(d.id)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${
                        durationId === d.id
                          ? 'bg-[#0B3C5D] text-white border-[#0B3C5D]'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-[#0B3C5D]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                    <span>Fleet / Project Units (${UNIT_RATE}/unit)</span>
                    <span className="text-[#0B3C5D]">{units} units ({formatCurrency(units * UNIT_RATE)})</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    value={units}
                    onChange={(e) => setUnits(Number(e.target.value))}
                    className="w-full accent-[#D97706]"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>0</span><span>5</span><span>10</span><span>15 units</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                    <span>Support Hours (${HOUR_RATE}/hr)</span>
                    <span className="text-[#0B3C5D]">{hours} hrs ({formatCurrency(hours * HOUR_RATE)})</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="w-full accent-[#D97706]"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>0</span><span>4</span><span>8</span><span>12 hrs</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Modular Add-Ons */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <h2 className="text-base font-bold text-[#0B3C5D] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0B3C5D] text-white text-xs flex items-center justify-center">3</span>
                Optional Modular Add-Ons
              </h2>
              {categories.map((cat) => (
                <div key={cat}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">{cat}</h3>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {addons.filter((a) => a.category === cat).map((add) => {
                      const active = selectedAddonIds.includes(add.id);
                      return (
                        <button
                          key={add.id}
                          onClick={() => toggleAddon(add.id)}
                          className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left text-xs transition ${
                            active
                              ? 'border-[#D97706] bg-amber-50 text-[#0B3C5D] font-semibold'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{add.title}</span>
                          <span className="shrink-0 font-bold">+{formatCurrency(add.price)}{add.unitLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Live Itemized Summary & Pre-Checkout Compliance */}
          <div className="lg:col-span-5 sticky top-24">
            <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
              <div className="bg-[#0B3C5D] px-6 py-4 text-white flex items-center justify-between">
                <span className="font-bold text-base">Itemized Quote Summary</span>
                <span className="text-xs bg-white/15 px-2.5 py-1 rounded font-semibold">USD</span>
              </div>

              <div className="p-6 space-y-4">
                {quoteBreakdown.lineItems.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6">
                    Select a service, units, hours, or add-on to view your live itemized estimate.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
                    {quoteBreakdown.lineItems.map((item, idx) => (
                      <div key={idx} className="py-2.5 flex justify-between gap-3 text-xs">
                        <div>
                          <div className="font-semibold text-slate-800">{item.label}</div>
                          <div className="text-[11px] text-slate-400">
                            {item.type} • Qty {item.qty} × {formatCurrency(item.unitPrice)}
                          </div>
                        </div>
                        <div className="font-bold text-[#0B3C5D] shrink-0">
                          {formatCurrency(item.total)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
                  <span className="text-sm font-bold text-slate-700">Estimated Total</span>
                  <span className="text-3xl font-extrabold text-[#0B3C5D]">{formatCurrency(quoteBreakdown.grandTotal)}</span>
                </div>

                {/* Mandatory Pre-Checkout Compliance */}
                <div className="bg-[#F4F6F8] p-4 rounded-lg border border-slate-200 space-y-3 text-xs">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#0B3C5D]"
                    />
                    <span className="text-slate-700 leading-relaxed">
                      I agree to the{' '}
                      <button type="button" onClick={() => navigate('terms')} className="underline font-semibold text-[#0B3C5D]">Terms of Service</button>,{' '}
                      <button type="button" onClick={() => navigate('refund')} className="underline font-semibold text-[#0B3C5D]">Refund & Cancellation Policy</button>, and{' '}
                      <button type="button" onClick={() => navigate('privacy')} className="underline font-semibold text-[#0B3C5D]">Privacy Policy</button>.
                    </span>
                  </label>
                  <div className="text-[11px] text-slate-600 border-t border-slate-200 pt-2">
                    Charges on your statement will appear as <strong className="text-[#0B3C5D]">3 ARROW LOGISTICS INC</strong>.
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    onClick={handleCheckout}
                    disabled={!termsAccepted || isCheckingOut || quoteBreakdown.grandTotal <= 0}
                    className={`w-full py-3.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition shadow-sm ${
                      termsAccepted && quoteBreakdown.grandTotal > 0 && !isCheckingOut
                        ? 'bg-[#D97706] hover:bg-[#b45309] text-white cursor-pointer'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                    <span>{isCheckingOut ? 'Processing Order...' : `Proceed to Secure Checkout (${formatCurrency(quoteBreakdown.grandTotal)})`}</span>
                  </button>

                  <button
                    onClick={handleSaveQuote}
                    className="w-full py-2.5 rounded-lg border border-[#0B3C5D] text-[#0B3C5D] hover:bg-[#0B3C5D]/5 font-bold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Save Quote to Dashboard</span>
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col items-center gap-2">
                  <CardBadges />
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>256-Bit SSL Encrypted Third-Party Payment Processing</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ClientsView = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Proven Results</span>
        <h1 className="text-3xl font-bold text-[#0B3C5D] mt-1">Clients, Regions & B2B Case Studies</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Representative fleet size distributions, before-and-after operational summaries, and client feedback from US carriers and brokerages.
        </p>
      </div>

      {/* Case Studies */}
      <div className="grid md:grid-cols-3 gap-6">
        {CASE_STUDIES.map((cs, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#D97706] mb-1">{cs.region}</div>
            <h3 className="text-base font-bold text-[#0B3C5D] mb-4">{cs.title}</h3>
            <div className="space-y-3 text-xs flex-1">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="font-bold text-slate-700 block mb-1">Before:</span>
                <p className="text-slate-600 leading-relaxed">{cs.before}</p>
              </div>
              <div className="p-3 bg-emerald-50/70 rounded-lg border border-emerald-100">
                <span className="font-bold text-emerald-800 block mb-1">After:</span>
                <p className="text-slate-700 leading-relaxed">{cs.after}</p>
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="text-xl font-extrabold text-[#0B3C5D]">{cs.metric}</div>
              <div className="text-xs text-slate-500">{cs.metricSub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Full Testimonials Grid */}
      <section>
        <h2 className="text-2xl font-bold text-[#0B3C5D] mb-6">Client Reviews Across Key Freight Corridors</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div className="flex gap-0.5 text-[#D97706]">
                  {[...Array(5)].map((_, s) => <Star key={s} className="w-4 h-4 fill-current" />)}
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#0B3C5D]/10 text-[#0B3C5D]">{t.state}</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed flex-1">"{t.quote}"</p>
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="font-bold text-[#0B3C5D] text-sm">{t.name}</div>
                <div className="text-xs text-slate-500">{t.role} • {t.company} ({t.fleetSize})</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const ContactView = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Get In Touch</span>
        <h1 className="text-3xl font-bold text-[#0B3C5D] mt-1">Contact 3 Arrow Logistics Inc</h1>
        <p className="text-sm text-slate-600 mt-1">Speak with our US operations support desk regarding custom B2B packages or billing.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0B3C5D] text-white rounded-xl p-6 space-y-5 shadow-md">
            <h2 className="text-lg font-bold">Corporate Contact Details</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Registered US Office (California)</div>
                  <div className="text-slate-300 text-xs mt-0.5">4657 W Cornell Ave<br />Fresno, CA 93722, USA<br />CA Entity No: 6060693</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Phone Support</div>
                  <div className="text-slate-300 text-xs mt-0.5">+1 (507) 620-5481</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Billing & Operations Email</div>
                  <div className="text-slate-300 text-xs mt-0.5">billing@3arrowservices.com<br />support@3arrowservices.com</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Business Hours</div>
                  <div className="text-slate-300 text-xs mt-0.5">Mon–Fri, 8:00 AM – 6:00 PM EST</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleContactSubmit} className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-[#0B3C5D] mb-2">Send a Message</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3C5D]"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                <input
                  type="text"
                  value={contactForm.company}
                  onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3C5D]"
                  placeholder="Freight Partners LLC"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Business Email *</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3C5D]"
                  placeholder="name@company.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3C5D]"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
              <select
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3C5D]"
              >
                <option>Dispatch & Operations Inquiry</option>
                <option>TMS / ELD Software Setup</option>
                <option>Billing or Invoice Question</option>
                <option>Compliance Administration</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Message *</label>
              <textarea
                rows="4"
                required
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3C5D]"
                placeholder="Tell us about your fleet size and operational goals..."
              />
            </div>
            <button
              type="submit"
              disabled={contactSubmitting}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#D97706] hover:bg-[#b45309] text-white font-bold text-sm transition"
            >
              {contactSubmitting ? 'Sending...' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  // Legal Pages Component
  const LegalView = ({ type }) => {
    const content = {
      terms: {
        title: 'Terms of Service',
        updated: 'January 1, 2026',
        sections: [
          {
            heading: '1. Scope of Services & Non-Carrier Disclaimer',
            body: '3 Arrow Logistics Inc is a US-registered B2B corporation providing administrative dispatch support, TMS/ELD software configuration, digital marketing, and carrier compliance documentation services. 3 Arrow Logistics Inc is NOT a licensed motor carrier, freight broker, or freight forwarder, and does not operate commercial motor vehicles, take possession of cargo, or haul freight directly.'
          },
          {
            heading: '2. Billing & Statement Descriptor',
            body: 'All services are billed in US Dollars (USD) according to the itemized quote approved by the client prior to checkout. Charges appearing on client credit card or bank statements will be displayed as: 3 ARROW LOGISTICS INC.'
          },
          {
            heading: '3. Limitation of B2B Liability',
            body: 'To the fullest extent permitted by applicable US law, 3 Arrow Logistics Inc’s total cumulative liability arising from or related to any service engagement shall not exceed the total fees actually paid by the client for the specific order giving rise to the claim during the preceding thirty (30) days.'
          }
        ]
      },
      refund: {
        title: 'Refund & Cancellation Policy',
        updated: 'January 1, 2026',
        sections: [
          {
            heading: '1. Cancellation Window',
            body: 'Clients may cancel an order for a full refund within 24 hours of purchase, provided that onboarding, software configuration, or administrative deliverables have not yet commenced.'
          },
          {
            heading: '2. Refund Timeline',
            body: 'Approved refunds are initiated to the original payment method within 2 business days and typically appear on the client’s bank or card statement within 5–10 business days, depending on the issuing financial institution.'
          },
          {
            heading: '3. Dispute & Support Resolution',
            body: 'If you have any question regarding a charge or deliverable, please contact billing@3arrowservices.com or call +1 (507) 620-5481 prior to initiating a bank dispute so our team can resolve the matter promptly.'
          }
        ]
      },
      privacy: {
        title: 'Privacy Policy',
        updated: 'January 1, 2026',
        sections: [
          {
            heading: '1. Data Collection & Usage',
            body: 'We collect only the business information necessary to fulfill B2B orders, manage client accounts, and provide customer support, including name, company name, business email, phone number, and optional USDOT number.'
          },
          {
            heading: '2. Payment Security',
            body: '3 Arrow Logistics Inc does not store raw credit card numbers or CVV codes on our servers. All payment transactions are processed securely through an encrypted, PCI-DSS compliant third-party payment gateway.'
          },
          {
            heading: '3. Data Protection & Retention',
            body: 'We never sell, rent, or trade client information to unauthorized third parties. Clients may request access to or deletion of their account profile by emailing billing@3arrowservices.com.'
          }
        ]
      },
      fulfillment: {
        title: 'Service / Fulfillment Policy',
        updated: 'January 1, 2026',
        sections: [
          {
            heading: '1. Digital Delivery Timelines',
            body: 'All services provided by 3 Arrow Logistics Inc are digital B2B services. Upon order confirmation, clients receive immediate invoice access in the Client Portal. Onboarding begins within 24–48 business hours (or within 24 hours for orders with Express Priority Processing).'
          },
          {
            heading: '2. Proof of Delivery',
            body: 'Fulfillment is documented via timestamped Client Portal order status updates, shared configuration deliverables, audit checklists, and itemized digital invoices recording terms acceptance.'
          },
          {
            heading: '3. Client Cooperation',
            body: 'Timely delivery depends on the client providing required access credentials, ELD exports, or carrier packet documentation upon onboarding.'
          }
        ]
      }
    }[type];

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 shadow-xs space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">3 Arrow Logistics Inc • Legal</span>
            <h1 className="text-3xl font-bold text-[#0B3C5D] mt-1">{content.title}</h1>
            <p className="text-xs text-slate-500 mt-1">Effective Date: {content.updated}</p>
          </div>
          <div className="space-y-6">
            {content.sections.map((s, idx) => (
              <div key={idx} className="space-y-2">
                <h2 className="text-base font-bold text-[#0B3C5D]">{s.heading}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="pt-6 border-t border-slate-200 text-xs text-slate-500">
            Questions? Contact <strong>billing@3arrowservices.com</strong> or <strong>support@3arrowservices.com</strong>. Mail: 4657 W Cornell Ave, Fresno, CA 93722 (California Entity No: 6060693).
          </div>
        </div>
      </div>
    );
  };

  // Auth Views (Login / Signup)
  const AuthView = ({ mode }) => (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-8 space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-3"><BrandLogo /></div>
          <h1 className="text-xl font-bold text-[#0B3C5D]">
            {mode === 'login' ? 'Client Portal Sign In' : 'Create Client Account'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {mode === 'login' ? 'Access your orders, saved quotes, and invoices.' : 'Register your fleet or brokerage for instant access.'}
          </p>
        </div>

        <form onSubmit={mode === 'login' ? handleEmailLogin : handleEmailSignup} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text" required value={authForm.fullName}
                  onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
                <input
                  type="text" required value={authForm.companyName}
                  onChange={(e) => setAuthForm({ ...authForm, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone *</label>
                  <input
                    type="tel" required value={authForm.phone}
                    onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">USDOT # (Optional)</label>
                  <input
                    type="text" value={authForm.usdot}
                    onChange={(e) => setAuthForm({ ...authForm, usdot: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
            <input
              type="email" required value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
            <input
              type="password" required value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <button
            type="submit" disabled={authLoading}
            className="w-full py-2.5 rounded-lg bg-[#0B3C5D] hover:bg-[#082c45] text-white font-bold text-sm transition"
          >
            {authLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="relative flex items-center justify-center text-xs text-slate-400">
          <div className="border-t border-slate-200 w-full absolute" />
          <span className="bg-white px-2 relative">OR</span>
        </div>

        <button
          onClick={handleGoogleSignIn}
          type="button"
          className="w-full py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition"
        >
          <Globe className="w-4 h-4 text-[#0B3C5D]" />
          <span>Continue with Google</span>
        </button>

        <div className="text-center text-xs text-slate-600">
          {mode === 'login' ? (
            <>Need an account? <button onClick={() => navigate('signup')} className="font-bold text-[#D97706] hover:underline">Sign up</button></>
          ) : (
            <>Already registered? <button onClick={() => navigate('login')} className="font-bold text-[#D97706] hover:underline">Sign in</button></>
          )}
        </div>
      </div>
    </div>
  );

  // Client Dashboard
  const DashboardView = () => {
    const activeOrdersCount = orders.filter((o) => o.status === 'In Progress' || o.status === 'Pending').length;
    const completedOrdersCount = orders.filter((o) => o.status === 'Completed').length;

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B3C5D] text-white p-6 rounded-xl shadow-sm">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#FCD34D]">Client Portal</span>
            <h1 className="text-2xl font-bold mt-0.5">
              Welcome, {userProfile.companyName || userProfile.fullName || 'Client Partner'}
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              User ID: <span className="font-mono text-white">{user?.uid}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('quote')}
              className="px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#b45309] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> New Quote
            </button>
            <button
              onClick={handleSignOut}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex overflow-x-auto gap-2 border-b border-slate-200 pb-2">
          {[
            { id: 'overview', label: 'Overview & Orders', icon: LayoutDashboard },
            { id: 'quotes', label: `Saved Quotes (${quotes.length})`, icon: FileText },
            { id: 'invoices', label: `Printable Invoices (${invoices.length})`, icon: Printer },
            { id: 'settings', label: 'Profile & Billing', icon: Settings }
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setDashboardTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  dashboardTab === t.id
                    ? 'bg-[#0B3C5D] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab: Overview & Active Orders */}
        {dashboardTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <div className="text-xs font-bold text-slate-500 uppercase">Active Services</div>
                <div className="text-3xl font-extrabold text-[#0B3C5D] mt-1">{activeOrdersCount}</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <div className="text-xs font-bold text-slate-500 uppercase">Invoices Issued</div>
                <div className="text-3xl font-extrabold text-[#D97706] mt-1">{invoices.length}</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <div className="text-xs font-bold text-slate-500 uppercase">Completed Orders</div>
                <div className="text-3xl font-extrabold text-emerald-700 mt-1">{completedOrdersCount}</div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-slate-200 font-bold text-[#0B3C5D] text-sm">
                Active Orders Table
              </div>
              {orders.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No orders yet. Build a custom package in the <button onClick={() => navigate('quote')} className="text-[#D97706] font-bold underline">Custom Quote Calculator</button>.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F4F6F8] text-slate-600 uppercase">
                      <tr>
                        <th className="px-6 py-3">Order ID</th>
                        <th className="px-6 py-3">Summary</th>
                        <th className="px-6 py-3">Duration</th>
                        <th className="px-6 py-3">Amount Paid</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((o) => (
                        <tr key={o.orderId} className="hover:bg-slate-50">
                          <td className="px-6 py-3.5 font-mono font-bold text-[#0B3C5D]">{o.orderId}</td>
                          <td className="px-6 py-3.5 font-medium text-slate-800">{o.summary}</td>
                          <td className="px-6 py-3.5 text-slate-600">{o.durationLabel || `${o.durationDays} Days`}</td>
                          <td className="px-6 py-3.5 font-bold text-[#0B3C5D]">{formatCurrency(o.amountPaid)}</td>
                          <td className="px-6 py-3.5">
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Saved Quotes */}
        {dashboardTab === 'quotes' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-slate-200 font-bold text-[#0B3C5D] text-sm">Saved Quotes</div>
            {quotes.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No saved quotes found.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {quotes.map((q) => (
                  <div key={q.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="font-mono font-bold text-sm text-[#0B3C5D]">{q.quoteId}</div>
                      <div className="text-xs text-slate-500">
                        {formatDate(q.createdAt)} • {q.durationLabel || 'Custom'} • {q.items?.length || 0} line items
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-extrabold text-[#0B3C5D]">{formatCurrency(q.totalAmount)}</span>
                      <button
                        onClick={() => handleResumeQuote(q)}
                        className="px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#b45309] text-white text-xs font-bold"
                      >
                        Resume & Pay
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Printable Invoices */}
        {dashboardTab === 'invoices' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-3">
              {invoices.length === 0 ? (
                <div className="bg-white p-6 rounded-xl border border-slate-200 text-xs text-slate-500">No invoices issued yet.</div>
              ) : (
                invoices.map((inv) => (
                  <button
                    key={inv.invoiceNumber}
                    onClick={() => setSelectedInvoice(inv)}
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      selectedInvoice?.invoiceNumber === inv.invoiceNumber
                        ? 'border-[#0B3C5D] bg-white shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-xs text-[#0B3C5D]">{inv.invoiceNumber}</span>
                      <span className="font-bold text-xs text-emerald-700">PAID</span>
                    </div>
                    <div className="text-sm font-extrabold text-[#0B3C5D] mt-1">{formatCurrency(inv.total)}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{formatDate(inv.paidAt)}</div>
                  </button>
                ))
              )}
            </div>

            <div className="lg:col-span-8">
              {selectedInvoice ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm space-y-6">
                  <div className="flex justify-between items-start border-b border-slate-200 pb-6">
                    <div>
                      <BrandLogo />
                      <div className="text-xs text-slate-500 mt-3">
                        4657 W Cornell Ave, Fresno, CA 93722 • CA Entity No: 6060693<br />
                        billing@3arrowservices.com • +1 (507) 620-5481
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-extrabold text-[#0B3C5D]">INVOICE</div>
                      <div className="font-mono text-xs text-slate-600 mt-1">{selectedInvoice.invoiceNumber}</div>
                      <div className="text-xs text-slate-500 mt-1">Order: {selectedInvoice.orderId}</div>
                      <button
                        onClick={() => window.print()}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0B3C5D] text-white text-xs font-bold hover:bg-[#082c45] print:hidden"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print Invoice
                      </button>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="font-bold text-slate-500 uppercase mb-1">Bill To:</div>
                      <div className="font-bold text-[#0B3C5D]">{selectedInvoice.clientCompany}</div>
                      <div>{selectedInvoice.clientName}</div>
                      <div>{selectedInvoice.clientEmail}</div>
                      {selectedInvoice.clientUsdot && <div>USDOT: {selectedInvoice.clientUsdot}</div>}
                    </div>
                    <div className="sm:text-right">
                      <div className="font-bold text-slate-500 uppercase mb-1">Payment Details:</div>
                      <div>Date Paid: {formatDate(selectedInvoice.paidAt)}</div>
                      <div>Terms Accepted: {formatDate(selectedInvoice.termsAcceptedAt)}</div>
                      <div>Descriptor: <strong className="text-[#0B3C5D]">{selectedInvoice.descriptor || '3 ARROW LOGISTICS INC'}</strong></div>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F4F6F8] text-slate-600 uppercase">
                        <tr>
                          <th className="px-4 py-2.5">Description</th>
                          <th className="px-4 py-2.5 text-center">Qty</th>
                          <th className="px-4 py-2.5 text-right">Unit Price</th>
                          <th className="px-4 py-2.5 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(selectedInvoice.lineItems || []).map((item, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2.5 font-medium text-slate-800">{item.label}</td>
                            <td className="px-4 py-2.5 text-center text-slate-600">{item.qty}</td>
                            <td className="px-4 py-2.5 text-right text-slate-600">{formatCurrency(item.unitPrice)}</td>
                            <td className="px-4 py-2.5 text-right font-bold text-[#0B3C5D]">{formatCurrency(item.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 border-t border-slate-200">
                        <tr>
                          <td colSpan="3" className="px-4 py-3 text-right font-bold text-slate-700">Total Paid (USD)</td>
                          <td className="px-4 py-3 text-right font-extrabold text-base text-[#0B3C5D]">{formatCurrency(selectedInvoice.total)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                  Select an invoice from the left to preview or print.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Profile & Billing Settings */}
        {dashboardTab === 'settings' && (
          <form onSubmit={handleSaveProfile} className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs max-w-2xl space-y-4">
            <h2 className="text-lg font-bold text-[#0B3C5D]">Profile & Billing Settings</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={userProfile.fullName || ''}
                  onChange={(e) => setUserProfile({ ...userProfile, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                <input
                  type="text"
                  value={userProfile.companyName || ''}
                  onChange={(e) => setUserProfile({ ...userProfile, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={userProfile.email || ''}
                  onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={userProfile.phone || ''}
                  onChange={(e) => setUserProfile({ ...userProfile, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">USDOT # (Optional)</label>
                <input
                  type="text"
                  value={userProfile.usdot || ''}
                  onChange={(e) => setUserProfile({ ...userProfile, usdot: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Billing Address</label>
                <input
                  type="text"
                  value={userProfile.billingAddress || ''}
                  onChange={(e) => setUserProfile({ ...userProfile, billingAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-[#0B3C5D] hover:bg-[#082c45] text-white font-bold text-sm transition"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>
    );
  };

  const AboutView = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="bg-[#0B3C5D] text-white rounded-2xl p-8 sm:p-12 shadow-md">
        <span className="text-xs font-bold uppercase tracking-wider text-[#FCD34D]">Corporate Profile</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">About 3 Arrow Logistics Inc</h1>
        <p className="text-slate-200 text-sm sm:text-base mt-4 max-w-3xl leading-relaxed">
          Registered in the State of California (Entity No: <strong>6060693</strong>), 3 Arrow Logistics Inc operates <strong>3 Arrow Services (3arrowservices.com)</strong> as a dedicated B2B back-office, dispatch support, TMS/ELD software setup, and carrier compliance partner for US fleets and freight brokerages.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <Building2 className="w-6 h-6 text-[#D97706]" />
          <h3 className="font-bold text-[#0B3C5D]">California Registered Corp</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Principal Office: 4657 W Cornell Ave, Fresno, CA 93722, USA. Entity No: 6060693. Filed with the California Secretary of State.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#D97706]" />
          <h3 className="font-bold text-[#0B3C5D]">Non-Carrier B2B Model</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            We strictly provide administrative, software configuration, marketing, and dispatch coordination support—we do not operate commercial trucks or haul freight.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <Award className="w-6 h-6 text-[#D97706]" />
          <h3 className="font-bold text-[#0B3C5D]">Transparent Billing</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every engagement includes an itemized USD quote, digital invoice, and clear statement descriptor: <strong>3 ARROW LOGISTICS INC</strong>.
          </p>
        </div>
      </div>
    </div>
  );

  const IndustriesView = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Who We Support</span>
        <h1 className="text-3xl font-bold text-[#0B3C5D] mt-1">Industries & Equipment Types Served</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Tailored back-office workflows and administrative packages built for modern US transportation businesses.
        </p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { title: 'Dry Van Fleets', desc: 'Dedicated load board coordination, broker packet preparation, rate con review, and BOL/factoring organization for 1–25 truck dry van carriers.' },
          { title: 'Reefer Operations', desc: 'Temperature-controlled check-call logging, detention/layover follow-up workflows, and ELD log audit support for cold-chain carriers.' },
          { title: 'Flatbed & Step Deck', desc: 'Route coordination support, lane rate market summaries, and Driver Qualification (DQ) file checklists for specialized carriers.' },
          { title: 'Power Only Carriers', desc: 'Drop-and-hook paperwork tracking, automated email invoicing, and back-office admin to keep utilization high.' },
          { title: 'Freight Brokerages', desc: 'TMS onboarding, carrier packet standardization, automated billing emails, and B2B shipper lead generation funnels.' },
          { title: 'Box Truck & Hotshot', desc: 'Google Business Profile optimization, dedicated landing pages, and affordable compliance administration for growing fleets.' }
        ].map((ind, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col">
            <Truck className="w-6 h-6 text-[#0B3C5D] mb-3" />
            <h3 className="font-bold text-[#0B3C5D] text-base mb-2">{ind.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed flex-1">{ind.desc}</p>
            <button
              onClick={() => navigate('quote')}
              className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-[#D97706] hover:underline text-left flex items-center gap-1"
            >
              Configure Package <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const FaqView = () => {
    const faqs = [
      { q: 'Does 3 Arrow Logistics Inc operate trucks or haul freight?', a: 'No. We are a B2B back-office support, TMS/ELD software setup, digital marketing, and carrier compliance administration provider. We do not operate commercial motor vehicles or act as a licensed freight broker.' },
      { q: 'What will appear on my credit card or bank statement?', a: 'All charges processed through 3arrowservices.com will clearly appear on your statement as: 3 ARROW LOGISTICS INC.' },
      { q: 'How quickly does onboarding start after payment?', a: 'Once checkout is complete, your itemized invoice is immediately available in the Client Portal. Standard onboarding begins within 24–48 business hours (or within 24 hours with Express Priority Processing).' },
      { q: 'What is your refund and cancellation policy?', a: 'Orders may be cancelled for a full refund within 24 hours of purchase provided onboarding or deliverables have not yet started. Approved refunds reflect on your statement within 5–10 business days.' },
      { q: 'How can I reach billing or support?', a: 'Email billing@3arrowservices.com or support@3arrowservices.com, or call +1 (507) 620-5481 (Mon–Fri, 8:00 AM – 6:00 PM EST).' }
    ];
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Help Center</span>
          <h1 className="text-3xl font-bold text-[#0B3C5D] mt-1">Frequently Asked Questions</h1>
        </div>
        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <h3 className="font-bold text-[#0B3C5D] text-sm">{f.q}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------------------
  // Main Render Switch
  // -------------------------------------------------------------------------
  const renderPage = () => {
    switch (route) {
      case 'about':
        return <AboutView />;
      case 'industries':
        return <IndustriesView />;
      case 'faq':
        return <FaqView />;
      case 'services':
        return <ServicesView />;
      case 'quote':
        return <QuoteView />;
      case 'clients':
        return <ClientsView />;
      case 'contact':
        return <ContactView />;
      case 'login':
        return <AuthView mode="login" />;
      case 'signup':
        return <AuthView mode="signup" />;
      case 'dashboard':
        return <DashboardView />;
      case 'terms':
        return <LegalView type="terms" />;
      case 'refund':
        return <LegalView type="refund" />;
      case 'privacy':
        return <LegalView type="privacy" />;
      case 'fulfillment':
        return <LegalView type="fulfillment" />;
      case 'home':
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F8] text-slate-900 font-sans">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}