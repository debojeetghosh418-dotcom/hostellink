// =========================================================================
// CONSTANTS & SVG ASSETS
// =========================================================================
const HOSTELS = ['BSB Hostel', 'LBS Hostel', 'MG Hostel', 'Yamuna Hostel'];

const CATEGORIES = [
  { name: 'Plumbing & Water', icon: 'droplets', subs: ['Leaking tap', 'No water supply', 'Pipe blockage', 'Drinking water cooler'] },
  { name: 'Electrical', icon: 'zap', subs: ['Power socket / switch issue', 'Tube light / bulb', 'MCB tripping', 'Corridor lighting'] },
  { name: 'Civil & Structural', icon: 'hammer', subs: ['Wall dampness / seepage', 'Door lock / latch', 'Window glass / hinge', 'Tile / floor damage'] },
  { name: 'Washroom & Sanitation', icon: 'shower-head', subs: ['Flush not working', 'Drainage clog', 'Broken shower / jet', 'Odour / ventilation'] },
  { name: 'Furniture & Fixtures', icon: 'armchair', subs: ['Cot / bed repair', 'Study table / chair', 'Cupboard hinge / lock', 'Curtain rod'] },
  { name: 'Internet & Networking', icon: 'wifi', subs: ['Slow or disconnected Wi-Fi', 'LAN port not working', 'Router / AP down'] },
  { name: 'Ventilation & Cooling', icon: 'fan', subs: ['No ventilation', 'Ceiling fan not working', 'Fan regulator issue', 'Exhaust fan'] },
  { name: 'Common Areas & Facilities', icon: 'building-2', subs: ['Water dispenser', 'Washing machine', 'Common room TV / seating', 'Lift / staircase'] },
  { name: 'Cleanliness & Waste', icon: 'trash-2', subs: ['Corridor sweeping', 'Dustbin overflow', 'Washroom cleaning'] },
  { name: 'Other', icon: 'help-circle', subs: ['General maintenance', 'Pest control', 'Other issue'] }
];

const AUDIT_ACTION_TYPES = [
  'Complaint submitted',
  'Review started',
  'Priority updated',
  'Helper assigned',
  'Helper reassigned',
  'Work started',
  'Work reported complete',
  'Complaint rejected',
  'Student confirmed: solved',
  'Student confirmed: not solved',
  'Complaint reopened',
  'Student follow-up',
  'Warden replied',
  'Warden remark',
  'Chief Warden intervention'
];

function getCrestSvg(size = 36) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="shrink-0">
      <circle cx="32" cy="32" r="30" fill="#FFFDF9" stroke="#C2410C" stroke-width="2.5"/>
      <circle cx="32" cy="32" r="24" fill="#EFF6FF" stroke="#183459" stroke-width="1.5"/>
      <path d="M32 14L44 21V34C44 42 38.5 48.5 32 51C25.5 48.5 20 42 20 34V21L32 14Z" fill="#183459" fill-opacity="0.12" stroke="#183459" stroke-width="1.8"/>
      <circle cx="32" cy="29" r="5" fill="#D97706"/>
      <path d="M24 39C26.5 36.5 29.2 35.5 32 35.5C34.8 35.5 37.5 36.5 40 39" stroke="#183459" stroke-width="2" stroke-linecap="round"/>
      <text x="32" y="57.5" text-anchor="middle" font-size="6.5" font-weight="700" fill="#183459" font-family="Inter, sans-serif">SIT TUMKUR</text>
    </svg>
  `;
}

function getQrSvg(size = 84) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 29 29" fill="none" xmlns="http://www.w3.org/2000/svg" class="shrink-0 rounded bg-white p-1 border border-slate-200">
      <rect width="29" height="29" fill="white"/>
      <path fill="#111827" d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3zm18-2h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3zM1 21h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3zm8-19h2v2h-2V4zm3 0h2v1h-2V4zm-3 3h1v2h-1V7zm2 0h3v1h-3V7zm4 0h1v3h-1V7zm-9 3h2v2H9v-2zm3 0h2v1h-2v-1zm3 1h2v2h-2v-2zm3-1h1v2h-1v-2zM1 10h2v2H1v-2zm3 1h2v2H4v-2zm3-1h1v3H7v-3zm4 2h3v2h-3v-2zm4 1h2v2h-2v-2zm3-1h2v3h-2v-3zm3 1h2v2h-2v-2zm3-1h2v2h-2v-2zM1 14h1v2H1v-2zm2 1h2v1H3v-1zm3-1h2v2H6v-2zm3 1h1v2H9v-2zm2-1h2v1h-2v-1zm3 1h3v2h-3v-2zm4-1h1v2h-1v-2zm2 1h2v2h-2v-2zm3-1h2v1h-2v-1zm3 1h2v2h-2v-2zM1 17h3v2H1v-2zm4 1h2v1H5v-1zm3-1h2v2H8v-2zm4 0h2v2h-2v-2zm3 1h2v1h-2v-1zm3-1h3v2h-3v-2zm4 1h2v1h-2v-1zm3-1h2v2h-2v-2zM10 21h2v2h-2v-2zm3 1h2v2h-2v-2zm3-1h2v1h-2v-1zm3 1h2v2h-2v-2zm3-1h2v2h-2v-2zm3 1h2v2h-2v-2zM10 25h1v3h-1v-3zm2 1h3v2h-3v-2zm4-1h2v2h-2v-2zm3 1h2v2h-2v-2zm3-1h3v3h-3v-3zm4 1h2v2h-2v-2z"/>
    </svg>
  `;
}

