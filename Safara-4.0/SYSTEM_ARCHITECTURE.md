# SAFARA - Smart Tourism and Safety Platform
## Complete System Architecture & Database Design

---

## Table of Contents
1. System Overview
2. Feature Analysis
3. Database Architecture
4. Data Synchronization
5. Real-time Communication
6. Implementation Guide

---

## 1. System Overview

### Architecture Overview
```
┌─────────────────────────────────────────────────────────────────┐
│                       SAFARA Platform                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │ Tourist App      │              │ Authority Web    │        │
│  │ (React Native)   │ ◄───────────► │ (React.js)       │        │
│  │                  │   WebSocket   │                  │        │
│  │ - PID Creation   │   REST API    │ - Dashboard      │        │
│  │ - Trip Planning  │   Real-time   │ - SOS Response   │        │
│  │ - SOS Alert      │   Sync        │ - Analytics      │        │
│  │ - Location Track │               │ - Zone Mgmt      │        │
│  └────────┬─────────┘               └────────┬─────────┘        │
│           │                                  │                   │
│           └──────────────┬───────────────────┘                   │
│                          │                                       │
│           ┌──────────────▼───────────────────┐                  │
│           │    Backend API Server            │                  │
│           │    (Node.js + Express)           │                  │
│           │                                  │                  │
│           │  - SOS Service                   │                  │
│           │  - PID Service                   │                  │
│           │  - Trip Service                  │                  │
│           │  - Data Sync Service             │                  │
│           │  - WebSocket Server              │                  │
│           └──────────────┬───────────────────┘                  │
│                          │                                       │
│        ┌─────────────────┼─────────────────┐                    │
│        │                 │                 │                    │
│  ┌─────▼──────┐  ┌──────▼───────┐  ┌──────▼───────┐            │
│  │ Tourist DB │  │ Authority DB  │  │ Cache (Redis)│            │
│  │            │  │               │  │              │            │
│  │ - Users    │  │ - Incidents   │  │ - Sessions   │            │
│  │ - PID      │  │ - SOS Logs    │  │ - Real-time  │            │
│  │ - Trips    │  │ - Zones       │  │   Events     │            │
│  │ - SOS      │  │ - Staff       │  │              │            │
│  │ - Docs     │  │ - Alerts      │  │              │            │
│  └────────────┘  └────────────────┘  └──────────────┘            │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ External Services Integration                           │   │
│  │ - FCM/Push Notifications                               │   │
│  │ - SMS Service (Twilio)                                │   │
│  │ - Cloud Storage (Cloudinary)                          │   │
│  │ - Maps API (Google Maps)                              │   │
│  │ - AI/ML Services                                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Feature Analysis

### 2.1 Tourist App (Safara-RN) Features

#### Authentication & Identity
- **Phone/Email OTP Authentication** - Secure login without password
- **Personal ID (PID) Creation** - Create official tourist identity
  - Document upload (Passport, Aadhaar, License)
  - Document verification (Auto + Manual)
  - Digital identity card generation
  - Status tracking (Pending → Verified)

#### Trip Management
- **AI Trip Planner** - Generate personalized itineraries
- **Trip Creation** - Create trips with detailed information
  - Destination, dates, budget, group size
  - Safety priority selection
  - Travel pace preference
  - Budget range selection
- **Trip Status Tracking** - Monitor trip progress
  - Scheduled → Active → Completed/Cancelled

#### Safety Features
- **SOS Emergency Alert**
  - Manual trigger (red button)
  - Voice activation ("Hey Safara, SOS!")
  - Auto-detection (fall, impact, unusual acceleration)
  - Audio recording capture
  - Photo capture
  - Location sharing (with accuracy)
  - Direct notification to emergency contacts
  - Automatic escalation to authorities
  
- **Emergency Contacts Management**
  - Add/edit/delete emergency contacts
  - Set notification preferences
  - Relationship tracking (Family, Friend, etc.)
  - Batch notification capability

- **Live Location Sharing**
  - Real-time location updates to authority
  - Location history tracking
  - Offline location caching
  - Battery optimization

- **Personal Safety Mode** (Personalsafety.tsx)
  - Periodic check-ins
  - Panic button integration
  - Trusted contact verification

#### Community & Social
- **Community Hub** - Share experiences with other tourists
- **Family Circle** - Group family members for shared tracking
- **Leaderboard** - Gamification of safe travel
- **Feedback Hub** - Rate and review experiences
- **Chatbot** - 24/7 AI-powered assistance

#### Utility Features
- **Document Storage** - Secure document management
- **Offline Maps** - Download maps for offline navigation
- **Language Selector** - Multi-language support
- **Direct ID Quick** - Quick ID verification process

### 2.2 Authority Web App Features

#### Dashboard & Analytics
- **Real-time Dashboard**
  - Active incidents count
  - Tourists being tracked
  - Zone violations
  - Response metrics
  
- **Analytics**
  - Incident trends
  - Most dangerous areas
  - Response time statistics
  - Tourist demographics
  - Peak travel times

#### Incident Management
- **Incident (SOS) Tracking**
  - Receive SOS alerts in real-time
  - Map visualization of incidents
  - Incident status management
  - Multi-channel assignment (Police, Ambulance, Fire)
  - Response time tracking
  - Incident history

#### Tourist Management
- **Tourist Registry**
  - View all registered tourists
  - Search by PID, destination, or dates
  - Active trip monitoring
  - Historical trip data
  - Document verification status

#### Geospatial Management
- **Safety Zones**
  - Create danger zones (polygon/circle)
  - Set risk levels (Low/Medium/High/Critical)
  - Define risk factors (crime, weather, political)
  - Configure alerts (entry/exit)
  - Restrict travel if needed
  - Real-time zone violation tracking

- **Zone Alerts**
  - Create targeted alerts for specific zones
  - Notify tourists in/near zone
  - Set expiration dates
  - Broadcast emergency alerts

#### Emergency Response (EFIR)
- **Event/Fire/Incident Response**
  - Incident type classification
  - Resource allocation
  - Response coordination
  - Multi-agency communication
  - Status updates

#### System Management
- **Settings & Configuration**
  - Staff management
  - Permission control
  - Alert templates
  - Zone definitions
  - API settings

---

## 3. Database Architecture

### 3.1 Separate Database Approach

**Rationale:**
- **Performance**: Separate databases optimize query patterns for each system
- **Scalability**: Each system scales independently
- **Security**: Authority data is isolated from tourist data
- **Resilience**: One system's database issues don't affect the other
- **Compliance**: Easier to meet different compliance requirements

### 3.2 Tourist Database (Main Backend DB)

**Tables:**
```
User
├── Sessions
├── OtpRequest
├── EmergencyContact
├── SafetySettings
├── OfflineMapRegion
├── UserDoc
│
PersonalIdApplication
├── document_uploads (implied)
│
TouristTrip
├── TripActivityLog
│
SOSEmergency
├── SOSResponse
│
DataSyncLog
│
CommunityAlert
├── Feedback
```

**Key Features:**
- User management and authentication
- PID applications with document verification
- Trip planning and tracking
- SOS emergency records
- Data sync tracking
- Community features

### 3.3 Authority Database (Separate Instance)

**Tables:**
```
StaffMember
│
SyncedTourist
├── SyncedPersonalId
├── SyncedTouristTrip
│   ├── TripActivity
│   └── Incident
│       └── IncidentResponse
│
SafetyZone
├── ZoneAlert
│
CommunityAlert

