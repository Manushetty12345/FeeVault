// FeeVault Enterprise Admin — Mock Dataset (100% aligned with Final Client Flow PDF)
// All monetary amounts in RUPEES (INR).

export const dash2 = {
  totalSchools: 128,
  totalParents: 12450,
  totalKids: 17820,
  escrow: 286400000,      // ₹28.64 Cr in ICICI Escrow Vault
  disbursed: 174250000,   // ₹17.43 Cr disbursed directly to schools
  monthly99: 1232550,     // 12,450 × ₹99 monthly collection
  monthlySavings: [
    { m: 'Jun', v: 34, amt: 98000000 },
    { m: 'Jul', v: 47, amt: 134000000 },
    { m: 'Aug', v: 61, amt: 174000000 },
    { m: 'Sep', v: 73, amt: 209000000 },
    { m: 'Oct', v: 86, amt: 246000000 },
    { m: 'Nov', v: 100, amt: 286400000 },
  ],
  dau: [
    { d: 'Mon', v: 6240 },
    { d: 'Tue', v: 6890 },
    { d: 'Wed', v: 7310 },
    { d: 'Thu', v: 7020 },
    { d: 'Fri', v: 8140 },
    { d: 'Sat', v: 5620 },
    { d: 'Sun', v: 5180 },
  ],
  topSchools: [
    { name: 'Delhi Public School Bangalore East', code: 'DPS-BLR-04', students: 450, amount: 109200000 },
    { name: 'Ryan Public School Hyderabad', code: 'RPS-HYD-01', students: 620, amount: 74624000 },
    { name: 'Greenwood High International', code: 'GWH-BLR-02', students: 280, amount: 51552000 },
    { name: 'St. Marys Residential Kolar', code: 'SCH-KLR-001', students: 390, amount: 34368000 },
    { name: 'Besant Montessori High School', code: 'BPS-CHN-05', students: 340, amount: 16656000 },
  ],
};

export const schools2 = [
  {
    id: 'SCH001', code: 'SCH-KLR-001', name: 'St. Marys Residential School Kolar',
    status: 'VERIFIED', city: 'Kolar', state: 'Karnataka',
    address: 'NH-75, College Road, Kolar, Karnataka 563101',
    phone: '+91-8152-224510', contact: 'principal@stmaryskolar.edu.in',
    principal: 'Dr. Thomas Mathew', students: 390,
    bank: 'ICICI Bank', account: '00040500881234', ifsc: 'ICIC0000412',
    holder: 'St. Marys Educational Trust Kolar',
    docs: ['Signed_MoU_FY26-27.pdf', 'Cancelled_Cheque_Mandate.pdf', 'Board_Affiliation_Cert.pdf'],
    onboarded: '2026-06-12',
    callLog: [
      '2026-06-10 11:30 · Verified trust bank account & IFSC with Bursar office',
      '2026-06-11 15:45 · Principal Dr. Thomas confirmed annual fee schedule',
    ],
  },
  {
    id: 'SCH002', code: 'DPS-BLR-04', name: 'Delhi Public School Bangalore East',
    status: 'VERIFIED', city: 'Bengaluru', state: 'Karnataka',
    address: '14, Sarjapur Main Road, Sulikunte, Bengaluru 562125',
    phone: '+91-80-2345-6789', contact: 'principal@dpsblr.edu.in',
    principal: 'Dr. Meera Rao', students: 450,
    bank: 'HDFC Bank', account: '50100234567812', ifsc: 'HDFC0001234',
    holder: 'DPS Bangalore East Trust',
    docs: ['DPS_East_MoU.pdf', 'Bank_Verification_Letter.pdf', 'CBSE_Recognition.pdf'],
    onboarded: '2026-06-15',
    callLog: ['2026-06-14 10:20 · Penny-drop & mandate verified over phone with Accounts Head'],
  },
  {
    id: 'SCH003', code: 'GWH-BLR-02', name: 'Greenwood High International',
    status: 'ACTIVE', city: 'Bengaluru', state: 'Karnataka',
    address: '88, Varthur Sarjapur Rd, Whitefield, Bengaluru 560087',
    phone: '+91-80-3456-7890', contact: 'admin@greenwood.edu.in',
    principal: 'Mr. Anil Fernandes', students: 280,
    bank: 'ICICI Bank', account: '00040500901245', ifsc: 'ICIC0002345',
    holder: 'Greenwood Education Society',
    docs: ['Greenwood_MoU.pdf', 'ICICI_Account_Mandate.pdf'],
    onboarded: '2026-07-01',
    callLog: ['2026-06-28 14:15 · Principal confirmed academic calendar & payout window'],
  },
  {
    id: 'SCH004', code: 'RPS-HYD-01', name: 'Ryan Public School Hyderabad',
    status: 'ACTIVE', city: 'Hyderabad', state: 'Telangana',
    address: 'Plot 12, Kondapur-Gachibowli Link Rd, Hyderabad 500032',
    phone: '+91-40-2345-6789', contact: 'finance@ryan.edu.in',
    principal: 'Mrs. Latha Reddy', students: 620,
    bank: 'Axis Bank', account: '917020043563456', ifsc: 'UTIB0001234',
    holder: 'Ryan Group of Schools',
    docs: ['Ryan_Hyd_MoU.pdf', 'Axis_Bank_Proof.pdf', 'Affiliation_Doc.pdf'],
    onboarded: '2026-07-15',
    callLog: [],
  },
  {
    id: 'SCH005', code: 'BPS-CHN-05', name: 'Besant Montessori High School',
    status: 'PENDING', city: 'Chennai', state: 'Tamil Nadu',
    address: '5, Adyar Lattice Bridge Rd, Chennai 600020',
    phone: '+91-44-5678-9012', contact: 'admin@besant.edu.in',
    principal: 'Ms. Kavya Iyer', students: 340,
    bank: 'State Bank of India', account: '3012345678907890', ifsc: 'SBIN0001234',
    holder: 'Besant Educational Trust',
    docs: ['Draft_MoU_Besant.pdf'],
    onboarded: '2026-11-28',
    callLog: ['2026-11-29 16:10 · Requested cancelled cheque & trust deed from school office'],
  },
  {
    id: 'SCH006', code: 'KVS-DEL-12', name: 'National Public Academy Delhi',
    status: 'PENDING', city: 'New Delhi', state: 'Delhi',
    address: 'Sector 12, Dwarka Institutional Area, New Delhi 110075',
    phone: '+91-11-2345-6789', contact: 'office@npadelhi.edu.in',
    principal: 'Dr. S. K. Sharma', students: 510,
    bank: 'Union Bank of India', account: '520101234561234', ifsc: 'UBIN0001234',
    holder: 'National Public Academy Society',
    docs: ['NPA_MoU_Signed.pdf', 'UnionBank_Mandate.pdf'],
    onboarded: '2026-12-02',
    callLog: ['2026-12-03 11:00 · Verification call completed; awaiting Super Admin approval'],
  },
];