// =========================================================================
// INITIAL SEED DATA (Grounded in hostellinkidt.base44.app & Screenshots)
// =========================================================================
const INITIAL_DATA = {
  currentUser: null, // null | { id, name, email, role: 'student'|'warden'|'admin', hostel, block, floor, room }
  accounts: [
    { id: 'u1', name: 'Debojeet Ghosh', email: 'debojeet.sit@gmail.com', role: 'admin', hostelScope: 'All hostels', collegeId: 'ADMIN-01', mobile: '9845000001' },
    { id: 'u2', name: 'Raghavendra Rao', email: 'warden.lbs@sit.ac.in', role: 'warden', hostelScope: 'LBS Hostel', collegeId: 'STAFF-12', mobile: '9845000002' },
    { id: 'u3', name: 'Suresh Kulkarni', email: 'warden.bsb@sit.ac.in', role: 'warden', hostelScope: 'BSB Hostel', collegeId: 'STAFF-14', mobile: '9845000003' },
    { id: 'u4', name: 'GreyShire', email: 'greyshire@sit.ac.in', role: 'student', hostelScope: 'LBS Hostel', block: 'LBS', floor: '3', room: '344', collegeId: '1SI24CS042', mobile: '9845012345' },
    { id: 'u5', name: 'Faiz Abbas', email: 'faiz.abbas@sit.ac.in', role: 'student', hostelScope: 'LBS Hostel', block: 'LBS', floor: '2', room: '225', collegeId: '1SI24EC019', mobile: '9845012346' },
    { id: 'u6', name: 'Ayush', email: 'ayush@sit.ac.in', role: 'student', hostelScope: 'LBS Hostel', block: 'LBS', floor: '1', room: '112', collegeId: '1SI24ME011', mobile: '9845012347' },
    { id: 'u7', name: 'prajwalkumbalavati', email: 'prajwal@sit.ac.in', role: 'student', hostelScope: 'LBS Hostel', block: 'LBS', floor: '2', room: '218', collegeId: '1SI24IS033', mobile: '9845012348' }
  ],
  helpers: [
    {
      id: 'h1',
      name: 'Ramesh Kumar',
      phone: '9845011223',
      hostel: 'LBS Hostel',
      skills: ['Electrical', 'Ventilation & Cooling'],
      availability: 'Morning & afternoon shift, on campus till 6 PM',
      active: true
    },
    {
      id: 'h2',
      name: 'Manjunath S',
      phone: '9845022334',
      hostel: 'All hostels',
      skills: ['Plumbing & Water', 'Washroom & Sanitation'],
      availability: 'Available 8 AM – 7 PM across all hostels',
      active: true
    },
    {
      id: 'h3',
      name: 'Karthik Gowda',
      phone: '9845033445',
      hostel: 'All hostels',
      skills: ['Internet & Networking', 'Electrical'],
      availability: 'Campus IT & hostel Wi-Fi technician',
      active: true
    },
    {
      id: 'h4',
      name: 'Basavaraj P',
      phone: '9845044556',
      hostel: 'BSB Hostel',
      skills: ['Furniture & Fixtures', 'Civil & Structural'],
      availability: 'Carpentry & civil works, Mon–Sat',
      active: false
    }
  ],
  complaints: [
    {
      id: 'c8',
      trackingId: 'LBS-26-0008',
      title: 'My Room fan is not working properly',
      category: 'Ventilation & Cooling',
      subcategory: 'No ventilation',
      description: 'The ceiling fan in room 344 makes a loud grinding noise and stops spinning after 5 minutes.',
      hostel: 'LBS Hostel',
      block: 'LBS',
      floor: '3',
      room: '344',
      studentName: 'GreyShire',
      studentEmail: 'greyshire@sit.ac.in',
      statedUrgency: 'High',
      officialPriority: 'High',
      priorityVerified: false,
      status: 'Submitted',
      reportedAt: '2026-12-01T13:27',
      reportedLabel: '01 Dec 2026, 1:27 PM',
      targetAt: '2026-12-08T13:27',
      targetLabel: '08 Dec 2026, 1:27 PM',
      overdueDays: 0,
      helperId: null,
      helperName: null,
      photoUrl: null,
      followUps: [],
      assignments: [],
      rating: null,
      feedbackNote: null
    },
    {
      id: 'c7',
      trackingId: 'LBS-26-0007',
      title: 'Wifi not working properly.',
      category: 'Internet & Networking',
      subcategory: 'Slow or disconnected Wi-Fi',
      description: 'Wi-Fi keeps dropping every few minutes on Floor 2 near Room 225. Unable to attend online labs.',
      hostel: 'LBS Hostel',
      block: 'LBS',
      floor: '2',
      room: '225',
      studentName: 'Faiz Abbas',
      studentEmail: 'faiz.abbas@sit.ac.in',
      statedUrgency: 'Medium',
      officialPriority: 'Medium',
      priorityVerified: false,
      status: 'Submitted',
      reportedAt: '2026-12-01T13:24',
      reportedLabel: '01 Dec 2026, 1:24 PM',
      targetAt: '2026-12-08T13:24',
      targetLabel: '08 Dec 2026, 1:24 PM',
      overdueDays: 0,
      helperId: null,
      helperName: null,
      photoUrl: null,
      followUps: [],
      assignments: [],
      rating: null,
      feedbackNote: null
    },
    {
      id: 'c6',
      trackingId: 'LBS-26-0006',
      title: 'Electricity',
      category: 'Electrical',
      subcategory: 'Power socket / switch issue',
      description: 'Main switchboard sparks slightly when plugging in laptop charger. Needs urgent check.',
      hostel: 'LBS Hostel',
      block: 'LBS',
      floor: '1',
      room: '112',
      studentName: 'Ayush',
      studentEmail: 'ayush@sit.ac.in',
      statedUrgency: 'Emergency',
      officialPriority: 'Emergency',
      priorityVerified: false,
      status: 'Submitted',
      reportedAt: '2026-12-01T13:19',
      reportedLabel: '01 Dec 2026, 1:19 PM',
      targetAt: '2026-12-08T13:19',
      targetLabel: '08 Dec 2026, 1:19 PM',
      overdueDays: 0,
      helperId: null,
      helperName: null,
      photoUrl: null,
      followUps: [],
      assignments: [],
      rating: null,
      feedbackNote: null
    },
    {
      id: 'c5',
      trackingId: 'BSB-26-0005',
      title: 'Corridor tube light flickering',
      category: 'Electrical',
      subcategory: 'Tube light / bulb',
      description: 'Second floor east corridor tube light is flickering continuously at night.',
      hostel: 'BSB Hostel',
      block: 'A',
      floor: '2',
      room: '204',
      studentName: 'AYUSH',
      studentEmail: 'ayush.bsb@sit.ac.in',
      statedUrgency: 'Medium',
      officialPriority: 'Medium',
      priorityVerified: false,
      status: 'Submitted',
      reportedAt: '2026-11-30T16:44',
      reportedLabel: '30 Nov 2026, 4:44 PM',
      targetAt: '2026-12-07T16:44',
      targetLabel: '07 Dec 2026, 4:44 PM',
      overdueDays: 0,
      helperId: null,
      helperName: null,
      photoUrl: null,
      followUps: [],
      assignments: [],
      rating: null,
      feedbackNote: null
    },
    {
      id: 'c4',
      trackingId: 'LBS-26-0004',
      title: 'Washroom tap leaking continuously',
      category: 'Plumbing & Water',
      subcategory: 'Leaking tap',
      description: 'Washroom tap near Room 218 has a worn washer and wastes water continuously.',
      hostel: 'LBS Hostel',
      block: 'LBS',
      floor: '2',
      room: '218',
      studentName: 'prajwalkumbalavati',
      studentEmail: 'prajwal@sit.ac.in',
      statedUrgency: 'High',
      officialPriority: 'High',
      priorityVerified: true,
      status: 'Resolved',
      reportedAt: '2026-11-29T12:50',
      reportedLabel: '29 Nov 2026, 12:50 PM',
      targetAt: '2026-12-02T12:50',
      targetLabel: '02 Dec 2026, 12:50 PM',
      overdueDays: 0,
      helperId: 'h2',
      helperName: 'Manjunath S',
      photoUrl: null,
      followUps: [],
      assignments: [
        { attempt: 1, helperName: 'Manjunath S', phone: '9845022334', assignedBy: 'Debojeet Ghosh (admin)', assignedAt: '29 Nov 2026, 12:55 PM', estCompletion: '02 Dec 2026, 12:50 PM' }
      ],
      rating: 5,
      feedbackNote: 'Fixed cleanly on the same day!'
    },
    {
      id: 'c3',
      trackingId: 'MG-26-0003',
      title: 'Study table hinge loose',
      category: 'Furniture & Fixtures',
      subcategory: 'Study table / chair',
      description: 'Drawer hinge on study table came off.',
      hostel: 'MG Hostel',
      block: 'MG-1',
      floor: '1',
      room: '108',
      studentName: 'Rohan Kulkarni',
      studentEmail: 'rohan.k@sit.ac.in',
      statedUrgency: 'Low',
      officialPriority: 'Low',
      priorityVerified: true,
      status: 'Resolved',
      reportedAt: '2026-11-28T10:15',
      reportedLabel: '28 Nov 2026, 10:15 AM',
      targetAt: '2026-12-01T10:15',
      targetLabel: '01 Dec 2026, 10:15 AM',
      overdueDays: 0,
      helperId: 'h4',
      helperName: 'Basavaraj P',
      photoUrl: null,
      followUps: [],
      assignments: [],
      rating: 5,
      feedbackNote: 'Quick carpenter fix.'
    },
    {
      id: 'c2',
      trackingId: 'YAM-26-0002',
      title: 'Water cooler dispensing warm water',
      category: 'Common Areas & Facilities',
      subcategory: 'Water dispenser',
      description: 'Ground floor drinking water cooler compressor is not cooling.',
      hostel: 'Yamuna Hostel',
      block: 'Y-North',
      floor: '0',
      room: 'Common',
      studentName: 'Ananya Rao',
      studentEmail: 'ananya.r@sit.ac.in',
      statedUrgency: 'High',
      officialPriority: 'High',
      priorityVerified: true,
      status: 'Resolved',
      reportedAt: '2026-11-27T09:30',
      reportedLabel: '27 Nov 2026, 9:30 AM',
      targetAt: '2026-11-29T09:30',
      targetLabel: '29 Nov 2026, 9:30 AM',
      overdueDays: 0,
      helperId: 'h1',
      helperName: 'Ramesh Kumar',
      photoUrl: null,
      followUps: [],
      assignments: [],
      rating: 5,
      feedbackNote: 'Cooling restored.'
    },
    {
      id: 'c1',
      trackingId: 'BSB-26-0001',
      title: 'Room switchboard indicator broken',
      category: 'Electrical',
      subcategory: 'Power socket / switch issue',
      description: 'Bedside switch is stuck.',
      hostel: 'BSB Hostel',
      block: 'B',
      floor: '2',
      room: '210',
      studentName: 'Karthik M',
      studentEmail: 'karthik.m@sit.ac.in',
      statedUrgency: 'High',
      officialPriority: 'High',
      priorityVerified: true,
      status: 'Resolved',
      reportedAt: '2026-11-26T15:00',
      reportedLabel: '26 Nov 2026, 3:00 PM',
      targetAt: '2026-11-28T15:00',
      targetLabel: '28 Nov 2026, 3:00 PM',
      overdueDays: 0,
      helperId: 'h1',
      helperName: 'Ramesh Kumar',
      photoUrl: null,
      followUps: [],
      assignments: [],
      rating: 5,
      feedbackNote: 'Replaced promptly.'
    }
  ],
  audits: [
    {
      id: 'a8',
      trackingId: 'LBS-26-0008',
      action: 'Complaint submitted',
      transition: null,
      actor: 'GreyShire (student)',
      time: '01 Dec 2026, 1:27 PM',
      note: 'Complaint submitted by the student and given tracking ID LBS-26-0008. The student described the urgency as high; the warden has not verified the official priority yet.'
    },
    {
      id: 'a7',
      trackingId: 'LBS-26-0007',
      action: 'Complaint submitted',
      transition: null,
      actor: 'Faiz Abbas (student)',
      time: '01 Dec 2026, 1:24 PM',
      note: 'Complaint submitted by the student and given tracking ID LBS-26-0007. The student described the urgency as medium; the warden has not verified the official priority yet.'
    },
    {
      id: 'a6',
      trackingId: 'LBS-26-0006',
      action: 'Complaint submitted',
      transition: null,
      actor: 'Ayush (student)',
      time: '01 Dec 2026, 1:19 PM',
      note: 'Complaint submitted by the student and given tracking ID LBS-26-0006. The student described the urgency as emergency; the warden has not verified the official priority yet.'
    },
    {
      id: 'a5',
      trackingId: 'BSB-26-0005',
      action: 'Complaint submitted',
      transition: null,
      actor: 'AYUSH (student)',
      time: '30 Nov 2026, 4:44 PM',
      note: 'Complaint submitted by the student and given tracking ID BSB-26-0005. The student described the urgency as medium; the warden has not verified the official priority yet.'
    },
    {
      id: 'a4c',
      trackingId: 'LBS-26-0004',
      action: 'Student confirmed: solved',
      transition: 'awaiting confirmation → resolved',
      actor: 'prajwalkumbalavati (student)',
      time: '29 Nov 2026, 12:57 PM',
      note: 'Student confirmed the problem is solved. Rating: 5/5.'
    },
    {
      id: 'a4b',
      trackingId: 'LBS-26-0004',
      action: 'Work reported complete',
      transition: 'assigned → awaiting confirmation',
      actor: 'Debojeet Ghosh (admin)',
      time: '29 Nov 2026, 12:56 PM',
      note: 'Work reported complete. The complaint stays open until the student confirms the problem is solved.'
    },
    {
      id: 'a4a',
      trackingId: 'LBS-26-0004',
      action: 'Helper assigned',
      transition: 'under review → assigned',
      actor: 'Debojeet Ghosh (admin)',
      time: '29 Nov 2026, 12:55 PM',
      note: 'Assigned helper Manjunath S to resolve plumbing leak.'
    }
  ]
};
