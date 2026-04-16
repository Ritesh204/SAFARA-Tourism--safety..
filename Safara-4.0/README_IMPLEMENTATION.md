# SAFARA Emergency Response & Data Synchronization - Complete Implementation Guide

## 📋 Quick Overview

This document outlines the complete implementation of:
1. **SOS Emergency Service** - Real-time emergency response system
2. **Data Synchronization** - Automatic syncing of tourist data to Authority
3. **Separate Database Architecture** - Optimized databases for both systems
4. **Real-time Tracking** - Live location and activity monitoring

---

## 🎯 What's Been Delivered

### Phase 1: Backend Infrastructure ✅
- [x] Enhanced Tourist Database with SOS and Activity tables
- [x] Separate Authority Database schema
- [x] SOS Service with complete REST API
- [x] DataSync Service for automatic data synchronization
- [x] Validation schemas using Zod

### Phase 2: Architecture & Documentation ✅
- [x] Complete system architecture guide
- [x] Database schema documentation
- [x] Feature analysis (Tourist app vs Authority app)
- [x] Implementation checklist (6-week plan)
- [x] Integration code examples

### Phase 3: Integration Points ✅
- [x] SOS endpoints registered in backend routes
- [x] DataSyncService ready for PID/Trip/SOS sync
- [x] WebSocket event definitions
- [x] Notification service interfaces
- [x] Activity logging framework

---

## 📁 Key Files & Their Purpose

### Core Implementation Files

| File | Purpose |
|------|---------|
| `apps/backend/prisma/schema.prisma` | Updated database schema with SOS and sync tables |
| `apps/backend/src/modules/sos/sos.controller.ts` | SOS emergency endpoints logic |
| `apps/backend/src/modules/sos/sos.routes.ts` | SOS API routes |
| `apps/backend/src/modules/sos/sos.schema.ts` | Data validation schemas |
| `apps/backend/src/libs/dataSync.service.ts` | Data sync service implementation |
| `apps/backend/src/routes/index.ts` | Route registration (SOS added) |

### Documentation Files

| File | Purpose |
|------|---------|
| `SYSTEM_ARCHITECTURE.md` | Complete system design and architecture |
| `AUTHORITY_DATABASE_SCHEMA.md` | Authority app database schema |
| `IMPLEMENTATION_CHECKLIST.md` | Week-by-week implementation plan |
| `IMPLEMENTATION_SUMMARY.md` | Quick reference guide |

---

## 🚀 How to Implement

### Step 1: Database Migration (Day 1)

```bash
# Navigate to backend
cd apps/backend

# Create migration for new SOS and sync tables
npx prisma migrate dev --name add_sos_emergency_and_sync

# This will:
# - Add SOSEmergency table
# - Add SOSResponse table
# - Add TripActivityLog table
# - Add DataSyncLog table
# - Update TouristTrip table
# - Generate Prisma client
```

### Step 2: Environment Setup (Day 2)

Create/update `.env` files:

```bash
# apps/backend/.env

# Existing vars (keep them)
DATABASE_URL="file:./dev.db"
NODE_ENV="development"
PORT=3000

# NEW - Authority API Integration
AUTHORITY_API_URL="http://localhost:3001"
AUTHORITY_API_KEY="your-secure-api-key"

# NEW - Notifications (configure based on your provider)
FCM_SERVER_KEY="your-firebase-key"
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+1234567890"

# NEW - Real-time Communication
SOCKET_IO_CORS_ORIGIN="http://localhost:5173"
REDIS_URL="redis://localhost:6379"
```

### Step 3: Initialize DataSync Service (Day 3)

In `apps/backend/src/app.ts`:

```typescript
import { initializeDataSyncService } from './libs/dataSync.service.js';

// After initializing Express app
const syncService = initializeDataSyncService({
  baseUrl: process.env.AUTHORITY_API_URL || 'http://localhost:3001',
  apiKey: process.env.AUTHORITY_API_KEY,
  timeout: 30000,
});

console.log('✓ DataSync Service initialized');
```