export const parents2 = [
  {
    id: 'PAR001', name: 'Ananya Krishnan', mobile: '+91-98765-43210', email: 'ananya.k@gmail.com',
    kyc: 'VERIFIED', blocked: false, totalSaved: 124000, joined: '2026-06-20', sub: 'ACTIVE', coins: 300,
    kids: [
      { name: 'Aarav Krishnan', cls: 'Class 4', school: 'DPS-BLR-04', schoolName: 'DPS Bangalore East', fee: 145000, saved: 124000 },
    ],
    ledger: [
      { id: 'LED-9012', type: 'VAULT_DEPOSIT', amt: 25000, date: '2026-11-15', ref: 'UPI/432019881201' },
      { id: 'LED-8994', type: 'SUBSCRIPTION_99', amt: 99, date: '2026-11-05', ref: 'AUTODEBIT/NOV99' },
      { id: 'LED-8721', type: 'VAULT_DEPOSIT', amt: 30000, date: '2026-10-18', ref: 'UPI/429311209341' },
      { id: 'LED-8502', type: 'VAULT_DEPOSIT', amt: 69000, date: '2026-09-10', ref: 'IMPS/9012834712' },
    ],
    folder: {
      prev: ['FY25-26_Annual_Vault_Statement.pdf', 'FY25-26_School_Paid_Receipt.pdf'],
      curr: ['FY26-27_Locked_Vault_Ledger.pdf'],
      schoolId: 'Aarav_DPS_Student_ID_2026.jpg',
      consents: ['Parental_Escrow_Lock_Consent_Signed.pdf', 'DPDP_2023_Privacy_Mandate.pdf', 'Rs99_UPI_AutoPay_Mandate.pdf'],
      gst: ['GST_INV_2611_0098.pdf', 'GST_INV_2610_0098.pdf', 'GST_INV_2609_0098.pdf'],
    },
    calls: [
      { by: 'Arun Sinha', at: '2026-11-18 11:20', note: 'Parent confirmed Class 4 annual fee target & verified student ID card.' },
    ],
  },
  {
    id: 'PAR002', name: 'Rajesh Sharma', mobile: '+91-87654-32109', email: 'rajesh.s@outlook.com',
    kyc: 'VERIFIED', blocked: false, totalSaved: 95000, joined: '2026-07-05', sub: 'ACTIVE', coins: 200,
    kids: [
      { name: 'Priya Sharma', cls: 'Class 1', school: 'GWH-BLR-02', schoolName: 'Greenwood High', fee: 160000, saved: 95000 },
    ],
    ledger: [
      { id: 'LED-8840', type: 'VAULT_DEPOSIT', amt: 45000, date: '2026-11-12', ref: 'UPI/431800239100' },
      { id: 'LED-8611', type: 'SUBSCRIPTION_99', amt: 99, date: '2026-11-05', ref: 'AUTODEBIT/NOV99' },
      { id: 'LED-8310', type: 'VAULT_DEPOSIT', amt: 50000, date: '2026-10-04', ref: 'UPI/427912340012' },
    ],
    folder: {
      prev: [],
      curr: ['FY26-27_Locked_Vault_Ledger.pdf'],
      schoolId: 'Priya_Greenwood_ID_Card.jpg',
      consents: ['Parental_Escrow_Lock_Consent_Signed.pdf', 'Rs99_UPI_AutoPay_Mandate.pdf'],
      gst: ['GST_INV_2611_0112.pdf', 'GST_INV_2610_0112.pdf'],
    },
    calls: [],
  },
  {
    id: 'PAR003', name: 'Meena Pillai', mobile: '+91-76543-21098', email: 'meena.p@yahoo.com',
    kyc: 'PENDING', blocked: false, totalSaved: 82000, joined: '2026-07-20', sub: 'FAILED', coins: 100,
    kids: [
      { name: 'Kiran Pillai', cls: 'Class 2', school: 'SCH-KLR-001', schoolName: 'St. Marys Kolar', fee: 110000, saved: 82000 },
    ],
    ledger: [
      { id: 'LED-8790', type: 'VAULT_DEPOSIT', amt: 82000, date: '2026-10-22', ref: 'UPI/429901827364' },
    ],
    folder: {
      prev: [],
      curr: ['FY26-27_Locked_Vault_Ledger.pdf'],
      schoolId: 'Kiran_StMarys_ID_2026.jpg',
      consents: ['Parental_Escrow_Lock_Consent_Signed.pdf'],
      gst: ['GST_INV_2610_0305.pdf'],
    },
    calls: [
      { by: 'Arun Sinha', at: '2026-12-06 16:05', note: 'Rs.99 auto-debit failed due to expired card. Guided parent to re-bind UPI AutoPay.' },
    ],
  },
  {
    id: 'PAR004', name: 'Lakshmi Nair', mobile: '+91-54321-09876', email: 'lakshmi.n@gmail.com',
    kyc: 'VERIFIED', blocked: false, totalSaved: 215000, joined: '2026-08-22', sub: 'ACTIVE', coins: 600,
    kids: [
      { name: 'Arjun Nair', cls: 'Class 5', school: 'DPS-BLR-04', schoolName: 'DPS Bangalore East', fee: 130000, saved: 130000 },
      { name: 'Diya Nair', cls: 'Class 2', school: 'DPS-BLR-04', schoolName: 'DPS Bangalore East', fee: 115000, saved: 85000 },
    ],
    ledger: [
      { id: 'LED-9055', type: 'VAULT_DEPOSIT', amt: 65000, date: '2026-11-28', ref: 'UPI/433291008271' },
      { id: 'LED-8999', type: 'SUBSCRIPTION_99', amt: 99, date: '2026-11-05', ref: 'AUTODEBIT/NOV99' },
      { id: 'LED-8610', type: 'VAULT_DEPOSIT', amt: 150000, date: '2026-10-05', ref: 'RTGS/HDFCR520261005' },
    ],
    folder: {
      prev: ['FY25-26_Annual_Vault_Statement.pdf'],
      curr: ['FY26-27_Locked_Vault_Ledger.pdf'],
      schoolId: 'Arjun_Diya_DPS_IDs.pdf',
      consents: ['Parental_Escrow_Lock_Consent_Signed.pdf', 'DPDP_2023_Privacy_Mandate.pdf', 'Rs99_UPI_AutoPay_Mandate.pdf'],
      gst: ['GST_INV_2611_0201.pdf', 'GST_INV_2610_0201.pdf'],
    },
    calls: [],
  },
  {
    id: 'PAR005', name: 'Suresh Patel', mobile: '+91-65432-10987', email: 'suresh.p@gmail.com',
    kyc: 'FAILED', blocked: true, totalSaved: 56000, joined: '2026-08-10', sub: 'CANCELLED', coins: 0,
    kids: [],
    ledger: [
      { id: 'LED-8102', type: 'VAULT_DEPOSIT', amt: 56000, date: '2026-08-14', ref: 'UPI/422019283746' },
    ],
    folder: { prev: [], curr: [], schoolId: '—', consents: ['Parental_Escrow_Lock_Consent_Signed.pdf'], gst: [] },
    calls: [
      { by: 'Priti Kapoor', at: '2026-11-29 14:10', note: 'PAN-Bank name mismatch flagged; account temporarily blocked by Super Admin pending verification.' },
    ],
  },
];

