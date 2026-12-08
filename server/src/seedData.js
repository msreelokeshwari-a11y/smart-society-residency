import crypto from 'node:crypto';

export function hashPassword(password) {
  const salt = 'ssr_governance_2026_salt';
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

export const STAFF_MEMBERS = [
  {
    id: 'staff-1',
    name: 'Ramesh Kumar',
    role: 'Electrical Team',
    specialty: 'Electrical',
    phone: '+91 98201 44110',
    badge: 'SSR-EL-04',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'staff-2',
    name: 'Suresh Nair',
    role: 'Plumbing Specialist',
    specialty: 'Plumbing',
    phone: '+91 98201 44118',
    badge: 'SSR-PL-02',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'staff-3',
    name: 'Vikram Singh',
    role: 'Security In-charge',
    specialty: 'Security',
    phone: '+91 98201 44125',
    badge: 'SSR-SC-01',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'staff-4',
    name: 'Anita Devi',
    role: 'Cleaning & Sanitation',
    specialty: 'Cleaning',
    phone: '+91 98201 44132',
    badge: 'SSR-CL-07',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'staff-5',
    name: 'Rajesh Verma',
    role: 'Maintenance Lead',
    specialty: 'Maintenance',
    phone: '+91 98201 44140',
    badge: 'SSR-MN-03',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'
  }
];

export const COMMITTEE_MEMBERS = [
  {
    name: 'Dr. Arvind Deshmukh',
    designation: 'Society President',
    flat: 'A-401',
    email: 'president@smartsociety.com',
    phone: '+91 98112 30001',
    bio: 'Leading transparent digital governance and sustainable infrastructure upgrades at Smart Society Residency.',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Meera Krishnan',
    designation: 'Committee Secretary',
    flat: 'B-304',
    email: 'secretary@smartsociety.com',
    phone: '+91 98112 30002',
    bio: 'Managing official resolutions, community communications, and resident welfare coordination.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Rohan Kulkarni',
    designation: 'Honorary Treasurer',
    flat: 'C-202',
    email: 'treasurer@smartsociety.com',
    phone: '+91 98112 30003',
    bio: 'Ensuring 100% auditable maintenance ledgers, vendor transparency, and reserve fund health.',
    avatar: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=300&q=80'
  }
];

export function createInitialSeed() {
  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString();
  const daysAhead = (d) => new Date(now.getTime() + d * 86400000).toISOString();

  return {
    societyMeta: {
      name: 'Smart Society Residency',
      slogan: 'Smart Society Governance, Simplified for Every Resident.',
      coreValue: 'Transparent, Accountable, and Connected Community Living.',
      totalFlats: 244,
      resolvedPercentage: 98,
      registrationNo: 'MH/HSG/SSR/2019/4821',
      address: 'Plot 14, Sector 21, Knowledge Park Boulevard, Pune - 411045'
    },
    users: [
      {
        id: 'user-admin-1',
        name: 'Dr. Arvind Deshmukh',
        email: 'admin@smartsociety.com',
        passwordHash: hashPassword('admin123'),
        role: 'admin',
        designation: 'Society President',
        flatNumber: 'A-401',
        block: 'A',
        phone: '+91 98112 30001',
        status: 'approved',
        ownershipType: 'Owner',
        joinedAt: '2023-01-10T09:00:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'user-res-102',
        name: 'Aarav Sharma',
        email: 'flat102@smartsociety.com',
        passwordHash: hashPassword('resident123'),
        role: 'resident',
        designation: 'Resident',
        flatNumber: 'B-102',
        block: 'B',
        phone: '+91 98220 51020',
        status: 'approved',
        ownershipType: 'Owner',
        joinedAt: '2023-03-15T10:30:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'user-res-101',
        name: 'Priya Menon',
        email: 'priya.a101@smartsociety.com',
        passwordHash: hashPassword('resident123'),
        role: 'resident',
        designation: 'Resident',
        flatNumber: 'A-101',
        block: 'A',
        phone: '+91 98220 51011',
        status: 'approved',
        ownershipType: 'Owner',
        joinedAt: '2022-11-04T09:00:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'user-res-204',
        name: 'Siddharth Joshi',
        email: 'siddharth.b204@smartsociety.com',
        passwordHash: hashPassword('resident123'),
        role: 'resident',
        designation: 'Resident',
        flatNumber: 'B-204',
        block: 'B',
        phone: '+91 98220 52044',
        status: 'approved',
        ownershipType: 'Tenant',
        joinedAt: '2024-02-20T11:00:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'user-res-301',
        name: 'Kavita Iyer',
        email: 'kavita.c301@smartsociety.com',
        passwordHash: hashPassword('resident123'),
        role: 'resident',
        designation: 'Resident',
        flatNumber: 'C-301',
        block: 'C',
        phone: '+91 98220 53015',
        status: 'approved',
        ownershipType: 'Owner',
        joinedAt: '2023-07-12T14:00:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'user-res-402',
        name: 'Nikhil Malhotra',
        email: 'nikhil.c402@smartsociety.com',
        passwordHash: hashPassword('resident123'),
        role: 'resident',
        designation: 'Resident',
        flatNumber: 'C-402',
        block: 'C',
        phone: '+91 98220 54022',
        status: 'approved',
        ownershipType: 'Owner',
        joinedAt: '2024-06-01T08:45:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'user-res-302',
        name: 'Ananya Deshpande',
        email: 'ananya.d302@smartsociety.com',
        passwordHash: hashPassword('resident123'),
        role: 'resident',
        designation: 'Resident',
        flatNumber: 'D-302',
        block: 'D',
        phone: '+91 98220 53029',
        status: 'pending',
        ownershipType: 'Tenant',
        joinedAt: daysAgo(1),
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      }
    ],
    complaints: [
      {
        id: 'CMP-2026-104',
        title: 'Lobby LED Strip Flickering Near Block B Lift',
        category: 'Electrical',
        description: 'The main ceiling LED panel outside the Block B ground floor elevator has been flickering intermittently since last evening, making the corridor dim for senior citizens.',
        flatNumber: 'B-102',
        residentId: 'user-res-102',
        residentName: 'Aarav Sharma',
        priority: 'High',
        status: 'In Progress',
        assignedTo: 'Ramesh Kumar (Electrical Team)',
        staffId: 'staff-1',
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
        imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
        rating: null,
        feedback: '',
        timeline: [
          { step: 'Submitted', note: 'Ticket raised by Flat B-102 via Resident Portal', timestamp: daysAgo(2), actor: 'Aarav Sharma' },
          { step: 'Assigned to Staff', note: 'Assigned to Ramesh Kumar (Electrical Team)', timestamp: daysAgo(2), actor: 'Society Admin' },
          { step: 'In Progress', note: 'Driver ballast tested; replacement LED driver ordered from society store', timestamp: daysAgo(1), actor: 'Ramesh Kumar' }
        ]
      },
      {
        id: 'CMP-2026-103',
        title: 'Kitchen Sink Drain Pipe Slow Leakage',
        category: 'Plumbing',
        description: 'Mild seepage noticed beneath the utility balcony drain trap in Flat B-102 during peak morning water pressure.',
        flatNumber: 'B-102',
        residentId: 'user-res-102',
        residentName: 'Aarav Sharma',
        priority: 'Normal',
        status: 'Resolved',
        assignedTo: 'Suresh Nair (Plumbing Specialist)',
        staffId: 'staff-2',
        createdAt: daysAgo(8),
        updatedAt: daysAgo(6),
        imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80',
        rating: 5,
        feedback: 'Prompt visit within 3 hours. Joint sealed cleanly with zero mess.',
        timeline: [
          { step: 'Submitted', note: 'Reported utility drain trap seepage', timestamp: daysAgo(8), actor: 'Aarav Sharma' },
          { step: 'Assigned to Staff', note: 'Assigned to Suresh Nair (Plumbing Specialist)', timestamp: daysAgo(8), actor: 'Society Admin' },
          { step: 'In Progress', note: 'Inspecting PVC elbow washer and pressure test', timestamp: daysAgo(7), actor: 'Suresh Nair' },
          { step: 'Resolved', note: 'Replaced worn O-ring gasket and tested leak-free operation', timestamp: daysAgo(6), actor: 'Suresh Nair' }
        ]
      },
      {
        id: 'CMP-2026-105',
        title: 'Main Gate Boom Barrier Sensor Delay',
        category: 'Security',
        description: 'RFID tag reader at Entry Gate 1 takes 8–10 seconds to trigger boom barrier during evening rush hours.',
        flatNumber: 'A-101',
        residentId: 'user-res-101',
        residentName: 'Priya Menon',
        priority: 'High',
        status: 'Open',
        assignedTo: 'Unassigned',
        staffId: null,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
        imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
        rating: null,
        feedback: '',
        timeline: [
          { step: 'Submitted', note: 'Ticket raised by Flat A-101 regarding Entry Gate 1 RFID delay', timestamp: daysAgo(1), actor: 'Priya Menon' }
        ]
      },
      {
        id: 'CMP-2026-102',
        title: 'Basement B2 Wet Waste Bin Sanitization',
        category: 'Cleaning',
        description: 'Requesting deep pressure-wash and disinfectant spray around Block C waste segregation bay.',
        flatNumber: 'C-301',
        residentId: 'user-res-301',
        residentName: 'Kavita Iyer',
        priority: 'Normal',
        status: 'Resolved',
        assignedTo: 'Anita Devi (Cleaning & Sanitation)',
        staffId: 'staff-4',
        createdAt: daysAgo(10),
        updatedAt: daysAgo(9),
        imageUrl: 'https://images.unsplash.com/photo-1581578731548-c6464f3c3d2c?auto=format&fit=crop&w=800&q=80',
        rating: null,
        feedback: '',
        timeline: [
          { step: 'Submitted', note: 'Requested sanitization near Block C bin area', timestamp: daysAgo(10), actor: 'Kavita Iyer' },
          { step: 'Assigned to Staff', note: 'Assigned to Anita Devi (Cleaning & Sanitation)', timestamp: daysAgo(10), actor: 'Society Admin' },
          { step: 'In Progress', note: 'Team deployed with eco-safe disinfectant', timestamp: daysAgo(9), actor: 'Anita Devi' },
          { step: 'Resolved', note: 'Completed pressure wash & odor neutralization', timestamp: daysAgo(9), actor: 'Anita Devi' }
        ]
      },
      {
        id: 'CMP-2026-106',
        title: 'Service Lift Door Alignment Check in Block C',
        category: 'Maintenance',
        description: 'Block C service lift produces a mild rattling sound while closing on the 3rd floor.',
        flatNumber: 'C-402',
        residentId: 'user-res-402',
        residentName: 'Nikhil Malhotra',
        priority: 'Normal',
        status: 'Open',
        assignedTo: 'Unassigned',
        staffId: null,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
        imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
        rating: null,
        feedback: '',
        timeline: [
          { step: 'Submitted', note: 'Reported service lift door rattle on Floor 3', timestamp: daysAgo(1), actor: 'Nikhil Malhotra' }
        ]
      }
    ],
    polls: [
      {
        id: 'POLL-2026-01',
        title: 'Approval of Rooftop Solar Panels Installation (120 kW)',
        description: 'Proposal to install grid-tied rooftop solar panels across Blocks A–D using Sinking Fund surplus. Projected to cut common-area electricity bills by 62% with a 3.4-year payback.',
        category: 'Infrastructure',
        targetAudience: 'All Residents',
        status: 'active',
        createdAt: daysAgo(5),
        endsAt: daysAhead(6),
        createdBy: 'Dr. Arvind Deshmukh (President)',
        options: [
          { id: 'opt-yes', label: 'Yes — Approve Solar Installation', votes: 18 },
          { id: 'opt-no', label: 'No — Defer to Next AGM', votes: 7 }
        ],
        votedFlats: {
          'A-101': 'opt-yes',
          'B-204': 'opt-yes',
          'C-301': 'opt-no',
          'C-402': 'opt-yes',
          'A-401': 'opt-yes'
        }
      },
      {
        id: 'POLL-2026-02',
        title: 'Dedicated EV Charging Bays in Visitor Basement Zone',
        description: 'Should the Managing Committee install 6 metered 7.4 kW AC EV charging points near Pillar P4 with pay-per-unit RFID billing?',
        category: 'Amenities',
        targetAudience: 'All Residents',
        status: 'active',
        createdAt: daysAgo(3),
        endsAt: daysAhead(9),
        createdBy: 'Meera Krishnan (Secretary)',
        options: [
          { id: 'opt-1', label: 'Approve 6 Metered EV Bays', votes: 21 },
          { id: 'opt-2', label: 'Start with 3 Pilot Bays', votes: 9 },
          { id: 'opt-3', label: 'Reject Proposal', votes: 4 }
        ],
        votedFlats: {
          'A-101': 'opt-1',
          'B-204': 'opt-2',
          'C-301': 'opt-1'
        }
      },
      {
        id: 'POLL-2025-11',
        title: 'Upgrading Main Gate Visitor Management & Intercom App',
        description: 'Resolution to adopt digital QR pass verification at Entry & Exit gates for guests and delivery executives.',
        category: 'Security',
        targetAudience: 'All Residents',
        status: 'closed',
        resolutionOutcome: 'Passed (84% Approval)',
        createdAt: daysAgo(45),
        endsAt: daysAgo(31),
        createdBy: 'Dr. Arvind Deshmukh (President)',
        options: [
          { id: 'opt-a', label: 'Approve Digital Gate System', votes: 142 },
          { id: 'opt-b', label: 'Continue Paper Register Only', votes: 27 }
        ],
        votedFlats: {
          'B-102': 'opt-a',
          'A-101': 'opt-a',
          'C-301': 'opt-a'
        }
      },
      {
        id: 'POLL-2025-09',
        title: 'Sunday Morning No-Honking & Senior Citizen Quiet Hours',
        description: 'Designate 6:30 AM – 9:30 AM inside podium driveway as quiet walking hours for senior citizens and joggers.',
        category: 'Community Rules',
        targetAudience: 'All Residents',
        status: 'closed',
        resolutionOutcome: 'Passed (91% Approval)',
        createdAt: daysAgo(75),
        endsAt: daysAgo(60),
        createdBy: 'Meera Krishnan (Secretary)',
        options: [
          { id: 'opt-a', label: 'Support Quiet Walking Hours', votes: 164 },
          { id: 'opt-b', label: 'No Change Needed', votes: 16 }
        ],
        votedFlats: {
          'B-102': 'opt-a',
          'A-101': 'opt-a'
        }
      }
    ],
    bills: [
      {
        id: 'BILL-2026-12-B102',
        flatNumber: 'B-102',
        residentId: 'user-res-102',
        residentName: 'Aarav Sharma',
        month: 'December 2026',
        billingPeriod: '01 Dec 2026 – 31 Dec 2026',
        dueDate: '2026-12-20',
        baseAmount: 3000,
        waterAndLift: 650,
        sinkingFund: 400,
        parkingFee: 200,
        lateFee: 0,
        totalAmount: 4250,
        status: 'Pending',
        paidAt: null,
        paymentMethod: null,
        transactionId: null,
        receiptNumber: null
      },
      {
        id: 'BILL-2026-11-B102',
        flatNumber: 'B-102',
        residentId: 'user-res-102',
        residentName: 'Aarav Sharma',
        month: 'November 2026',
        billingPeriod: '01 Nov 2026 – 30 Nov 2026',
        dueDate: '2026-11-15',
        baseAmount: 3000,
        waterAndLift: 650,
        sinkingFund: 400,
        parkingFee: 200,
        lateFee: 0,
        totalAmount: 4250,
        status: 'Paid',
        paidAt: '2026-11-08T11:22:00.000Z',
        paymentMethod: 'UPI (GPay)',
        transactionId: 'SSR-TXN-8849201',
        receiptNumber: 'SSR-RCPT-2026-1108'
      },
      {
        id: 'BILL-2026-10-B102',
        flatNumber: 'B-102',
        residentId: 'user-res-102',
        residentName: 'Aarav Sharma',
        month: 'October 2026',
        billingPeriod: '01 Oct 2026 – 31 Oct 2026',
        dueDate: '2026-10-15',
        baseAmount: 3000,
        waterAndLift: 650,
        sinkingFund: 400,
        parkingFee: 200,
        lateFee: 0,
        totalAmount: 4250,
        status: 'Paid',
        paidAt: '2026-10-06T16:40:00.000Z',
        paymentMethod: 'HDFC NetBanking',
        transactionId: 'SSR-TXN-7731049',
        receiptNumber: 'SSR-RCPT-2026-1006'
      },
      {
        id: 'BILL-2026-12-A101',
        flatNumber: 'A-101',
        residentId: 'user-res-101',
        residentName: 'Priya Menon',
        month: 'December 2026',
        billingPeriod: '01 Dec 2026 – 31 Dec 2026',
        dueDate: '2026-12-20',
        baseAmount: 3200,
        waterAndLift: 650,
        sinkingFund: 400,
        parkingFee: 200,
        lateFee: 0,
        totalAmount: 4450,
        status: 'Paid',
        paidAt: '2026-12-03T10:15:00.000Z',
        paymentMethod: 'UPI (PhonePe)',
        transactionId: 'SSR-TXN-9910421',
        receiptNumber: 'SSR-RCPT-2026-1203'
      },
      {
        id: 'BILL-2026-12-B204',
        flatNumber: 'B-204',
        residentId: 'user-res-204',
        residentName: 'Siddharth Joshi',
        month: 'December 2026',
        billingPeriod: '01 Dec 2026 – 31 Dec 2026',
        dueDate: '2026-12-20',
        baseAmount: 3000,
        waterAndLift: 650,
        sinkingFund: 400,
        parkingFee: 200,
        lateFee: 0,
        totalAmount: 4250,
        status: 'Pending',
        paidAt: null,
        paymentMethod: null,
        transactionId: null,
        receiptNumber: null
      },
      {
        id: 'BILL-2026-12-C301',
        flatNumber: 'C-301',
        residentId: 'user-res-301',
        residentName: 'Kavita Iyer',
        month: 'December 2026',
        billingPeriod: '01 Dec 2026 – 31 Dec 2026',
        dueDate: '2026-12-20',
        baseAmount: 3400,
        waterAndLift: 650,
        sinkingFund: 400,
        parkingFee: 400,
        lateFee: 0,
        totalAmount: 4850,
        status: 'Paid',
        paidAt: '2026-12-04T09:05:00.000Z',
        paymentMethod: 'Visa Credit Card',
        transactionId: 'SSR-TXN-9921088',
        receiptNumber: 'SSR-RCPT-2026-1204'
      },
      {
        id: 'BILL-2026-12-C402',
        flatNumber: 'C-402',
        residentId: 'user-res-402',
        residentName: 'Nikhil Malhotra',
        month: 'December 2026',
        billingPeriod: '01 Dec 2026 – 31 Dec 2026',
        dueDate: '2026-12-20',
        baseAmount: 3400,
        waterAndLift: 650,
        sinkingFund: 400,
        parkingFee: 200,
        lateFee: 0,
        totalAmount: 4650,
        status: 'Paid',
        paidAt: '2026-12-05T14:12:00.000Z',
        paymentMethod: 'UPI (BHIM)',
        transactionId: 'SSR-TXN-9930512',
        receiptNumber: 'SSR-RCPT-2026-1205'
      }
    ],
    financeLedger: {
      monthlyTrend: [
        { month: 'Jul 2026', income: 1035000, expense: 892000 },
        { month: 'Aug 2026', income: 1042000, expense: 910000 },
        { month: 'Sep 2026', income: 1048000, expense: 885000 },
        { month: 'Oct 2026', income: 1054000, expense: 938000 },
        { month: 'Nov 2026', income: 1061000, expense: 904000 },
        { month: 'Dec 2026', income: 992000, expense: 845000 }
      ],
      expenseBreakdown: [
        { category: '24x7 Security & Gate Staff', amount: 265000, percentage: 31, vendor: 'ShieldGuard Facilities Pvt Ltd' },
        { category: 'Housekeeping & Waste Management', amount: 185000, percentage: 22, vendor: 'Swachh Urban Care' },
        { category: 'Common Area Electricity & DG Fuel', amount: 152000, percentage: 18, vendor: 'MSEDCL & Backup Fuels' },
        { category: 'Lift AMC & Electrical Maintenance', amount: 108000, percentage: 13, vendor: 'Kone Elevators India' },
        { category: 'Landscaping, Clubhouse & Pool', amount: 75000, percentage: 9, vendor: 'FloraScape Greens' },
        { category: 'Plumbing & Civil Repairs Reserve', amount: 60000, percentage: 7, vendor: 'Smart Society Works Pool' }
      ]
    },
    notices: [
      {
        id: 'NTC-2026-01',
        title: 'Overhead Water Tank Cleaning & 4-Hour Supply Shutdown',
        category: 'Emergency',
        priority: 'High',
        date: daysAgo(1),
        author: 'Meera Krishnan (Committee Secretary)',
        description: 'Annual mechanized chlorination and high-pressure cleaning of Block A & Block B overhead water tanks is scheduled for this Sunday from 10:00 AM to 2:00 PM. Residents are requested to store adequate water beforehand.',
        imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        attachmentName: 'Water_Tank_Sanitization_Circular_Dec2026.pdf',
        attachmentSize: '420 KB',
        attachmentPreviewText: 'CIRCULAR NO. SSR/MAINT/2026-44\n\nSubject: Scheduled Overhead Tank Cleaning (Blocks A & B)\n\nDear Residents of Smart Society Residency,\nAs part of our quarterly hygiene audit, certified water tank sanitization will be executed on Sunday between 10:00 AM and 2:00 PM. Supply lines will resume automatically by 2:15 PM after TDS verification.'
      },
      {
        id: 'NTC-2026-02',
        title: 'Quarterly General Body Meeting (GBM) & Solar Budget Review',
        category: 'General Meetings',
        priority: 'High',
        date: daysAgo(3),
        author: 'Dr. Arvind Deshmukh (Society President)',
        description: 'All flat owners are invited to the Quarterly General Body Meeting at the Clubhouse Multipurpose Hall this Saturday at 6:00 PM. Key agenda includes the 120 kW Rooftop Solar proposal, FY audit summary, and EV bay guidelines.',
        imageUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
        attachmentName: 'GBM_Agenda_Q4_2026_SmartSociety.pdf',
        attachmentSize: '680 KB',
        attachmentPreviewText: 'NOTICE OF GENERAL BODY MEETING\n\nVenue: Smart Society Residency Clubhouse Hall\nDate & Time: Saturday, 6:00 PM IST\n\nAgenda:\n1. Review of Q4 Maintenance Collection & Expense Ledger\n2. Live Demo of Rooftop Solar ROI Projections\n3. EV Charging Policy & Safety Norms\n4. Open Floor Q&A with Managing Committee'
      },
      {
        id: 'NTC-2026-03',
        title: 'Winter Community Carnival & Cultural Evening 2026',
        category: 'Events',
        priority: 'Normal',
        date: daysAgo(5),
        author: 'Meera Krishnan (Committee Secretary)',
        description: 'Join neighbors at the Central Podium Lawn for live acoustic music, kids art corner, home-chef food stalls, and senior citizen felicitation. Entry is complimentary for all Smart Society Residency families.',
        imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
        attachmentName: 'Winter_Carnival_Schedule_2026.pdf',
        attachmentSize: '1.1 MB',
        attachmentPreviewText: 'SMART SOCIETY RESIDENCY CULTURAL COMMITTEE\n\nWinter Community Carnival\nDate: 19th December 2026 | 5:00 PM – 9:30 PM\nVenue: Central Amphitheatre Lawn\n\nHighlights:\n• 5:00 PM: Kids Drawing & Eco-Craft Workshop\n• 6:30 PM: Senior Citizen Felicitation\n• 7:30 PM: Community Dinner & Live Acoustic Band'
      },
      {
        id: 'NTC-2026-04',
        title: 'Quarterly Lift Safety Inspection & Basement Fire Drill',
        category: 'Maintenance',
        priority: 'Normal',
        date: daysAgo(7),
        author: 'Rajesh Verma (Maintenance Lead)',
        description: 'Kone Elevator engineers and our Fire Safety Officer will conduct routine passenger lift brake checks and basement sprinkler pressure testing on Wednesday from 11:00 AM to 1:00 PM. One lift per block will remain operational.',
        imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
        attachmentName: 'Lift_Safety_Compliance_Dec2026.pdf',
        attachmentSize: '310 KB',
        attachmentPreviewText: 'PREVENTIVE MAINTENANCE SCHEDULE\n\nInspected By: Kone Elevators & SSR Safety Team\nBlocks Covered: A, B, C, D\n\nOne passenger elevator in each tower will stay active throughout the inspection window.'
      }
    ]
  };
}