### Step 4: Integrate with PID Service (Day 4)

Update `apps/backend/src/modules/pid/pid.controller.ts`:

```typescript
import { getDataSyncService } from '../../libs/dataSync.service.js';

// In your PID creation function:
export const createPID = async (req: Request, res: Response) => {
  // ... existing code ...
  
  const pid = await prisma.personalIdApplication.create({
    data: { /* ... */ }
  });

  // NEW: Sync to Authority (fire and forget)
  const syncService = getDataSyncService();
  syncService.syncPersonalIdToAuthority(pid.id).catch(err => {
    console.error('Failed to sync PID to Authority:', err);
    // Will be retried via DataSyncLog
  });

  return res.status(201).json(pid);
};
```

### Step 5: Integrate with Trip Service (Day 5)

Update `apps/backend/src/modules/tourist/tourist.controller.ts`:

```typescript
import { getDataSyncService } from '../../libs/dataSync.service.js';

// In your trip creation function:
export const createTrip = async (req: Request, res: Response) => {
  // ... existing code ...
  
  const trip = await prisma.touristTrip.create({
    data: { /* ... */ }
  });

  // NEW: Sync to Authority
  const syncService = getDataSyncService();
  syncService.syncTouristTripToAuthority(trip.tid).catch(err => {
    console.error('Failed to sync trip to Authority:', err);
  });

  return res.status(201).json(trip);
};

// NEW: Log trip activity
export const startTrip = async (req: Request, res: Response) => {
  const { tripId } = req.params;
  const { locationLat, locationLng } = req.body;

  await prisma.touristTrip.update({
    where: { tid: tripId },
    data: { status: 'ACTIVE' }
  });

  // Log activity
  await prisma.tripActivityLog.create({
    data: {
      tripId,
      eventType: 'TRIP_STARTED',
      location: JSON.stringify({ lat: locationLat, lng: locationLng })
    }
  });

  return res.json({ success: true });
};
```

### Step 6: Update Tourist App (Week 2-3)

Update `Safara-RN/components/screens/SOSEmergency.tsx`:

```typescript
// In your SOS handler:
const triggerSOS = async () => {
  try {
    const response = await fetch(`${API_BASE}/v1/sos/emergency`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        userId: user.id,
        tripId: activeTrip?.tid,
        description: sosDescription,
        sosType: 'MANUAL',
        severity: 'HIGH',
        locationLat: currentLocation?.latitude,
        locationLng: currentLocation?.longitude,
        audioBase64: recordedAudio,
        photoBase64Array: JSON.stringify(capturedPhotos),
        userPhone: user.phone,
        userEmail: user.email,
      }),
    });

    const result = await response.json();
    
    if (response.ok) {
      // Show success and notify user
      Alert.alert('Success', 'SOS sent to emergency contacts and authorities');
      
      // Emit socket event for real-time tracking
      socket?.emit('sos-created', {
        sosId: result.sosId,
        location: currentLocation,
      });
    }
  } catch (error) {
    Alert.alert('Error', error.message);
  }
};
```

### Step 7: Build Authority Dashboard (Week 4)

Create incident display component in `apps/authority/src/pages/Incidents.tsx`:

```typescript
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const socket = io(process.env.REACT_APP_API_URL);

  useEffect(() => {
    // Load active incidents
    const loadIncidents = async () => {
      const res = await fetch('/api/incidents?status=ACTIVE');
      const data = await res.json();
      setIncidents(data);
    };

    loadIncidents();

    // Listen for real-time SOS events
    socket.on('sos-created', (payload) => {
      setIncidents(prev => [payload, ...prev]);
      // Show notification to staff
      showNotification(`New SOS from ${payload.touristName}`);
    });

    socket.on('location-update', (payload) => {
      // Update incident location on map
      setIncidents(prev =>
        prev.map(inc =>
          inc.id === payload.sosId
            ? { ...inc, location: payload.location }
            : inc
        )
      );
    });

    return () => {
      socket.off('sos-created');
      socket.off('location-update');
    };
  }, []);

  return (
    <div className="incidents-page">
      <h1>Active Incidents</h1>
      <IncidentMap incidents={incidents} />
      <IncidentList incidents={incidents} />
    </div>
  );
}
```