AuditLog
Metric
```

**Key Features:**
- Replicated tourist data (read-only or cached)
- Incident management (SOS events)
- Safety zone management
- Trip activity logs
- Staff management
- Audit trail
- Metrics and analytics

---

## 4. Data Synchronization

### 4.1 Sync Flow

```
┌──────────────────────┐
│   Tourist Creates    │
│   Personal ID / Trip │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────────────┐
│  DataSyncService.syncToAuthority()   │
├──────────────────────────────────────┤
│ 1. Fetch entity from Tourist DB      │
│ 2. Transform to Authority schema     │
│ 3. POST to Authority API             │
│ 4. Log sync attempt                  │
│ 5. Retry on failure (3 attempts)     │
└──────────┬───────────────────────────┘
           │
           ├─────────────────────────┐
           │                         │
           ▼                         ▼
      ┌─────────┐            ┌──────────┐
      │ SUCCESS │            │ FAILURE  │
      ├─────────┤            ├──────────┤
      │ - Mark  │            │ - Log    │
      │   as    │            │   error  │
      │   synced│            │ - Queue  │
      │ - Store │            │   retry  │
      │   auth  │            │ - Alert  │
      │   ID    │            │   ops    │
      └─────────┘            └──────────┘
```

### 4.2 Real-time Sync (During Active Trip)

**Trip Activity Updates:**
```
Tourist App                  Backend API           Authority DB
     │                          │                       │
     │ (Location Update)        │                       │
     ├─────────────────────────►│                       │
     │                          │                       │
     │                          │ (Create Activity Log) │
     │                          ├──────────────────────►│
     │                          │                       │
     │                          │ (WebSocket Event)     │
     │                          ├──────────────────────►│
     │                          │                       │
     │                          │ (Update UI)           │
     │ ◄──────────────────────────────────────────────┤
     │
