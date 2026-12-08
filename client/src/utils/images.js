export const SOCIETY_IMAGES = {
  heroComplex:
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1800&q=80',
  loginArchitecture:
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80',
  communityLife:
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
  votingAssembly:
    'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?auto=format&fit=crop&w=900&q=80',
  financeLedger:
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
  noticeBoardHero:
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
  adminCommand:
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  categories: {
    Plumbing:
      'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80',
    Electrical:
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
    Security:
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
    Cleaning:
      'https://images.unsplash.com/photo-1581578731548-c6464f3c3d2c?auto=format&fit=crop&w=800&q=80',
    Maintenance:
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
  },
  notices: {
    Emergency:
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    'General Meetings':
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
    Events:
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
    Maintenance:
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
  }
};

const PALETTE_BY_TYPE = {
  hero: { bg1: '#0F172A', bg2: '#1E293B', accent: '#10B981', label: 'Smart Society Residency' },
  Plumbing: { bg1: '#0F172A', bg2: '#0369A1', accent: '#38BDF8', label: 'Plumbing & Waterworks' },
  Electrical: { bg1: '#1E293B', bg2: '#B45309', accent: '#FBBF24', label: 'Electrical & Metering' },
  Security: { bg1: '#0F172A', bg2: '#065F46', accent: '#10B981', label: '24x7 Gate Security' },
  Cleaning: { bg1: '#1E293B', bg2: '#047857', accent: '#34D399', label: 'Cleaning & Sanitation' },
  Maintenance: { bg1: '#1E293B', bg2: '#334155', accent: '#D97706', label: 'Facility Maintenance' },
  Emergency: { bg1: '#450A0A', bg2: '#991B1B', accent: '#F59E0B', label: 'Emergency Alert' },
  'General Meetings': { bg1: '#0F172A', bg2: '#1E3A8A', accent: '#10B981', label: 'General Body Meeting' },
  Events: { bg1: '#1E293B', bg2: '#92400E', accent: '#FBBF24', label: 'Community Event' },
  voting: { bg1: '#0F172A', bg2: '#065F46', accent: '#10B981', label: 'Community Voting' },
  finance: { bg1: '#0F172A', bg2: '#047857', accent: '#10B981', label: 'Maintenance & Ledger' },
  avatar: { bg1: '#1E293B', bg2: '#334155', accent: '#10B981', label: 'SSR Member' }
};

export function createFallbackSvgDataUri(type = 'hero', customLabel = '') {
  const theme = PALETTE_BY_TYPE[type] || PALETTE_BY_TYPE.hero;
  const text = (customLabel || theme.label).replace(/[<>&'"]/g, '');

  if (type === 'avatar') {
    const initials = text
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'SR';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E293B"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs>
      <rect width="200" height="200" fill="url(#g)"/>
      <text x="100" y="114" text-anchor="middle" fill="#FFFFFF" font-family="Inter, Arial, sans-serif" font-size="64" font-weight="700">${initials}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${theme.bg1}"/>
        <stop offset="100%" stop-color="${theme.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#bg)"/>
    <circle cx="680" cy="110" r="140" fill="${theme.accent}" opacity="0.14"/>
    <circle cx="130" cy="410" r="170" fill="${theme.accent}" opacity="0.10"/>
    <g fill="#FFFFFF" opacity="0.16">
      <rect x="85" y="160" width="90" height="240" rx="6"/>
      <rect x="195" y="110" width="110" height="290" rx="6"/>
      <rect x="325" y="140" width="95" height="260" rx="6"/>
      <rect x="520" y="180" width="120" height="220" rx="6"/>
    </g>
    <rect x="70" y="340" width="660" height="90" rx="14" fill="#0F172A" opacity="0.72"/>
    <text x="100" y="385" fill="#FFFFFF" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="700">${text}</text>
    <text x="100" y="414" fill="${theme.accent}" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600">Smart Society Residency</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