---

## 🔌 API Endpoints Reference

### SOS Emergency Endpoints

**Create SOS**
```http
POST /v1/sos/emergency

Request:
{
  "userId": "user-id",
  "tripId": "trip-id",
  "description": "Need help at location",
  "sosType": "MANUAL",
  "severity": "HIGH",
  "locationLat": 28.7041,
  "locationLng": 77.1025,
  "locationAccuracy": 15.5,
  "audioBase64": "...",
  "photoBase64Array": "[...]",
  "userPhone": "+919876543210",
  "userEmail": "user@example.com"
}

Response:
{
  "success": true,
  "sosId": "sos-uuid",
  "message": "SOS Emergency created and notifications sent",
  "sos": { /* full SOS object */ }
}
```

**Get SOS Details**
```http
GET /v1/sos/emergency/{sosId}

Response:
{
  "id": "sos-uuid",
  "userId": "user-id",
  "status": "ACTIVE",
  "location": { "lat": 28.7041, "lng": 77.1025 },
  "sosResponses": [
    {
      "responderType": "AUTHORITY",
      "responderName": "Officer John",
      "actionTaken": "En route to location"
    }
  ]
}
```

**Update SOS Status**
```http
PATCH /v1/sos/emergency/{sosId}/status

Request:
{
  "status": "ESCALATED",
  "escalatedAt": "2024-05-01T10:30:00Z"
}

Response:
{
  "success": true,
  "sos": { /* updated SOS */ }
}
```

**Get User SOS History**
```http
GET /v1/sos/user/{userId}

Response:
[
  { /* SOS 1 */ },
  { /* SOS 2 */ }
]
```

---

## 📊 Data Flow Diagrams

### SOS Emergency Flow
```
Tourist App
    ↓ (User triggers SOS)
Backend API (/v1/sos/emergency)
    ├→ Store in SOSEmergency table
    ├→ Get emergency contacts
    ├→ Notify via SMS/Push
    ├→ Async: Sync to Authority API
    └→ Return sosId
    
Authority API
    ├→ Create Incident record
    ├→ Emit WebSocket event
    └→ Update Authority dashboard

Authority Staff
    └→ Sees new incident on map
```

### PID to Authority Sync Flow
```
Tourist Creates PID
    ↓
Backend stores in PersonalIdApplication
    ↓
DataSyncService.syncPersonalIdToAuthority()
    ├→ Fetch PID from Tourist DB
    ├→ Transform data
    ├→ POST to Authority API
    ├→ Log in DataSyncLog
    └→ Retry on failure (up to 3 times)
    
Authority API
    ├→ Create SyncedPersonalId
    ├→ Mark as VERIFIED
    └→ Update tourist registry
```

### Trip Tracking Flow
```
Trip Created
    ↓
SyncTouristTripToAuthority()
    ├→ Create in Authority DB
    └→ Set isTracking = false
    
Trip Started
    ├→ Update status = ACTIVE
    ├→ Enable location tracking
    └→ Create TripActivityLog (TRIP_STARTED)
    
Every 30 seconds (during trip)
    ├→ Get current location
    ├→ Create TripActivityLog (LOCATION_UPDATE)
    ├→ SyncTripActivityToAuthority()
    └→ Authority updates map view
    
Trip Ended
    ├→ Update status = COMPLETED
    └→ Create TripActivityLog (TRIP_ENDED)
```

---

