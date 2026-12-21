import { Language, ScreenId } from '../types';

export const SCREEN_META: Record<
  ScreenId,
  { num: string; short: string; label: string; engine: string; proves: string }
> = {
  landing: {
    num: '01',
    short: 'Search Landing',
    label: 'Search Landing',
    engine: 'M11 · SEO & AI Search',
    proves: 'Search ad and SEO result lead straight to the Alibaug map.',
  },
  map: {
    num: '02',
    short: 'Match & Map',
    label: 'Match Filter & Map',
    engine: 'Engine B · Intent',
    proves: '5-point filter returns 3 verified parcels and 5 live projects.',
  },
  verification: {
    num: '03',
    short: 'Verification Card',
    label: 'Parcel Verification Card',
    engine: 'Engine A · Trust Layer',
    proves: 'RW-ALI-204: area match 99.2%, lineage 2004–2021, 0 active disputes, valuation band, NDA gate.',
  },
  report: {
    num: '04',
    short: 'AI Research Brief',
    label: 'AI Research Report',
    engine: 'Engine B · Brief & CRM',
    proves: 'Alibaug brief, 10-year rate trend, CRM callback toast.',
  },
  farmhouse: {
    num: '05',
    short: 'Farmhouse & Loan',
    label: 'Farmhouse & Loan Builder',
    engine: 'M17 & M18 · Fulfilment',
    proves: 'Solo vs 3-way co-own, loan estimate, Registration to Keys steps.',
  },
  projects: {
    num: '06',
    short: 'Projects Hub',
    label: 'Projects Hub',
    engine: 'M19 · CF-08 Developer',
    proves: '5 curated projects and the developer intake form.',
  },
  seller: {
    num: '07',
    short: 'Seller Demand',
    label: 'Seller Demand Engine',
    engine: 'Engine C · LandWorth',
    proves: 'Chondhi Gat 142: 2,140 active buyers, ₹200 asked vs ₹250–350 band, broker mode.',
  },
  desk: {
    num: 'OS',
    short: 'Land Desk',
    label: 'Internal Land Desk',
    engine: 'M1–M14 · Team View',
    proves: 'Live SLA timer, BhuMe ₹999 title checks, Engine A court queue, Zoho CRM sync.',
  },
};

export const UI_COPY: Record<
  Language,
  {
    brandTag: string;
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    searchCta: string;
    onlyLandPromise: string;
    verifiedBadge: string;
    ndaLocked: string;
    ndaUnlocked: string;
    checkMyRate: string;
    listProject: string;
    indicativeOnly: string;
    callbackToast: string;
    saveSearch: string;
    maskedCall: string;
  }
> = {
  en: {
    brandTag: 'Only land & farmhouses. No flats.',
    heroEyebrow: 'Maharashtra & Konkan Coast · Palghar to Goa Border',
    heroTitle: 'Verified land intelligence, before you visit.',
    heroSubtitle:
      'Satellite area matching, 7/12 lineage timelines, multi-court litigation checks, and real buyer-demand bands — built on one Land OS.',
    searchPlaceholder: 'Try “2 acres near Alibaug under ₹2 Cr” or “NA plot Dapoli”',
    searchCta: 'Explore Map',
    onlyLandPromise: 'Zero brokers spamming your number · Masked calling & Aadhaar e-sign NDA',
    verifiedBadge: 'Resalewala Verified',
    ndaLocked: 'Locked until Aadhaar e-Sign NDA',
    ndaUnlocked: 'NDA Signed · Data Room Unlocked',
    checkMyRate: 'Check My Land Rate',
    listProject: 'List Your Project',
    indicativeOnly: 'Indicative only — not a legal guarantee or promised return.',
    callbackToast: 'Zoho CRM Callback Task Created — Tele-caller alerted (< 60s SLA)',
    saveSearch: 'Save Search Alert',
    maskedCall: 'Masked Call',
  },
  hi: {
    brandTag: 'सिर्फ जमीन और फार्महाउस। कोई फ्लैट नहीं।',
    heroEyebrow: 'महाराष्ट्र और कोंकण तट · पालघर से गोवा सीमा',
    heroTitle: 'विजिट से पहले सत्यापित जमीन की पूरी जानकारी।',
    heroSubtitle:
      'सैटेलाइट एरिया मैच, 7/12 फेरफार इतिहास, मल्टी-कोर्ट केस जांच और असली खरीदार मांग बैंड — एक ही लैंड ओएस पर।',
    searchPlaceholder: 'लिखें “अलीबाग के पास 2 एकड़ ₹2 Cr के अंदर” या “दापोली NA प्लॉट”',
    searchCta: 'मैप देखें',
    onlyLandPromise: 'आपका नंबर सुरक्षित · मास्क्ड कॉलिंग और आधार ई-साइन NDA',
    verifiedBadge: 'रीसेलवाला सत्यापित',
    ndaLocked: 'आधार ई-साइन NDA के बाद खुलेगा',
    ndaUnlocked: 'NDA पूर्ण · डेटा रूम अनलॉक',
    checkMyRate: 'अपनी जमीन का रेट जानें',
    listProject: 'अपना प्रोजेक्ट लिस्ट करें',
    indicativeOnly: 'केवल संकेतात्मक — कानूनी गारंटी या रिटर्न का वादा नहीं।',
    callbackToast: 'Zoho CRM कॉलबैक टास्क बन गया — टेली-कॉलर को अलर्ट भेजा गया',
    saveSearch: 'सर्च अलर्ट सेव करें',
    maskedCall: 'मास्क्ड कॉल',
  },
  mr: {
    brandTag: 'फक्त जमीन आणि फार्महाऊस. फ्लॅट्स नाहीत.',
    heroEyebrow: 'महाराष्ट्र आणि कोकण किनारपट्टी · पालघर ते गोवा सीमा',
    heroTitle: 'भेटीपूर्वीच खात्रीशीर जमिनीची पूर्ण पडताळणी.',
    heroSubtitle:
      'सॅटेलाइट क्षेत्रफळ जुळणी, ७/१२ फेरफार साखळी, मल्टी-कोर्ट दावा तपासणी आणि प्रत्यक्ष खरेदीदार मागणी दर — एकाच लँड ओएसवर.',
    searchPlaceholder: 'शोध घ्या “अलिबाग जवळ २ एकर ₹२ Cr आत” किंवा “दापोली NA प्लॉट”',
    searchCta: 'नकाशा पहा',
    onlyLandPromise: 'तुमचा क्रमांक गोपनीय · मास्क कॉलिंग आणि आधार ई-साइन NDA',
    verifiedBadge: 'रीसेलवाला पडताळलेले',
    ndaLocked: 'आधार ई-साइन NDA नंतर उपलब्ध',
    ndaUnlocked: 'NDA पूर्ण · डेटा रूम सुरू',
    checkMyRate: 'माझ्या जमिनीचा दर तपासा',
    listProject: 'तुमचा प्रकल्प नोंदवा',
    indicativeOnly: 'केवळ सूचक माहिती — कायदेशीर हमी किंवा परताव्याचे आश्वासन नाही.',
    callbackToast: 'Zoho CRM कॉलबॅक टास्क तयार — टेली-कॉलरला सूचना पाठवली',
    saveSearch: 'सर्च अलर्ट जतन करा',
    maskedCall: 'मास्क कॉल',
  },
};
