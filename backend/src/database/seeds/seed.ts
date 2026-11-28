import { MongoClient, ObjectId } from 'mongodb';
import * as bcrypt from 'bcryptjs';

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://monganavishkumar_db_user:TSWOYeCkZEVwz2rR@cluster0.ub8t9ci.mongodb.net';
const DB_NAME = process.env.MONGODB_DBNAME || 'propio-connect';

async function seed() {
  console.log(`Connecting to MongoDB at ${MONGODB_URI}...`);
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  const db = client.db(DB_NAME);
  console.log(`Connected to database: ${DB_NAME}`);

  // Clear existing collections
  const collections = [
    'users',
    'organizations',
    'properties',
    'buildings',
    'units',
    'unitassignments',
    'leases',
    'rentschedules',
    'payments',
    'maintenances',
    'notifications',
  ];

  for (const col of collections) {
    try {
      await db.collection(col).deleteMany({});
      console.log(`Cleared collection: ${col}`);
    } catch {
      // ignore
    }
  }

  const hashedPassword = await bcrypt.hash('Password123!', 12);
  const now = new Date();

  // 1. CREATE USERS
  const ownerId = new ObjectId();
  const manager1Id = new ObjectId();
  const manager2Id = new ObjectId();
  const tenant1Id = new ObjectId();
  const tenant2Id = new ObjectId();
  const tenant3Id = new ObjectId();
  const tenant4Id = new ObjectId();
  const orgId = new ObjectId();

  const users = [
    {
      _id: ownerId,
      name: 'Elena Rostova',
      email: 'owner@proprio.com',
      password: hashedPassword,
      role: 'owner',
      phone: '+1 (415) 555-0100',
      bio: 'Principal Real Estate Investor & Portfolio Owner',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250',
      currentOrganizationId: orgId,
      emergencyContact: { name: 'Dmitri Rostov', phone: '+1 (415) 555-0101', relationship: 'Spouse' },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: manager1Id,
      name: 'Marcus Vance',
      email: 'manager1@proprio.com',
      password: hashedPassword,
      role: 'manager',
      phone: '+1 (415) 555-0120',
      bio: 'Senior Residential Property Manager, CPM certified',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250',
      currentOrganizationId: orgId,
      emergencyContact: { name: 'Laura Vance', phone: '+1 (415) 555-0122', relationship: 'Spouse' },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: manager2Id,
      name: 'Sarah Jenkins',
      email: 'manager2@proprio.com',
      password: hashedPassword,
      role: 'manager',
      phone: '+1 (415) 555-0130',
      bio: 'Facilities & Maintenance Supervisor',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250',
      currentOrganizationId: orgId,
      emergencyContact: { name: 'Paul Jenkins', phone: '+1 (415) 555-0132', relationship: 'Brother' },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: tenant1Id,
      name: 'David Miller',
      email: 'tenant1@proprio.com',
      password: hashedPassword,
      role: 'tenant',
      phone: '+1 (415) 555-0143',
      bio: 'Senior UX Designer at FinTech Corp',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250',
      currentOrganizationId: orgId,
      emergencyContact: { name: 'Emily Miller', phone: '+1 (415) 555-0144', relationship: 'Spouse' },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: tenant2Id,
      name: 'Sophia Chen',
      email: 'tenant2@proprio.com',
      password: hashedPassword,
      role: 'tenant',
      phone: '+1 (415) 555-0182',
      bio: 'Biotech Data Scientist at UCSF',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250',
      currentOrganizationId: orgId,
      emergencyContact: { name: 'Kevin Chen', phone: '+1 (415) 555-0189', relationship: 'Father' },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: tenant3Id,
      name: 'Liam Johnson',
      email: 'tenant3@proprio.com',
      password: hashedPassword,
      role: 'tenant',
      phone: '+1 (415) 555-0219',
      bio: 'Architectural Project Lead',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250',
      currentOrganizationId: orgId,
      emergencyContact: { name: 'Robert Johnson', phone: '+1 (415) 555-0220', relationship: 'Brother' },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: tenant4Id,
      name: 'Amara Patel',
      email: 'tenant4@proprio.com',
      password: hashedPassword,
      role: 'tenant',
      phone: '+1 (415) 555-0371',
      bio: 'Environmental Engineer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250',
      currentOrganizationId: orgId,
      emergencyContact: { name: 'Priya Patel', phone: '+1 (415) 555-0372', relationship: 'Mother' },
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  await db.collection('users').insertMany(users);
  console.log(`Inserted ${users.length} users`);

  // 2. CREATE ORGANIZATION
  const organization = {
    _id: orgId,
    name: 'Apex Property Group',
    slug: 'apex-properties',
    ownerId,
    members: [
      { user: ownerId, role: 'owner', joinedAt: now },
      { user: manager1Id, role: 'manager', joinedAt: now },
      { user: manager2Id, role: 'manager', joinedAt: now },
      { user: tenant1Id, role: 'tenant', joinedAt: now },
      { user: tenant2Id, role: 'tenant', joinedAt: now },
      { user: tenant3Id, role: 'tenant', joinedAt: now },
      { user: tenant4Id, role: 'tenant', joinedAt: now },
    ],
    createdAt: now,
    updatedAt: now,
  };
  await db.collection('organizations').insertOne(organization);
  console.log(`Created organization: ${organization.name}`);

  // 3. CREATE PROPERTIES
  const prop1Id = new ObjectId();
  const prop2Id = new ObjectId();

  const properties = [
    {
      _id: prop1Id,
      organizationId: orgId,
      ownerId,
      name: 'The Grandview Residences',
      address: '450 Grandview Ave',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94114',
      type: 'apartment',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000',
      ],
      description: 'Luxury high-rise community with panoramic views of San Francisco and modern amenities.',
      amenities: ['Rooftop Deck', 'Fitness Center', 'Secure Garage', 'EV Charging', 'Concierge'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: prop2Id,
      organizationId: orgId,
      ownerId,
      name: 'Mission Bay Lofts',
      address: '880 4th Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94158',
      type: 'condo',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000',
      ],
      description: 'Modern urban lofts situated in vibrant Mission Bay near transit, parks, and waterfront.',
      amenities: ['High Ceilings', 'In-unit Laundry', 'Bike Storage', 'Pet Friendly'],
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.collection('properties').insertMany(properties);
  console.log(`Inserted ${properties.length} properties`);

  // 4. CREATE BUILDINGS
  const bldg1Id = new ObjectId();
  const bldg2Id = new ObjectId();
  const bldg3Id = new ObjectId();

  const buildings = [
    {
      _id: bldg1Id,
      propertyId: prop1Id,
      name: 'Tower North',
      description: 'North residential tower with premium city vistas',
      totalFloors: 5,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: bldg2Id,
      propertyId: prop1Id,
      name: 'Tower South',
      description: 'South courtyard residential building',
      totalFloors: 4,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: bldg3Id,
      propertyId: prop2Id,
      name: 'Loft Building A',
      description: 'Historic warehouse converted modern lofts',
      totalFloors: 3,
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.collection('buildings').insertMany(buildings);
  console.log(`Inserted ${buildings.length} buildings`);

  // 5. CREATE UNITS
  const unit1Id = new ObjectId();
  const unit2Id = new ObjectId();
  const unit3Id = new ObjectId();
  const unit4Id = new ObjectId();
  const unit5Id = new ObjectId();
  const unit6Id = new ObjectId();
  const unit7Id = new ObjectId();
  const unit8Id = new ObjectId();

  const units = [
    {
      _id: unit1Id,
      propertyId: prop1Id,
      buildingId: bldg1Id,
      unitNumber: '101',
      floor: 1,
      bedrooms: 1,
      bathrooms: 1,
      squareFeet: 750,
      rentAmount: 2200,
      status: 'occupied',
      currentTenantId: tenant1Id,
      description: 'Spacious 1-bedroom with private terrace and hardwood floors.',
      amenities: ['Hardwood Floors', 'Dishwasher', 'Balcony'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: unit2Id,
      propertyId: prop1Id,
      buildingId: bldg1Id,
      unitNumber: '102',
      floor: 1,
      bedrooms: 2,
      bathrooms: 2,
      squareFeet: 1050,
      rentAmount: 3100,
      status: 'occupied',
      currentTenantId: tenant2Id,
      description: 'Corner 2-bedroom with dual en-suites and quartz kitchen island.',
      amenities: ['Walk-in Closet', 'Quartz Countertops', 'In-unit Laundry'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: unit3Id,
      propertyId: prop1Id,
      buildingId: bldg1Id,
      unitNumber: '201',
      floor: 2,
      bedrooms: 1,
      bathrooms: 1,
      squareFeet: 780,
      rentAmount: 2300,
      status: 'vacant',
      currentTenantId: null,
      description: 'Second-floor unit featuring south-facing sun exposure.',
      amenities: ['Balcony', 'Dishwasher'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: unit4Id,
      propertyId: prop1Id,
      buildingId: bldg1Id,
      unitNumber: '202',
      floor: 2,
      bedrooms: 3,
      bathrooms: 2,
      squareFeet: 1400,
      rentAmount: 3900,
      status: 'maintenance',
      currentTenantId: null,
      description: 'Undergoing kitchen cabinet and flooring refurbishment.',
      amenities: ['Master Suite', 'Fireplace'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: unit5Id,
      propertyId: prop1Id,
      buildingId: bldg2Id,
      unitNumber: 'S-101',
      floor: 1,
      bedrooms: 0,
      bathrooms: 1,
      squareFeet: 520,
      rentAmount: 1750,
      status: 'occupied',
      currentTenantId: tenant3Id,
      description: 'Cozy modern studio with smart space-saving layout.',
      amenities: ['Built-in Storage', 'Modern Appliances'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: unit6Id,
      propertyId: prop1Id,
      buildingId: bldg2Id,
      unitNumber: 'S-201',
      floor: 2,
      bedrooms: 2,
      bathrooms: 1.5,
      squareFeet: 920,
      rentAmount: 2700,
      status: 'occupied',
      currentTenantId: tenant4Id,
      description: 'Charming 2-bed flat overlooking interior landscaped garden.',
      amenities: ['Garden View', 'Wine Cooler'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: unit7Id,
      propertyId: prop1Id,
      buildingId: bldg2Id,
      unitNumber: 'S-202',
      floor: 2,
      bedrooms: 1,
      bathrooms: 1,
      squareFeet: 710,
      rentAmount: 2100,
      status: 'vacant',
      currentTenantId: null,
      description: 'Freshly repainted unit move-in ready.',
      amenities: ['Hardwood Floors'],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: unit8Id,
      propertyId: prop2Id,
      buildingId: bldg3Id,
      unitNumber: 'Loft 1A',
      floor: 1,
      bedrooms: 1,
      bathrooms: 1.5,
      squareFeet: 900,
      rentAmount: 2850,
      status: 'vacant',
      currentTenantId: null,
      description: 'Dramatic double-height industrial loft with exposed brick.',
      amenities: ['Exposed Brick', 'Soaring Ceilings'],
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.collection('units').insertMany(units);
  console.log(`Inserted ${units.length} units`);

  // 6. CREATE UNIT ASSIGNMENTS
  const assignments = [
    {
      tenantId: tenant1Id,
      unitId: unit1Id,
      propertyId: prop1Id,
      startDate: new Date('2026-01-01'),
      endDate: null,
      status: 'active',
      notes: 'Initial lease assignment',
      createdAt: now,
      updatedAt: now,
    },
    {
      tenantId: tenant2Id,
      unitId: unit2Id,
      propertyId: prop1Id,
      startDate: new Date('2026-02-01'),
      endDate: null,
      status: 'active',
      notes: 'Moved into 2-bedroom suite',
      createdAt: now,
      updatedAt: now,
    },
    {
      tenantId: tenant3Id,
      unitId: unit5Id,
      propertyId: prop1Id,
      startDate: new Date('2025-11-01'),
      endDate: null,
      status: 'active',
      notes: 'Studio resident',
      createdAt: now,
      updatedAt: now,
    },
    {
      tenantId: tenant4Id,
      unitId: unit6Id,
      propertyId: prop1Id,
      startDate: new Date('2025-12-01'),
      endDate: null,
      status: 'active',
      notes: 'Moved in late last year',
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.collection('unitassignments').insertMany(assignments);

  // 7. CREATE LEASES
  const lease1Id = new ObjectId();
  const lease2Id = new ObjectId();
  const lease3Id = new ObjectId();
  const lease4Id = new ObjectId();

  const leases = [
    {
      _id: lease1Id,
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit1Id,
      tenantId: tenant1Id,
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      monthlyRent: 2200,
      securityDeposit: 2200,
      status: 'active',
      documents: [
        {
          name: 'Grandview_Unit101_ExecutedLease.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          uploadedAt: new Date('2026-01-01'),
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: lease2Id,
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit2Id,
      tenantId: tenant2Id,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2027-01-31'),
      monthlyRent: 3100,
      securityDeposit: 3100,
      status: 'active',
      documents: [
        {
          name: 'Grandview_Unit102_ExecutedLease.pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          uploadedAt: new Date('2026-02-01'),
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: lease3Id,
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit5Id,
      tenantId: tenant3Id,
      startDate: new Date('2025-11-01'),
      endDate: new Date('2026-10-31'), // expiring soon!
      monthlyRent: 1750,
      securityDeposit: 1750,
      status: 'active',
      documents: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: lease4Id,
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit6Id,
      tenantId: tenant4Id,
      startDate: new Date('2025-12-01'),
      endDate: new Date('2026-11-30'),
      monthlyRent: 2700,
      securityDeposit: 2700,
      status: 'active',
      documents: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.collection('leases').insertMany(leases);
  console.log(`Inserted ${leases.length} active leases`);

  // 8. RENT SCHEDULES & PAYMENTS
  const sched1Id = new ObjectId();
  const sched2Id = new ObjectId();
  const sched3Id = new ObjectId();
  const sched4Id = new ObjectId();

  const rentSchedules = [
    {
      _id: sched1Id,
      organizationId: orgId,
      leaseId: lease1Id,
      tenantId: tenant1Id,
      unitId: unit1Id,
      propertyId: prop1Id,
      dueDate: new Date('2026-09-01'),
      amount: 2200,
      status: 'paid',
      period: '2026-09',
      paidAt: new Date('2026-09-02'),
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: sched2Id,
      organizationId: orgId,
      leaseId: lease2Id,
      tenantId: tenant2Id,
      unitId: unit2Id,
      propertyId: prop1Id,
      dueDate: new Date('2026-09-01'),
      amount: 3100,
      status: 'paid',
      period: '2026-09',
      paidAt: new Date('2026-09-01'),
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: sched3Id,
      organizationId: orgId,
      leaseId: lease3Id,
      tenantId: tenant3Id,
      unitId: unit5Id,
      propertyId: prop1Id,
      dueDate: new Date('2026-09-01'),
      amount: 1750,
      status: 'pending',
      period: '2026-09',
      paidAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: sched4Id,
      organizationId: orgId,
      leaseId: lease4Id,
      tenantId: tenant4Id,
      unitId: unit6Id,
      propertyId: prop1Id,
      dueDate: new Date('2026-08-01'),
      amount: 2700,
      status: 'overdue',
      period: '2026-08',
      paidAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.collection('rentschedules').insertMany(rentSchedules);

  const payments = [
    {
      organizationId: orgId,
      rentScheduleId: sched1Id,
      propertyId: prop1Id,
      unitId: unit1Id,
      tenantId: tenant1Id,
      amount: 2200,
      paidDate: new Date('2026-09-02'),
      status: 'paid',
      method: 'stripe',
      transactionId: 'pi_3MtwBwLkdIwHu7ix28a3tq50',
      stripeSessionId: 'cs_test_b1K7e...sim',
      notes: 'Paid via Stripe test mode simulation',
      createdAt: now,
      updatedAt: now,
    },
    {
      organizationId: orgId,
      rentScheduleId: sched2Id,
      propertyId: prop1Id,
      unitId: unit2Id,
      tenantId: tenant2Id,
      amount: 3100,
      paidDate: new Date('2026-09-01'),
      status: 'paid',
      method: 'bank_transfer',
      transactionId: 'ACH-889102-CA',
      stripeSessionId: null,
      notes: 'Automated ACH recurring transfer',
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.collection('payments').insertMany(payments);
  console.log(`Inserted rent schedules and payment records`);

  // 9. MAINTENANCE REQUESTS
  const maintenances = [
    {
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit1Id,
      tenantId: tenant1Id,
      title: 'Kitchen sink pipe dripping',
      description: 'Slow continuous drip under the primary kitchen sink basin.',
      category: 'plumbing',
      priority: 'high',
      status: 'in_progress',
      assignedManagerId: manager1Id,
      images: [
        'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600',
      ],
      internalNotes: [
        {
          authorId: manager1Id,
          authorName: 'Marcus Vance',
          text: 'Plumbing vendor scheduled for Thursday 10:00 AM.',
          createdAt: new Date('2026-09-20'),
        },
      ],
      completedAt: null,
      createdAt: new Date('2026-09-18'),
      updatedAt: now,
    },
    {
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit2Id,
      tenantId: tenant2Id,
      title: 'HVAC cooling cycle intermittent',
      description: 'Thermostat displays error code E4 and AC cycles off after 15 minutes.',
      category: 'hvac',
      priority: 'urgent',
      status: 'assigned',
      assignedManagerId: manager2Id,
      images: [],
      internalNotes: [
        {
          authorId: manager2Id,
          authorName: 'Sarah Jenkins',
          text: 'Diagnosing capacitor or sensor issue with Carrier support.',
          createdAt: new Date('2026-09-23'),
        },
      ],
      completedAt: null,
      createdAt: new Date('2026-09-22'),
      updatedAt: now,
    },
    {
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit5Id,
      tenantId: tenant3Id,
      title: 'Smoke detector chirp sound',
      description: 'Ceiling detector chirping every 30 seconds.',
      category: 'electrical',
      priority: 'low',
      status: 'open',
      assignedManagerId: null,
      images: [],
      internalNotes: [],
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      organizationId: orgId,
      propertyId: prop1Id,
      unitId: unit6Id,
      tenantId: tenant4Id,
      title: 'Balcony slider lock loose',
      description: 'Sliding glass door lock latch was wobbling and misaligned.',
      category: 'structural',
      priority: 'medium',
      status: 'completed',
      assignedManagerId: manager1Id,
      images: [],
      internalNotes: [
        {
          authorId: manager1Id,
          authorName: 'Marcus Vance',
          text: 'Tightened strike plate screws and lubricated track.',
          createdAt: new Date('2026-09-15'),
        },
      ],
      completedAt: new Date('2026-09-16'),
      createdAt: new Date('2026-09-14'),
      updatedAt: new Date('2026-09-16'),
    },
  ];
  await db.collection('maintenances').insertMany(maintenances);
  console.log(`Inserted ${maintenances.length} maintenance requests`);

  // 10. NOTIFICATIONS
  const notifications = [
    {
      userId: tenant3Id,
      organizationId: orgId,
      type: 'rent_due',
      channel: 'in_app',
      title: 'Rent Due for 2026-09',
      message: 'Your monthly rent of $1,750 for Tower South S-101 is due.',
      read: false,
      deliveryStatus: 'sent',
      retryCount: 0,
      metadata: { period: '2026-09', amount: 1750 },
      createdAt: new Date('2026-09-01'),
      updatedAt: new Date('2026-09-01'),
    },
    {
      userId: tenant1Id,
      organizationId: orgId,
      type: 'payment_received',
      channel: 'in_app',
      title: 'Payment Received: $2,200',
      message: 'Thank you! Your payment of $2,200 has been processed successfully.',
      read: true,
      deliveryStatus: 'sent',
      retryCount: 0,
      metadata: { amount: 2200 },
      createdAt: new Date('2026-09-02'),
      updatedAt: new Date('2026-09-02'),
    },
    {
      userId: tenant2Id,
      organizationId: orgId,
      type: 'maintenance_update',
      channel: 'in_app',
      title: 'Maintenance Update: ASSIGNED',
      message: 'Your ticket "HVAC cooling cycle intermittent" has been assigned to Sarah Jenkins.',
      read: false,
      deliveryStatus: 'sent',
      retryCount: 0,
      metadata: { status: 'assigned' },
      createdAt: new Date('2026-09-23'),
      updatedAt: new Date('2026-09-23'),
    },
    {
      userId: tenant3Id,
      organizationId: orgId,
      type: 'lease_expiry',
      channel: 'in_app',
      title: 'Lease Expiring in 45 Days',
      message: 'Your lease for Tower South S-101 is set to expire on October 31, 2026.',
      read: false,
      deliveryStatus: 'sent',
      retryCount: 0,
      metadata: { leaseId: String(lease3Id) },
      createdAt: new Date('2026-09-15'),
      updatedAt: new Date('2026-09-15'),
    },
  ];
  await db.collection('notifications').insertMany(notifications);
  console.log(`Inserted ${notifications.length} notifications`);

  await client.close();
  console.log('✅ Database seeding successfully completed!');
}

seed().catch((err) => {
  console.error('Error during seeding:', err);
  process.exit(1);
});
