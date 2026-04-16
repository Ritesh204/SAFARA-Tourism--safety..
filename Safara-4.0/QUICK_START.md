# SAFARA Platform - Quick Start Guide

## 🎯 First 30 Minutes: Get Started Now

### Step 1: Review the Architecture (5 min)
```bash
Read: SYSTEM_ARCHITECTURE.md
Focus on: Sections 1-2 (Overview & Features)
```

### Step 2: Understand Your Databases (5 min)
```bash
Tourist DB Tables:
- User, Session, OtpRequest
- PersonalIdApplication, TouristTrip
- SOSEmergency, SOSResponse, TripActivityLog
- DataSyncLog (audit trail)

Authority DB Tables:
- SyncedTourist, SyncedPersonalId, SyncedTouristTrip
- Incident, IncidentResponse
- SafetyZone, ZoneAlert
- StaffMember, AuditLog
```

### Step 3: Check What's Ready (5 min)
```
✅ SOS Controller - apps/backend/src/modules/sos/sos.controller.ts
✅ SOS Routes - apps/backend/src/modules/sos/sos.routes.ts
✅ Sync Service - apps/backend/src/libs/dataSync.service.ts
✅ Enhanced Schema - apps/backend/prisma/schema.prisma
✅ Documentation - SYSTEM_ARCHITECTURE.md
```

### Step 4: Plan Your Next Steps (10 min)
```
This Week:
[ ] Run database migration
[ ] Set environment variables
[ ] Test SOS endpoint

Next Week:
[ ] Integrate sync service with PID controller
[ ] Integrate sync service with Trip controller
[ ] Create basic Authority API endpoints

Following Week:
[ ] Update Tourist app to call SOS
[ ] Build Authority dashboard
[ ] End-to-end testing
```

---

## 🏃 30-Day Implementation Roadmap

### Week 1: Database & Backend Setup
```
Mon-Tue: Database Migration
  □ npx prisma migrate dev --name add_sos_emergency_and_sync
  □ Verify all tables created
  □ Test Prisma client generation

Wed-Thu: Environment & Service Initialization
  □ Add environment variables
  □ Initialize DataSyncService
  □ Test DataSyncService initialization

Fri: Testing
  □ Test SOS endpoint manually (curl)
  □ Verify database schema matches design
  □ Check that sync service is ready
```

### Week 2: Controller Integration
```
Mon-Tue: PID Service Integration
  □ Add sync call to PID creation
  □ Verify PID syncs to Authority
  □ Check DataSyncLog for status

Wed-Thu: Trip Service Integration
  □ Add sync call to trip creation
  □ Add trip activity logging
  □ Test trip tracking

Fri: Integration Testing
  □ Test PID → Authority sync
  □ Test Trip → Authority sync
  □ Verify DataSyncLog entries
```

### Week 3: Tourist App Updates
```
Mon-Tue: SOS Endpoint Integration
  □ Update SOSEmergency component
  □ Call /v1/sos/emergency endpoint
  □ Handle response and errors

Wed-Thu: Emergency Contact Notifications
  □ Implement SMS notifications
  □ Implement Push notifications
  □ Test notification delivery

Fri: App Testing
  □ Test SOS flow end-to-end
  □ Test with real location
  □ Test with audio/photos
```

### Week 4: Authority Dashboard
```
Mon-Tue: Dashboard Setup
  □ Create Incident display component
  □ Create incident list view
  □ Create incident detail modal

Wed-Thu: Real-time Updates
  □ Integrate WebSocket for live incidents
  □ Implement incident map
  □ Add status update buttons

Fri: Dashboard Testing
  □ Test incident creation flow
  □ Test real-time updates
  □ Test incident assignment
```

---

## 📝 Checklist for First Integration

### Pre-Implementation
- [ ] Read SYSTEM_ARCHITECTURE.md
- [ ] Review AUTHORITY_DATABASE_SCHEMA.md  
- [ ] Check IMPLEMENTATION_CHECKLIST.md
- [ ] Understand all API endpoints

### Database Setup
- [ ] Backup current database
- [ ] Run Prisma migration
- [ ] Verify tables created: `SELECT * FROM sqlite_master WHERE type='table';`
- [ ] Test Prisma queries

### Backend Setup
- [ ] Update .env with new variables
- [ ] Initialize DataSyncService in app.ts
- [ ] Test service initialization
- [ ] Verify SOS routes registered: Check if `GET /v1/sos/user/{userId}` works

### Integration Checklist
- [ ] Import getDataSyncService in PID controller
- [ ] Add sync call in PID creation
- [ ] Import getDataSyncService in Trip controller
- [ ] Add sync call in trip creation
- [ ] Test both syncs manually

### Testing
- [ ] Create test user via API
- [ ] Create test PID via API
- [ ] Verify sync to Authority DB
- [ ] Create test trip via API
- [ ] Verify trip syncs to Authority
- [ ] Trigger test SOS via API
- [ ] Verify SOS syncs to Authority

---

## 🔧 Essential Commands

### Database
```bash
# Create migration
npx prisma migrate dev --name add_sos_emergency_and_sync

# View database
npx prisma studio

# Reset database (DEV ONLY)
npx prisma migrate reset

# Generate client
npx prisma generate
```

### Testing
```bash
# Create SOS
curl -X POST http://localhost:3000/v1/sos/emergency \
  -H "Content-Type: application/json" \
  -d '{
    "userId":"test","tripId":"test","sosType":"MANUAL",
    "severity":"HIGH","locationLat":28.7041,
    "locationLng":77.1025,"userPhone":"+919876543210"
  }'

# Get user SOS
curl http://localhost:3000/v1/sos/user/test-user-id

# Check DataSyncLog
# Query: SELECT * FROM DataSyncLog LIMIT 10;
```