// Section 5: School Verification Queue (New school requests from Parent App)
export const verificationQueue = [
  {
    id: 'REQ-1041', school: 'Sri Chaitanya Techno School', city: 'Kolar, KA',
    requestedBy: 'Meena Pillai', parentMobile: '+91-76543-21098', studentName: 'Karthik Pillai (Class 6)',
    requestedAt: '2026-12-08', stage: 'NEW',
    parentCall: false, schoolCall: false, details: false,
    contact: '', principal: '', note: 'Submitted from Parent App during Add Child flow.',
  },
  {
    id: 'REQ-1042', school: 'Little Flower Public School', city: 'Kochi, KL',
    requestedBy: 'Rajesh Sharma', parentMobile: '+91-87654-32109', studentName: 'Rohan Sharma (Class 3)',
    requestedAt: '2026-12-06', stage: 'IN_PROGRESS',
    parentCall: true, schoolCall: false, details: false,
    contact: '+91-484-2201234', principal: 'Fr. Joseph Varghese',
    note: 'Parent call completed — confirmed school address & admission number.',
  },
  {
    id: 'REQ-1043', school: 'Baldwin Co-Education High School', city: 'Bengaluru, KA',
    requestedBy: 'Lakshmi Nair', parentMobile: '+91-54321-09876', studentName: 'Neha Nair (Class 5)',
    requestedAt: '2026-12-04', stage: 'READY',
    parentCall: true, schoolCall: true, details: true,
    contact: '+91-80-22219821', principal: 'Dr. Ruth Samuel',
    note: 'Parent call, school office call & cancelled cheque collected. Ready for Super Admin Unique Code creation.',
    bank: 'Canara Bank', account: '11001234567890', ifsc: 'CNRB0001234',
  },
  {
    id: 'REQ-1039', school: 'St. Marys Residential School Kolar', city: 'Kolar, KA',
    requestedBy: 'Ananya Krishnan', parentMobile: '+91-98765-43210', studentName: 'Aarav Krishnan (Class 4)',
    requestedAt: '2026-11-20', stage: 'ENROLLED',
    parentCall: true, schoolCall: true, details: true,
    contact: '+91-8152-224510', principal: 'Dr. Thomas Mathew',
    bank: 'ICICI Bank', account: '00040500881234', ifsc: 'ICIC0000412',
    note: 'Enrolled & enabled for auto-fetch across all future parents.', code: 'SCH-KLR-001',
  },
];