```

### 4.3 SOS Sync (Immediate Priority)

**SOS Emergency Flow:**
```
Tourist Triggers SOS
        │
        ▼
┌─────────────────────────────────┐
│ Create SOS Record in Tourist DB │
│ - Capture location, audio, photo│
│ - Record timestamp              │
└──────────────────┬──────────────┘
                   │
         ┌─────────┴─────────┐
         │                   │
         ▼                   ▼
  ┌────────────────┐  ┌──────────────────┐
  │ Notify         │  │ Sync to Authority│
  │ Emergency      │  │ - POST incident  │
  │ Contacts       │  │ - WebSocket emit │
  │ (SMS/Push)     │  │ - Real-time map  │
  └────────────────┘  └──────────────────┘
         │                   │
         └─────────┬─────────┘
                   │
                   ▼
         ┌──────────────────┐
         │ Authority Sees   │
         │ Incident on Map  │
         │ & Dashboard      │
         └──────────────────┘
```

### 4.4 Sync Log Tracking

**DataSyncLog Table:**
```sql
CREATE TABLE DataSyncLog {
  id: UUID
  entityType: 'PID' | 'TRIP' | 'SOS' | 'ACTIVITY'
  entityId: String
  syncType: 'CREATE' | 'UPDATE' | 'DELETE'
  
  status: 'PENDING' | 'COMPLETED' | 'FAILED'
  touristDBId: String (source ID)
  authorityDBId: String (replicated ID)
  
  payload: JSON (data sent)
  response: JSON (response received)
  errorMessage: String (if failed)
  
  createdAt: DateTime
  completedAt: DateTime
  retryCount: Int (max 3)
  
  Indexes: entityType, status, createdAt
}
```

**Retry Strategy:**
- Exponential backoff: 5s → 25s → 125s
- Max 3 retries
- Failed syncs logged for manual review
- Alert ops team on repeated failures

---

## 5. Real-time Communication

### 5.1 WebSocket Events

**From Tourist to Authority:**
```javascript
// SOS Created
socket.emit('sos-created', {
  sosId,
  touristId,
  location: {lat, lng, accuracy},
  severity,
  contact: {phone, email},
  emergencyContacts: [...],
  timestamp
});

// Trip Started
socket.emit('trip-started', {
  tripId,
  touristId,
  destination,
  startDate,
  timestamp
});

// Location Update (periodic)
socket.emit('location-update', {
  tripId,
  lat,
  lng,
  accuracy,
  timestamp
});

// Zone Violation
socket.emit('zone-violation', {
  tripId,
  zoneId,
  zoneName,
  riskLevel,
  action: 'ENTRY' | 'EXIT'
});
```

**From Authority to Tourist:**
```javascript
// Alert Broadcast
socket.emit('alert', {
  alertId,
  title,
  description,
  severity,
  affectedZones: [...]
});

