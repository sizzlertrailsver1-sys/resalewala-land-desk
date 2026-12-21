export type PortalId =
  | 'buyers'
  | 'farmhouse'
  | 'owners'
  | 'brokers'
  | 'developers'
  | 'desk';

export const PORTAL_META: Record<
  PortalId,
  {
    id: PortalId;
    name: string;
    audience: string;
    subdomain: string;
    hash: string;
    tagline: string;
  }
> = {
  buyers: {
    id: 'buyers',
    name: 'Resalewala',
    audience: 'Buyers',
    subdomain: 'resalewala.com',
    hash: '#/buyers',
    tagline: 'Verified Land & Farmhouses across Maharashtra & Konkan',
  },
  farmhouse: {
    id: 'farmhouse',
    name: 'Resalewala Build',
    audience: 'Farmhouse & Co-Own',
    subdomain: 'build.resalewala.com',
    hash: '#/farmhouse',
    tagline: 'Turn verified land into a turnkey Konkan farmhouse',
  },
  owners: {
    id: 'owners',
    name: 'Resalewala Owners',
    audience: 'Landowners',
    subdomain: 'owners.resalewala.com',
    hash: '#/owners',
    tagline: 'Live buyer demand & fair valuation for your land',
  },
  brokers: {
    id: 'brokers',
    name: 'Resalewala Partners',
    audience: 'Brokers',
    subdomain: 'partners.resalewala.com',
    hash: '#/brokers',
    tagline: 'Mandate protection & watermarked teasers for channel partners',
  },
  developers: {
    id: 'developers',
    name: 'Resalewala Projects',
    audience: 'Developers',
    subdomain: 'projects.resalewala.com',
    hash: '#/developers',
    tagline: 'Showcase RERA-compliant plotted & farmhouse estates',
  },
  desk: {
    id: 'desk',
    name: 'Land Desk',
    audience: 'Internal Team',
    subdomain: 'desk.resalewala.com',
    hash: '#/desk',
    tagline: 'Verification, CRM & transaction operations workspace',
  },
};

export const PORTAL_ORDER: PortalId[] = [
  'buyers',
  'farmhouse',
  'owners',
  'brokers',
  'developers',
  'desk',
];

export function readPortalFromHash(): PortalId {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (raw === 'farmhouse' || raw === 'build') return 'farmhouse';
  if (raw === 'owners' || raw === 'sellers') return 'owners';
  if (raw === 'brokers' || raw === 'partners') return 'brokers';
  if (raw === 'developers' || raw === 'projects') return 'developers';
  if (raw === 'desk' || raw === 'ops') return 'desk';
  return 'buyers';
}