// Section 1 & Team: 2 Super Admins + 10 Admin Team / Support Members
export const adminTeam = [
  { id: 'USR001', name: 'Vikram Anand', email: 'admin@feevault.in', role: 'SUPER_ADMIN', status: 'ACTIVE', lastLogin: '2026-12-10 09:30', actions: 482 },
  { id: 'USR002', name: 'Siddharth Menon', email: 'founder@feevault.in', role: 'SUPER_ADMIN', status: 'ACTIVE', lastLogin: '2026-12-10 08:45', actions: 319 },
  { id: 'USR003', name: 'Priti Kapoor', email: 'team@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-10 09:05', actions: 310 },
  { id: 'USR004', name: 'Rajan Mehta', email: 'rajan@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-09 17:40', actions: 268 },
  { id: 'USR005', name: 'Deepa Nair', email: 'deepa@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-09 16:30', actions: 244 },
  { id: 'USR006', name: 'Arun Sinha', email: 'arun@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-10 08:50', actions: 391 },
  { id: 'USR007', name: 'Kavitha Iyer', email: 'kavitha@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-08 12:00', actions: 120 },
  { id: 'USR008', name: 'Sanjay Rao', email: 'sanjay@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-10 09:15', actions: 205 },
  { id: 'USR009', name: 'Neha Joshi', email: 'neha@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-09 14:10', actions: 177 },
  { id: 'USR010', name: 'Imran Khan', email: 'imran@feevault.in', role: 'ADMIN_TEAM', status: 'INACTIVE', lastLogin: '2026-11-28 10:00', actions: 90 },
  { id: 'USR011', name: 'Pooja Menon', email: 'pooja@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-10 09:45', actions: 150 },
  { id: 'USR012', name: 'Rohit Verma', email: 'rohit@feevault.in', role: 'ADMIN_TEAM', status: 'ACTIVE', lastLogin: '2026-12-09 11:25', actions: 133 },
];

