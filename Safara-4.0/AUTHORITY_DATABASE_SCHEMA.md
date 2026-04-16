/**
 * Authority Database Schema
 * 
 * This is a separate database schema for the Authority web application.
 * It contains data synced from the Tourist Database plus Authority-specific entities.
 * 
 * Location: apps/authority/prisma/schema.prisma (to be created)
 */

generator client {
  provider = "prisma-client-js"
  engineType = "binary"
}

datasource db {
  provider = "sqlite"
  url      = "file:./authority.db"
}

// ============ Synced Tourist Data ============

/**
 * Tourist - Replicated from Tourist DB
 * Contains minimal tourist information needed by authority
 */
model SyncedTourist {
  id              String   @id @default(uuid())
  touristUserId   String   @unique  // Reference to Tourist DB user
  
  // Personal Info
  email           String?
  phone           String
  
  // Profile
  personalIdCount Int      @default(0)
  activeTripsCount Int     @default(0)
  
  // Tracking
  lastSyncedAt    DateTime @default(now())
  syncStatus      String   @default("ACTIVE")  // ACTIVE, INACTIVE, FLAGGED
  
  // Relations
  personalIds     SyncedPersonalId[]
  trips           SyncedTouristTrip[]
  incidents       Incident[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([syncStatus])
}

/**
 * Synced Personal ID - Replicated from Tourist DB
 */
model SyncedPersonalId {
  id              String   @id @default(uuid())
  touristId       String
  tourist         SyncedTourist @relation(fields: [touristId], references: [id], onDelete: Cascade)
  
  touristPidId    String   @unique  // Reference to Tourist DB PID
  
  fullName        String
  mobile          String
  email           String
  documentType    String?
  documentNumber  String?  @unique
  nationality     String?
  personalId      String?  @unique
  
  status          String   @default("VERIFIED")  // PENDING, VERIFIED, REJECTED
  verifiedAt      DateTime?
  verifiedBy      String?
  
  lastSyncedAt    DateTime @default(now())
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  trips           SyncedTouristTrip[]
  
  @@index([personalId])
  @@index([status])
}

/**
 * Synced Tourist Trip - Replicated from Tourist DB
 */
model SyncedTouristTrip {
  id              String   @id @default(uuid())
  
  touristId       String
  tourist         SyncedTourist @relation(fields: [touristId], references: [id], onDelete: Cascade)
  pidId           String
  personalId      SyncedPersonalId @relation(fields: [pidId], references: [id], onDelete: Cascade)
  
  touristTripId   String   @unique  // Reference to Tourist DB trip
  
  destination     String?
  title           String?
  startDate       DateTime
  endDate         DateTime
  
  groupSize       String?
  safetyPriority  String?
  budget          Float?
  
  status          String   @default("SCHEDULED")  // SCHEDULED, ACTIVE, COMPLETED, CANCELLED
  
  // Real-time Tracking
  currentLocation String?  // JSON {lat, lng, timestamp}
  isTracking      Boolean  @default(false)
  lastLocationUpdate DateTime?
  
  // Safety Info
  riskLevel       String   @default("LOW")  // LOW, MEDIUM, HIGH
  riskFactors     String?  // JSON array of flags
  
  lastSyncedAt    DateTime @default(now())
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  incidents       Incident[]
  activities      TripActivity[]
  
  @@index([status])
  @@index([destination])
  @@index([createdAt])
}

// ============ Authority-Specific Entities ============

/**
 * Incident (SOS Events)
 * Maps from Tourist DB SOS Emergency
 */
model Incident {
  id              String   @id @default(uuid())
  
  touristSosId    String   @unique  // Reference to Tourist DB SOS
  touristId       String
  tourist         SyncedTourist @relation(fields: [touristId], references: [id], onDelete: Cascade)
  tripId          String?
  trip            SyncedTouristTrip? @relation(fields: [tripId], references: [id], onDelete: SetNull)
  
  // Location
  locationLat     Float?
  locationLng     Float?
  locationAccuracy Float?
  mapUrl          String?  // Generated map link
  
  // Contact Info
  touristPhone    String
  touristEmail    String?
  
  // Incident Details
  description     String?
  sosType         String   // MANUAL, VOICE, AUTO_DETECTION
  severity        String   // LOW, MEDIUM, HIGH, CRITICAL
  
  // Media
  audioUrl        String?
  photoUrls       String?  // JSON array
  
  // Status & Response
  status          String   @default("ACTIVE")  // ACTIVE, ESCALATED, RESOLVED, DISMISSED
  priority        String   @default("HIGH")    // LOW, MEDIUM, HIGH, URGENT
  
  assignedTo      String?  // Staff member ID
  assignedAt      DateTime?
  
  // Timeline
  createdAt       DateTime @default(now())
  escalatedAt     DateTime?
  resolvedAt      DateTime?
  
  // Response Log
  responses       IncidentResponse[]
  
  @@index([status])
  @@index([severity])
  @@index([createdAt])
  @@index([touristId])
}

/**
 * Incident Response - Track all responses to an incident
 */
model IncidentResponse {
  id              String   @id @default(uuid())
  incidentId      String
  incident        Incident @relation(fields: [incidentId], references: [id], onDelete: Cascade)
  
  responderType   String   // STAFF, POLICE, AMBULANCE, FIRE, OTHER
  responderName   String
  responderPhone  String?
  responderAgency String?
  
  actionTaken     String?
  status          String   @default("ACKNOWLEDGED")  // ACKNOWLEDGED, EN_ROUTE, ON_SCENE, COMPLETED
  
  notes           String?
  timestamp       DateTime @default(now())
  
  @@index([incidentId])
}

/**
 * Trip Activity Log - Real-time updates from tourist trips
 */
model TripActivity {
  id              String   @id @default(uuid())
  tripId          String
  trip            SyncedTouristTrip @relation(fields: [tripId], references: [id], onDelete: Cascade)
  
  eventType       String   // TRIP_START, LOCATION_UPDATE, ZONE_ENTRY, ZONE_EXIT, TRIP_END, WARNING, ALERT
  
  locationLat     Float?
  locationLng     Float?
  locationName    String?
  
  zoneId          String?
  zone            SafetyZone? @relation(fields: [zoneId], references: [id], onDelete: SetNull)
  
  riskLevel       String?  // LOW, MEDIUM, HIGH
  eventDetails    String?  // JSON with event-specific data
  
  createdAt       DateTime @default(now())
  
  @@index([tripId])
  @@index([eventType])
  @@index([createdAt])
}

/**
 * Safety Zones - Predefined geographic zones with risk levels
 */
model SafetyZone {
  id              String   @id @default(uuid())
  
  name            String   @unique
  description     String?
  
  // Geographic boundaries
  centerLat       Float
  centerLng       Float
  radiusKm        Float?
  
  // Polygon boundaries (for complex shapes)
  polygonCoords   String?  // JSON array of {lat, lng}
  
  riskLevel       String   @default("LOW")  // LOW, MEDIUM, HIGH, CRITICAL
  riskFactors     String?  // JSON array: ["crime", "weather", "political"]
  
  // Status
  isActive        Boolean  @default(true)
  isPublic        Boolean  @default(true)
  
  // Alerts & Rules
  notifyOnEntry   Boolean  @default(false)
  notifyOnExit    Boolean  @default(false)
  restrictTravel  Boolean  @default(false)
  
  metadata        String?  // Additional JSON data
  
  activities      TripActivity[]
  zoneAlerts      ZoneAlert[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([riskLevel])
  @@index([isActive])
}

/**
 * Zone Alert - Alert issued for a safety zone
 */
model ZoneAlert {
  id              String   @id @default(uuid())
  zoneId          String
  zone            SafetyZone @relation(fields: [zoneId], references: [id], onDelete: Cascade)
  
  title           String
  description     String?
  severity        String   // WARNING, ALERT, CRITICAL
  
  affectedTourists String? // JSON array of tourist IDs (for targeted alerts)
  
  isActive        Boolean  @default(true)
  expiresAt       DateTime?
  
  issuedBy        String?
  issuedAt        DateTime @default(now())
  
  @@index([zoneId])
  @@index([severity])
}

/**
 * Community Alert - Alerts shared with community (tourists & authorities)
 */
model CommunityAlert {
  id              String   @id @default(uuid())
  
  title           String
  content         String
  category        String   // TRAVEL_ALERT, WEATHER, INCIDENT, EVENT, NEWS
  severity        String   @default("LOW")  // LOW, MEDIUM, HIGH, CRITICAL
  
  locationName    String?
  locationLat     Float?
  locationLng     Float?
  
  source          String?  // Authority department, news agency, etc.
  sourceUrl       String?
  
  isPublic        Boolean  @default(true)
  visibleToTourists Boolean @default(true)
  
  createdAt       DateTime @default(now())
  expiresAt       DateTime?
  
  @@index([category])
  @@index([severity])
  @@index([createdAt])
}

// ============ Authority Staff & Management ============

/**
 * Authority Staff Member
 */
model StaffMember {
  id              String   @id @default(uuid())
  
  // Auth
  email           String   @unique
  passwordHash    String?
  phone           String   @unique
  
  // Profile
  fullName        String
  role            String   // ADMIN, DISPATCHER, RESPONDER, ANALYST
  department      String?  // Police, Fire, Ambulance, Civil, etc.
  badgeNumber     String?  @unique
  
  // Status
  isActive        Boolean  @default(true)
  lastLogin       DateTime?
  
  // Permissions
  canViewAllIncidents Boolean @default(false)
  canAssignIncidents  Boolean @default(false)
  canCreateAlerts     Boolean @default(false)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([role])
  @@index([isActive])
}

/**
 * Audit Log - Track all important actions
 */
model AuditLog {
  id              String   @id @default(uuid())
  
  entityType      String   // INCIDENT, ALERT, ZONE, SYNC, etc.
  entityId        String
  action          String   // CREATE, UPDATE, DELETE, VIEW, EXPORT
  
  staffMemberId   String?
  staffName       String?
  
  changes         String?  // JSON of what changed
  reason          String?
  
  createdAt       DateTime @default(now())
  
  @@index([entityType])
  @@index([createdAt])
}

/**
 * Statistics & Metrics
 */
model Metric {
  id              String   @id @default(uuid())
  
  metricType      String   // INCIDENT_COUNT, ACTIVE_TOURISTS, ZONE_VIOLATIONS, etc.
  metricValue     Int
  metricDate      DateTime
  
  metadata        String?  // JSON with additional context
  
  createdAt       DateTime @default(now())
  
  @@index([metricType])
  @@index([metricDate])
}