// SOS Acknowledged
socket.emit('sos-acknowledged', {
  sosId,
  responderName,
  responderPhone,
  status
});
```

### 5.2 Push Notifications

**Emergency Contact Alert:**
```json
{
  "title": "SOS Alert",
  "body": "Tourist [Name] triggered SOS at [Location]",
  "data": {
    "sosId": "...",
    "touristName": "...",
    "location": {lat, lng},
    "actionUrl": "safara://sos/{sosId}"
  }
}
```

**Authority Alert:**
```json
{
  "title": "New Incident",
  "body": "Critical SOS near [Zone Name]",
  "data": {
    "incidentId": "...",
    "severity": "CRITICAL",
    "actionUrl": "authority://incident/{incidentId}"
  }
}
```

---

## 6. Implementation Guide

### 6.1 Setting Up Tourist Database

**Step 1: Update Prisma Schema**
```bash
# The schema has been updated with:
# - SOSEmergency model
# - SOSResponse model
# - TripActivityLog model
# - DataSyncLog model
# - Enhanced TouristTrip model
```

**Step 2: Create Migration**
```bash
cd apps/backend
npx prisma migrate dev --name add_sos_and_sync_tables
```

**Step 3: Generate Prisma Client**
```bash
npx prisma generate
```

### 6.2 Setting Up Authority Database

**Step 1: Create Authority Prisma Schema**
```bash
# Create: apps/authority/prisma/schema.prisma
# Copy the schema from AUTHORITY_DATABASE_SCHEMA.md
```

**Step 2: Initialize Authority Database**
```bash
cd apps/authority
npm install @prisma/client
npx prisma init
npx prisma migrate dev --name init
```

### 6.3 Implementing Data Sync Service

**Step 1: Initialize in Backend**
```typescript
// In apps/backend/src/app.ts
import { initializeDataSyncService } from './libs/dataSync.service.js';

const syncService = initializeDataSyncService({
  baseUrl: process.env.AUTHORITY_API_URL || 'http://localhost:3001',
  apiKey: process.env.AUTHORITY_API_KEY,
  timeout: 30000,
});
```

**Step 2: Integrate with PID Service**
```typescript
// In apps/backend/src/modules/pid/pid.controller.ts
import { getDataSyncService } from '../../libs/dataSync.service.js';

// After creating PID:
const syncService = getDataSyncService();
await syncService.syncPersonalIdToAuthority(pidApplicationId);
```

**Step 3: Integrate with Trip Service**
```typescript
// In apps/backend/src/modules/tourist/tourist.controller.ts

// After creating trip:
await syncService.syncTouristTripToAuthority(tripId);

// When trip starts:
await logTripActivity(tripId, 'TRIP_START', location);

// Periodic location updates:
await logTripActivity(tripId, 'LOCATION_UPDATE', location);
```

### 6.4 Integrating SOS Service

**Step 1: Update Routes**
```typescript
// In apps/backend/src/routes/index.ts
import { router as sos } from '../modules/sos/sos.routes.js';
router.use('/v1/sos', sos);
```

**Step 2: Call from Tourist App**
```typescript
// In Safara-RN/components/screens/SOSEmergency.tsx

const triggerSOS = async (sosData) => {
  const response = await fetch(`${API_BASE}/v1/sos/emergency`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: user.id,
      tripId: currentTrip?.tid,
      description: sosData.description,
      sosType: 'MANUAL', // or 'VOICE', 'AUTO_DETECTION'
      severity: 'HIGH',
      locationLat: location.latitude,
      locationLng: location.longitude,
      locationAccuracy: location.accuracy,
      audioBase64: audioData,
      photoBase64Array: JSON.stringify(photos),
      userPhone: user.phone,
      userEmail: user.email,
    }),
  });

  const { sosId } = await response.json();
  
  // Mark as sent
  socket.emit('sos-created', { sosId, ...sosData });
};
```

### 6.5 Testing the System

**Test SOS Flow:**
```bash
# 1. Create a tourist user
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210"}'

# 2. Create Personal ID
curl -X POST http://localhost:3000/v1/pid/create \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "...",
    "fullName": "John Doe",
    "mobile": "+919876543210",
    "email": "john@example.com"
  }'

# 3. Create Trip
curl -X POST http://localhost:3000/v1/tourist/trip/create \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "...",
    "pidId": "...",
    "destination": "Delhi",
    "startDate": "2024-05-01",
    "endDate": "2024-05-10"
  }'

# 4. Trigger SOS
curl -X POST http://localhost:3000/v1/sos/emergency \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "...",
    "tripId": "...",
    "description": "Need help",
    "sosType": "MANUAL",
    "severity": "HIGH",
    "locationLat": 28.7041,
    "locationLng": 77.1025,
    "userPhone": "+919876543210"
  }'