// Section 6: Escrow & Academic-Year Start Direct School Fee Payment Control
export const disbursals = [
  {
    id: 'DSB-2026-01', school: 'Delhi Public School Bangalore East', code: 'DPS-BLR-04',
    students: 450, amount: 109200000, mailSent: '2026-12-02',
    schoolConfirm: 'CONFIRMED', parentApproved: 450, parentTotal: 450,
    stage: 'READY', utr: null,
    roster: [
      { kid: 'Aarav Krishnan', parent: 'Ananya Krishnan', cls: 'Class 4', fee: 145000, approved: true },
      { kid: 'Arjun Nair', parent: 'Lakshmi Nair', cls: 'Class 5', fee: 130000, approved: true },
      { kid: 'Diya Nair', parent: 'Lakshmi Nair', cls: 'Class 2', fee: 115000, approved: true },
      { kid: 'Vivaan Deshmukh', parent: 'Prakash Deshmukh', cls: 'Class 7', fee: 162000, approved: true },
    ],
  },
  {
    id: 'DSB-2026-02', school: 'St. Marys Residential School Kolar', code: 'SCH-KLR-001',
    students: 390, amount: 34368000, mailSent: null,
    schoolConfirm: 'NOT_SENT', parentApproved: 368, parentTotal: 390,
    stage: 'NOT_STARTED', utr: null,
    roster: [
      { kid: 'Kiran Pillai', parent: 'Meena Pillai', cls: 'Class 2', fee: 110000, approved: true },
      { kid: 'Harsha Gowda', parent: 'Naveen Gowda', cls: 'Class 6', fee: 98000, approved: true },
      { kid: 'Sahana Shetty', parent: 'Mahesh Shetty', cls: 'Class 4', fee: 105000, approved: false },
    ],
  },
  {
    id: 'DSB-2026-03', school: 'Greenwood High International', code: 'GWH-BLR-02',
    students: 280, amount: 51552000, mailSent: '2026-12-04',
    schoolConfirm: 'PENDING', parentApproved: 280, parentTotal: 280,
    stage: 'AWAITING_SCHOOL', utr: null,
    roster: [
      { kid: 'Priya Sharma', parent: 'Rajesh Sharma', cls: 'Class 1', fee: 160000, approved: true },
      { kid: 'Ishaan Kapoor', parent: 'Vikrant Kapoor', cls: 'Class 3', fee: 185000, approved: true },
    ],
  },
  {
    id: 'DSB-2026-04', school: 'Ryan Public School Hyderabad', code: 'RPS-HYD-01',
    students: 620, amount: 74624000, mailSent: '2026-11-25',
    schoolConfirm: 'CONFIRMED', parentApproved: 620, parentTotal: 620,
    stage: 'RELEASED', utr: 'ICIC202611298842109',
    roster: [
      { kid: 'Advait Reddy', parent: 'Srinivas Reddy', cls: 'Class 5', fee: 120000, approved: true },
      { kid: 'Anvi Rao', parent: 'Madhav Rao', cls: 'Class 2', fee: 115000, approved: true },
    ],
  },
];