### Development
```bash
# Run backend
npm run dev

# Run frontend
cd apps/frontend && npm run dev

# Run Safara-RN
cd Safara-RN && npx expo start
```

---

## 🎓 Learning Path

### If you're new to this system:
1. Read: `SYSTEM_ARCHITECTURE.md` sections 1-3
2. Read: `IMPLEMENTATION_SUMMARY.md` (quick overview)
3. Review: Code examples in `IMPLEMENTATION_CHECKLIST.md`

### If you're implementing PID sync:
1. Check: `apps/backend/src/libs/dataSync.service.ts` (syncPersonalIdToAuthority)
2. Review: Code example in `IMPLEMENTATION_CHECKLIST.md` (Example 1)
3. Implement: Integration in your PID controller

### If you're implementing Trip sync:
1. Check: `apps/backend/src/libs/dataSync.service.ts` (syncTouristTripToAuthority)
2. Review: Code example in `IMPLEMENTATION_CHECKLIST.md` (Example 2)
3. Implement: Integration in your Trip controller

### If you're building Authority Dashboard:
1. Read: `AUTHORITY_DATABASE_SCHEMA.md`
2. Review: Incident model design
3. Review: Code example in `IMPLEMENTATION_CHECKLIST.md` (Example 4)

---

## 🐛 Troubleshooting

### "Cannot find module @prisma/client"
```bash
# Solution
npx prisma generate
npm install
```

### Database migration fails
```bash
# Check database URL
echo $DATABASE_URL

# Backup existing db
cp dev.db dev.db.backup

# Try migration again
npx prisma migrate dev
```

### SOS endpoint returns 404
```bash
# Check routes are registered
# File: apps/backend/src/routes/index.ts
# Should have: router.use('/v1/sos', sos);

# Restart backend server
```

### DataSyncService says not initialized
```typescript
// In apps/backend/src/app.ts, before using service:
import { initializeDataSyncService } from './libs/dataSync.service.js';

initializeDataSyncService({
  baseUrl: process.env.AUTHORITY_API_URL,
  apiKey: process.env.AUTHORITY_API_KEY,
});
```

---

## 📞 Quick Reference

### API Endpoints
```
POST   /v1/sos/emergency              Create SOS
GET    /v1/sos/emergency/:sosId       Get SOS details
PATCH  /v1/sos/emergency/:sosId/status Update SOS status
POST   /v1/sos/emergency/:sosId/response Log responder action
GET    /v1/sos/user/:userId           Get user's SOS history
```

### DataSyncService Methods
```typescript
syncPersonalIdToAuthority(pidId)     // Sync PID to Authority
syncTouristTripToAuthority(tripId)   // Sync Trip to Authority
syncSOSToAuthority(sosId)             // Sync SOS to Authority
syncTripActivityToAuthority(activityId) // Sync Activity to Authority
retrySyncLog(syncLogId)               // Retry failed sync
```

### Database Tables
```
Tourist DB:
  - SOSEmergency, SOSResponse
  - TripActivityLog
  - DataSyncLog
  - Enhanced: TouristTrip, PersonalIdApplication

Authority DB:
  - Incident, IncidentResponse
  - SafetyZone, ZoneAlert
  - SyncedTourist, SyncedPersonalId, SyncedTouristTrip
  - StaffMember, AuditLog
```

---

## ✅ Success Criteria

When you have completed implementation, verify:

- [ ] SOS endpoint responds to POST requests
- [ ] SOS data is stored in SOSEmergency table
- [ ] PID sync to Authority works
- [ ] Trip sync to Authority works
- [ ] DataSyncLog shows completed syncs
- [ ] Authority receives synced data
- [ ] WebSocket broadcasts SOS events
- [ ] Emergency contacts are notified
- [ ] SOS response tracking works

---

## 🚀 Launch Checklist

Before going live:

### Code Quality
- [ ] All TypeScript errors resolved
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] Code reviewed

### Database
- [ ] Migrations tested
- [ ] Backup strategy in place
- [ ] Performance optimized
- [ ] Indexes created

### Infrastructure
- [ ] Environment variables configured
- [ ] Secrets properly managed
- [ ] Logging configured
- [ ] Error tracking set up

### Monitoring
- [ ] Application metrics being collected
- [ ] Alerts configured
- [ ] Dashboard set up
- [ ] On-call rotation ready

---

## 📚 Document Reference

| Document | Purpose | When to Read |
|----------|---------|--------------|
| SYSTEM_ARCHITECTURE.md | Complete system design | First - understanding |
| AUTHORITY_DATABASE_SCHEMA.md | Authority DB schema | Database setup |
| IMPLEMENTATION_CHECKLIST.md | Week-by-week plan | Planning |
| IMPLEMENTATION_SUMMARY.md | Quick reference | During implementation |
| README_IMPLEMENTATION.md | Integration guide | For actual coding |

---

## 🎯 Success Stories

After implementation, you'll have:

✅ Real-time SOS emergency response system  
✅ Automatic data sync from Tourist to Authority  
✅ Live location tracking during trips  
✅ Complete audit trail of all activities  
✅ Scalable two-database architecture  
✅ Emergency contact notifications  
✅ Authority incident management  

---

**Version**: 1.0  
**Last Updated**: April 2026  
**Time to implement**: 4 weeks