# 5. Check sync status
curl http://localhost:3000/v1/sos/user/{userId}
```

---

## 7. Performance & Scalability Considerations

### 7.1 Indexing Strategy
```sql
-- Tourist DB indexes
CREATE INDEX idx_sos_user_id ON SOSEmergency(userId);
CREATE INDEX idx_sos_status ON SOSEmergency(status);
CREATE INDEX idx_sos_created ON SOSEmergency(createdAt DESC);
CREATE INDEX idx_trip_user ON TouristTrip(userId);
CREATE INDEX idx_trip_status ON TouristTrip(status);
CREATE INDEX idx_activity_trip ON TripActivityLog(tripId);
CREATE INDEX idx_sync_status ON DataSyncLog(status);

-- Authority DB indexes
CREATE INDEX idx_incident_tourist ON Incident(touristId);
CREATE INDEX idx_incident_status ON Incident(status);
CREATE INDEX idx_trip_location ON SyncedTouristTrip(currentLocation);
CREATE INDEX idx_zone_active ON SafetyZone(isActive);
```

### 7.2 Caching Strategy
```
- Session data → Redis
- Zone data → Redis (TTL: 1 hour)
- Tourist activity → Cache DB (TTL: 5 minutes)
- Real-time locations → Memory + sync to DB
```

### 7.3 Rate Limiting
```
- SOS creation: 1 per 5 seconds per user
- Location updates: Max 1 per second per trip
- API endpoints: Standard rate limiting (100 req/min)
```

### 7.4 Database Growth Management
```
- Archive old SOS records (>90 days)
- Compress historical activity logs
- Delete resolved incidents after 1 year
- Partition trip activity by date
```

---

## 8. Security Considerations

### 8.1 Data Protection
- PII encryption at rest
- TLS/SSL for all data in transit
- API authentication (Bearer token)
- Role-based access control (RBAC)

### 8.2 SOS Verification
- Confirm SOS trigger with second action
- Timeout dismissal (30 seconds)
- Multiple contact confirmation

### 8.3 Authority Isolation
- Separate authentication system
- Field-level access control
- Audit logging for all access
- Data residency compliance

---

## 9. Deployment Architecture

### Development
```
single-machine-docker-compose
├── Backend API (Node.js)
├── Tourist DB (SQLite)
├── Authority DB (SQLite)
└── Redis cache
```

### Production
```
kubernetes-cluster
├── Backend API (scaled pods)
├── Authority API (scaled pods)
├── Tourist DB (PostgreSQL, replicated)
├── Authority DB (PostgreSQL, replicated)
├── Redis cluster
├── Message queue (RabbitMQ/Kafka)
└── Load balancer
```

---

## 10. Future Enhancements

1. **AI-Powered Incident Prediction**
   - Predict high-risk areas based on patterns
   - Proactive alerts before incidents occur

2. **Blockchain for Document Verification**
   - Immutable PID records
   - Cross-country recognition

3. **Integration with Emergency Services**
   - Direct police/ambulance dispatch
   - Real-time response tracking
   - Interoperability standards

4. **Enhanced Analytics**
   - Machine learning for risk assessment
   - Predictive resource allocation
   - Tourist behavior analysis

5. **Biometric Authentication**
   - Fingerprint/Face recognition for PID
   - Secure SOS verification

6. **Offline Capabilities**
   - Full offline SOS (via SMS)
   - Cached maps and data

---

## Appendix: API Endpoints

### SOS Endpoints
```
POST   /v1/sos/emergency                    Create SOS
GET    /v1/sos/emergency/:sosId             Get SOS details
PATCH  /v1/sos/emergency/:sosId/status      Update status
POST   /v1/sos/emergency/:sosId/response    Log response
GET    /v1/sos/user/:userId                 User's SOS history
```

### Trip Endpoints
```
POST   /v1/tourist/trip/create              Create trip
GET    /v1/tourist/trip/:tripId             Get trip details
PATCH  /v1/tourist/trip/:tripId/status      Update status
POST   /v1/tourist/trip/:tripId/activity    Log activity
GET    /v1/tourist/trips/:userId            User's trips
```

### PID Endpoints
```
POST   /v1/pid/create                       Create PID application
GET    /v1/pid/:pidId                       Get PID details
POST   /v1/pid/:pidId/verify                Submit for verification
GET    /v1/pid/user/:userId                 User's PIDs
```

---

**Document Version:** 1.0  
**Last Updated:** April 2026  
**Status:** Implementation Guide