// Section 7: Strict NO WITHDRAWAL — Only Discontinue Cases with TC -> Same Parent Main Account
export const discontinueCases = [
  {
    id: 'DIS-301', parent: 'Ananya Krishnan', parentId: 'PAR001',
    kid: 'Aarav Krishnan (Class 4)', school: 'DPS-BLR-04',
    reason: 'Parent transferred to Mumbai branch; Transfer Certificate (TC) issued by DPS Bangalore East.',
    amount: 124000, tc: 'TC_Aarav_Krishnan_DPS_Signed.pdf', tcUploaded: true,
    verified: 'PENDING', stage: 'ADMIN_VERIFY',
    refundTo: 'HDFC Bank •••• 4821 (Same Parent Main Account)', raised: '2026-12-08',
    history: [
      { by: 'Parent App', at: '2026-12-08 10:14', what: 'Discontinue request submitted with Transfer Certificate PDF' },
    ],
  },
  {
    id: 'DIS-300', parent: 'Rajesh Sharma', parentId: 'PAR002',
    kid: 'Priya Sharma (Class 1)', school: 'GWH-BLR-02',
    reason: 'Student discontinuing due to overseas relocation. School discontinue letter attached & verified.',
    amount: 95000, tc: 'Greenwood_Discontinue_Letter_Priya.pdf', tcUploaded: true,
    verified: 'VERIFIED', stage: 'SUPER_APPROVAL',
    refundTo: 'SBI •••• 1190 (Same Parent Main Account)', raised: '2026-12-05',
    history: [
      { by: 'Parent App', at: '2026-12-05 14:20', what: 'Discontinue request raised with school letter' },
      { by: 'Priti Kapoor (Admin Team)', at: '2026-12-06 11:45', what: 'Called Greenwood High Registrar & verified TC authenticity' },
    ],
  },
  {
    id: 'DIS-299', parent: 'Lakshmi Nair', parentId: 'PAR004',
    kid: 'Diya Nair (Class 2)', school: 'DPS-BLR-04',
    reason: 'Requested mid-year cash withdrawal without discontinuing school.',
    amount: 85000, tc: null, tcUploaded: false,
    verified: 'REJECTED', stage: 'REJECTED',
    refundTo: 'HDFC Bank •••• 9920 (Same Parent Main Account)', raised: '2026-11-28',
    history: [
      { by: 'Parent App', at: '2026-11-28 18:02', what: 'Exit request submitted without TC document' },
      { by: 'Arun Sinha (Admin Team)', at: '2026-11-29 09:30', what: 'Rejected — FeeVault has strict NO WITHDRAWAL policy; student is still enrolled' },
    ],
  },
  {
    id: 'DIS-298', parent: 'Suresh Patel', parentId: 'PAR005',
    kid: 'Dev Patel (Class 3)', school: 'BPS-CHN-05',
    reason: 'Admission cancelled prior to term start; official school cancellation letter verified.',
    amount: 56000, tc: 'Besant_Admission_Cancel_Letter.pdf', tcUploaded: true,
    verified: 'VERIFIED', stage: 'REFUNDED',
    refundTo: 'PNB •••• 7712 (Same Parent Main Account)', raised: '2026-11-12',
    history: [
      { by: 'Deepa Nair (Admin Team)', at: '2026-11-13 12:10', what: 'Verified school cancellation letter with office' },
      { by: 'Vikram Anand (Super Admin)', at: '2026-11-14 15:00', what: 'Approved credit back to parent main account PNB •••• 7712 (No Cash)' },
    ],
  },
];

// Section 8: Rs.99 Subscription, GST Auto-Invoices, Refer & Earn Coins, Retry Logic
export const subs = {
  price: 99,
  gstPct: 18,
  activeCount: 11980,
  failedCount: 214,
  cancelledCount: 256,
  monthly: [
    { m: 'Jul', v: 8200 },
    { m: 'Aug', v: 9450 },
    { m: 'Sep', v: 10620 },
    { m: 'Oct', v: 11410 },
    { m: 'Nov', v: 11980 },
  ],
  invoices: [
    { id: 'INV-2612-0098', parent: 'Ananya Krishnan', gstin: 'Unregistered (B2C)', date: '2026-12-05', base: 83.9, gst: 15.1, total: 99, status: 'GENERATED' },
    { id: 'INV-2612-0112', parent: 'Rajesh Sharma', gstin: 'Unregistered (B2C)', date: '2026-12-05', base: 83.9, gst: 15.1, total: 99, status: 'GENERATED' },
    { id: 'INV-2612-0201', parent: 'Lakshmi Nair', gstin: 'Unregistered (B2C)', date: '2026-12-05', base: 83.9, gst: 15.1, total: 99, status: 'GENERATED' },
    { id: 'INV-2612-0305', parent: 'Meena Pillai', gstin: 'Unregistered (B2C)', date: '2026-12-05', base: 83.9, gst: 15.1, total: 99, status: 'PENDING' },
    { id: 'INV-2612-0419', parent: 'Naveen Gowda', gstin: 'Unregistered (B2C)', date: '2026-12-05', base: 83.9, gst: 15.1, total: 99, status: 'PENDING' },
  ],
  failed: [
    { parent: 'Meena Pillai', mobile: '+91-76543-21098', reason: 'Card expired on mandate', attempts: 2, nextRetry: '2026-12-11 10:00', status: 'RETRYING' },
    { parent: 'Kiran Desai', mobile: '+91-99887-76655', reason: 'Insufficient bank balance', attempts: 1, nextRetry: '2026-12-11 18:00', status: 'RETRYING' },
    { parent: 'Mahesh Shetty', mobile: '+91-98450-11223', reason: 'UPI AutoPay technical timeout', attempts: 2, nextRetry: '2026-12-12 09:00', status: 'RETRYING' },
    { parent: 'Farah Sheikh', mobile: '+91-90123-45678', reason: 'UPI mandate revoked by user', attempts: 3, nextRetry: '—', status: 'EXHAUSTED' },
  ],
};