## 🧪 Testing Checklist

### Manual Testing

```bash
# 1. Test Database Migration
cd apps/backend
npx prisma migrate dev

# 2. Test SOS Creation
curl -X POST http://localhost:3000/v1/sos/emergency \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user",
    "tripId": "test-trip",
    "description": "Testing",
    "sosType": "MANUAL",
    "severity": "HIGH",
    "locationLat": 28.7041,
    "locationLng": 77.1025,
    "userPhone": "+919876543210"
  }'

# 3. Test SOS Retrieval
curl http://localhost:3000/v1/sos/user/test-user

# 4. Check DataSyncLog
# Query database:
SELECT * FROM DataSyncLog WHERE status = 'FAILED';
```

### Unit Tests to Write

- [ ] `sos.controller.test.ts` - Test all SOS endpoints
- [ ] `dataSync.service.test.ts` - Test sync logic
- [ ] `trip.controller.test.ts` - Test trip sync integration
- [ ] `pid.controller.test.ts` - Test PID sync integration

---

## ⚠️ Important Notes

### Before Going Live

1. **API Keys**: Set up real API keys for:
   - Authority API access
   - Firebase Cloud Messaging (FCM)
   - Twilio for SMS
   - Any other external services

2. **Database**: 
   - For production, switch from SQLite to PostgreSQL
   - Set up automated backups
   - Configure replication for Authority DB

3. **Infrastructure**:
   - Set up Redis for caching and real-time events
   - Configure WebSocket server (Socket.io)
   - Set up load balancing

4. **Monitoring**:
   - Set up application logging (Winston/Pino)
   - Configure error tracking (Sentry)
   - Set up performance monitoring
   - Create dashboards for key metrics

5. **Security**:
   - Enable TLS/SSL for all endpoints
   - Implement rate limiting
   - Set up CORS properly
   - Validate all inputs
   - Encrypt PII at rest

---

## 📞 Support & Troubleshooting

### Common Issues

**Issue**: Database migration fails
```
Solution: 
1. Check .env file has correct DATABASE_URL
2. Backup existing database
3. Run: npx prisma migrate reset
```

**Issue**: SOS sync to Authority always fails
```
Solution:
1. Check AUTHORITY_API_URL is correct
2. Check AUTHORITY_API_KEY is valid
3. Check Authority API is running
4. Check DataSyncLog for error messages
```

**Issue**: Location updates not reaching Authority
```
Solution:
1. Check Redis connection
2. Verify WebSocket is connected
3. Check TripActivityLog is being created
4. Verify Authority is listening for events
```

---

## 📈 Next Steps

**Week 1**: Database setup and migration  
**Week 2**: Backend integration (PID + Trip)  
**Week 3**: Tourist app integration  
**Week 4**: Authority dashboard build  
**Week 5**: Testing and optimization  
**Week 6**: Production deployment  

---

## 📚 Documentation Links

- **System Architecture**: See `SYSTEM_ARCHITECTURE.md`
- **Database Schema**: See `AUTHORITY_DATABASE_SCHEMA.md`
- **Implementation Plan**: See `IMPLEMENTATION_CHECKLIST.md`
- **Quick Reference**: See `IMPLEMENTATION_SUMMARY.md`

---

## ✅ What's Ready to Use

- SOS REST API (fully implemented)
- DataSync Service (fully implemented)
- Database schemas (fully designed)
- Integration examples (provided)
- Documentation (comprehensive)

## ⏳ What Needs to Be Done

- Run database migration
- Integrate sync service into existing controllers
- Update Tourist app to call SOS endpoint
- Build Authority dashboard
- Set up real-time WebSocket events
- Configure external services (SMS, Push notifications)
- End-to-end testing
- Production deployment

---

**Version**: 1.0  
**Last Updated**: April 2026  
**Status**: Ready for Implementation

For questions, refer to the detailed documentation files in the root directory.
