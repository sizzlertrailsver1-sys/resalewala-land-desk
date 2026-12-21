export type Language = 'en' | 'hi' | 'mr';

export type ScreenId =
  | 'landing'
  | 'map'
  | 'verification'
  | 'report'
  | 'farmhouse'
  | 'projects'
  | 'seller'
  | 'desk';

export type DeviceMode = 'laptop' | 'phone';

export type AreaUnit = 'acre' | 'guntha' | 'hectare' | 'sqft';

export type LitigationBadge = 'green' | 'amber' | 'red';

export type LandType =
  | 'All'
  | 'Konkan coast'
  | 'Agricultural'
  | 'NA plot'
  | 'Commercial'
  | 'Bulk ₹10 Cr+';

export interface ParcelLineageEvent {
  year: string;
  ferfarNo: string;
  event: string;
  summary: string;
  verified: boolean;
}

export interface VerificationCheck {
  code: string;
  label: string;
  status: 'pass' | 'review' | 'flag';
  checkedAt: string;
  source: string;
  note: string;
}

export interface Parcel {
  id: string;
  codeName: string;
  title: string;
  district: string;
  taluka: string;
  village: string;
  gatNoMasked: string;
  gatNoFull: string;
  ulpinMasked: string;
  ulpinFull: string;
  ownerSummaryMasked: string;
  ownerSummaryFull: string;
  landType: Exclude<LandType, 'All'>;
  isBulk: boolean;
  areaSqm: number;
  computedAreaSqm: number;
  areaMatchPct: number;
  askingPriceCr: number;
  pricePerSqft: number;
  bandLowSqft: number;
  bandHighSqft: number;
  readyReckonerSqft: number;
  litigationBadge: LitigationBadge;
  activeDisputes: number;
  courtsCovered: string[];
  checkedDate: string;
  tenureStatus: string;
  roadWidthM: number;
  highwayKm: number;
  waterSource: string;
  powerLineM: number;
  naStatus: string;
  crzZone: string;
  hasDroneTour: boolean;
  driveTimeMumbaiMin: number;
  driveTimePuneMin: number;
  matchScore: number;
  matchReasons: string[];
  mapPos: { x: number; y: number };
  verifiedChecks: VerificationCheck[];
  lineage: ParcelLineageEvent[];
  tagline: string;
  imageTone: string;
}

export interface CuratedProject {
  id: string;
  name: string;
  corridor: string;
  district: string;
  taluka: string;
  plotsTotal: number;
  plotsLeft: number;
  priceFromLakh: number;
  plotSizeRange: string;
  status: 'Now Selling' | 'Few Plots Left' | 'Pre-Launch';
  reraNo: string;
  naOrderNo: string;
  layoutApprovalNo: string;
  titleStatus: 'Clear · Verified' | 'Under Review';
  checkedOn: string;
  hasCabVisit: boolean;
  highlights: string[];
  accentColor: string;
}

export interface RatePoint {
  year: string;
  igrMedian: number;
  readyReckoner: number;
}

export interface ComparableSale {
  id: string;
  docNo: string;
  village: string;
  regDate: string;
  areaGuntha: number;
  ratePerSqft: number;
  distanceKm: number;
  roadAccess: string;
}

export interface FarmhousePackage {
  id: string;
  name: string;
  style: string;
  builtUpSqft: number;
  costLowLakh: number;
  costHighLakh: number;
  buildMonths: number;
  specs: string[];
}

export type ReviewVerdict = 'keep' | 'edit' | 'cut' | null;

export interface ScorecardEntry {
  verdict: ReviewVerdict;
  note: string;
}