export const coinsData = {
  rule: '1 Coin = ₹1 · Lifetime Validity (No Expiry) · Auto-Redeemed at Academic Year Start',
  totalIssued: 482300,
  totalRedeemed: 301200,
  liability: 181100,
  referrals: 4823,
  ledger: [
    { parent: 'Lakshmi Nair', event: 'Refer & Earn — Prakash Deshmukh enrolled', coins: +100, bal: 600, date: '2026-12-07' },
    { parent: 'Ananya Krishnan', event: 'Refer & Earn — Naveen Gowda enrolled', coins: +100, bal: 300, date: '2026-12-05' },
    { parent: 'Srinivas Reddy', event: 'Auto-Redeem at Academic Start (RPS-HYD-01)', coins: -400, bal: 0, date: '2026-11-29' },
    { parent: 'Rajesh Sharma', event: 'Refer & Earn — Vikrant Kapoor enrolled', coins: +100, bal: 200, date: '2026-11-24' },
  ],
};

// Section 9: Support Tickets & 7-9 PM Nudge / SMS / Email Logs
export const tickets = [
  {
    id: 'TKT-7701', parent: 'Meena Pillai', subject: '₹99 AutoPay mandate renewal link requested',
    category: 'Subscription', priority: 'HIGH', status: 'OPEN', assignee: 'Arun Sinha', created: '2026-12-09 10:15',
    msgs: [
      { who: 'Parent', t: 'My previous debit card expired. Please share the UPI AutoPay re-authorization link.' },
      { who: 'Arun Sinha', t: 'Triggered fresh UPI AutoPay mandate link to your registered app & SMS.' },
    ],
  },
  {
    id: 'TKT-7698', parent: 'Rajesh Sharma', subject: 'Adding second child in Little Flower School',
    category: 'School Request', priority: 'MEDIUM', status: 'IN_PROGRESS', assignee: 'Priti Kapoor', created: '2026-12-08 15:40',
    msgs: [
      { who: 'Parent', t: 'Submitted new school request REQ-1042 for Little Flower Kochi. When will it be active?' },
      { who: 'Priti Kapoor', t: 'Parent verification done! We are calling the school office today to collect bank details.' },
    ],
  },
  {
    id: 'TKT-7690', parent: 'Ananya Krishnan', subject: 'Uploaded TC for Aarav — tracking refund timeline',
    category: 'Discontinue', priority: 'HIGH', status: 'OPEN', assignee: 'Deepa Nair', created: '2026-12-08 10:30',
    msgs: [
      { who: 'Parent', t: 'Uploaded DPS Transfer Certificate under DIS-301. Please confirm refund account.' },
    ],
  },
  {
    id: 'TKT-7650', parent: 'Lakshmi Nair', subject: 'Referral bonus coins for 2 invited parents',
    category: 'Refer & Earn', priority: 'LOW', status: 'RESOLVED', assignee: 'Neha Joshi', created: '2026-12-02 12:20',
    msgs: [
      { who: 'Parent', t: 'When will my 600 referral coins apply?' },
      { who: 'Neha Joshi', t: 'Your 600 coins have zero expiry and will auto-redeem at Academic Year Start!' },
    ],
  },
];

export const notifLogs = [
  { id: 'NDG-9921', type: 'NUDGE', slot: '7:00 PM', channel: 'APP PUSH', to: 'Ananya Krishnan', msg: '7 PM Savings Nudge: Top up Aarav’s DPS fee vault in 1 tap via UPI.', at: '2026-12-09 19:00', status: 'DELIVERED' },
  { id: 'NDG-9922', type: 'NUDGE', slot: '8:00 PM', channel: 'APP PUSH', to: 'Rajesh Sharma', msg: '8 PM Goal Nudge: Priya’s vault is 59% complete — stay ahead of April academic start!', at: '2026-12-09 20:00', status: 'DELIVERED' },
  { id: 'NDG-9923', type: 'NUDGE', slot: '9:00 PM', channel: 'APP PUSH', to: 'Meena Pillai', msg: '9 PM Evening Nudge: Re-authorize your ₹99 monthly AutoPay mandate to keep vault active.', at: '2026-12-09 21:00', status: 'FAILED' },
  { id: 'SMS-9901', type: 'SMS', slot: 'Instant', channel: 'DLT SMS', to: '+91-98765-43210', msg: 'FeeVault Secure OTP: 482910. Do not share with anyone.', at: '2026-12-09 14:22', status: 'DELIVERED' },
  { id: 'SMS-9902', type: 'SMS', slot: 'Instant', channel: 'DLT SMS', to: '+91-98450-11223', msg: 'FeeVault: Paid Receipt generated for Ryan Public School disbursement UTR ICIC202611298842109.', at: '2026-12-09 11:02', status: 'DELIVERED' },
  { id: 'EML-9890', type: 'EMAIL', slot: 'Academic', channel: 'SMTP TLS', to: 'principal@dpsblr.edu.in', msg: 'FY 2026-27 Academic Start: Student Fee Roster (450 Students) for Confirmation', at: '2026-12-02 10:00', status: 'DELIVERED' },
  { id: 'EML-9891', type: 'EMAIL', slot: 'Billing', channel: 'SMTP TLS', to: 'ananya.k@gmail.com', msg: 'Tax Invoice INV-2612-0098 for FeeVault ₹99 Monthly Subscription (18% GST)', at: '2026-12-05 07:00', status: 'DELIVERED' },
];

export const auditLogs2 = [
  { id: 'AUD-5001', actor: 'Vikram Anand', role: 'SUPER_ADMIN', action: 'ESCROW_PAYMENT_RELEASED', entity: 'DSB-2026-04 (RPS-HYD-01)', ip: '103.45.12.89', ts: '2026-12-09 15:02', result: 'SUCCESS' },
  { id: 'AUD-5000', actor: 'Priti Kapoor', role: 'ADMIN_TEAM', action: 'DISCONTINUE_TC_VERIFIED', entity: 'DIS-300 (Priya Sharma)', ip: '103.45.12.90', ts: '2026-12-06 11:45', result: 'SUCCESS' },
  { id: 'AUD-4999', actor: 'Arun Sinha', role: 'ADMIN_TEAM', action: 'SUPPORT_CALL_LOGGED', entity: 'PAR003 (Meena Pillai)', ip: '103.45.12.92', ts: '2026-12-06 16:05', result: 'SUCCESS' },
  { id: 'AUD-4998', actor: 'Vikram Anand', role: 'SUPER_ADMIN', action: 'PARENT_ACCOUNT_BLOCKED', entity: 'PAR005 (Suresh Patel)', ip: '103.45.12.89', ts: '2026-11-30 09:42', result: 'SUCCESS' },
  { id: 'AUD-4997', actor: 'Deepa Nair', role: 'ADMIN_TEAM', action: 'SCHOOL_VERIFICATION_READY', entity: 'REQ-1043 (Baldwin High)', ip: '103.45.12.91', ts: '2026-12-05 16:00', result: 'SUCCESS' },
  { id: 'AUD-4996', actor: 'Arun Sinha', role: 'ADMIN_TEAM', action: 'ESCROW_RELEASE_ATTEMPT', entity: 'DSB-2026-01 (DPS-BLR-04)', ip: '103.45.12.92', ts: '2026-12-04 10:10', result: 'DENIED' },
  { id: 'AUD-4995', actor: 'Vikram Anand', role: 'SUPER_ADMIN', action: 'UNIQUE_CODE_CREATED', entity: 'SCH-KLR-001 (St. Marys)', ip: '103.45.12.89', ts: '2026-11-22 14:30', result: 'SUCCESS' },
  { id: 'AUD-4994', actor: 'Siddharth Menon', role: 'SUPER_ADMIN', action: 'DISCONTINUE_REFUND_CREDITED', entity: 'DIS-298 → PNB •••• 7712', ip: '103.45.12.88', ts: '2026-11-14 15:00', result: 'SUCCESS' },
];

export const reportCatalog = [
  { key: 'school', title: 'School-Wise Financial Report', desc: 'Unique codes, verified bank accounts, student count & total disbursed per school', rows: 128 },
  { key: 'parent', title: 'Parent-Wise Vault Ledger', desc: 'Parent KYC, kids enrolled, locked vault savings, coin balance & ₹99 plan status', rows: 12450 },
  { key: 'escrow', title: 'ICICI Escrow Vault Statement', desc: 'Daily pooled escrow inflows, direct school payouts, UTR references & closing balance', rows: 365 },
  { key: 'yearly', title: 'Yearly Collections & GST Register', desc: 'Academic year fee collections, ₹99 subscription revenue & 18% GST output summary', rows: 12 },
];
