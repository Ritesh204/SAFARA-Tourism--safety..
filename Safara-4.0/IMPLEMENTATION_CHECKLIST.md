# SAFARA Implementation Checklist & Guide

## Phase 1: Database Setup (Week 1)

### Backend Database Enhancement
- [x] Update Prisma schema with SOS, Activity, and Sync tables
- [ ] Create database migration: `npx prisma migrate dev --name add_sos_sync_tables`
- [ ] Verify all relationships and constraints
- [ ] Create database indexes for performance
- [ ] Test schema against Prisma client

### Authority Database Creation
- [ ] Create Authority app database structure
- [ ] Create Prisma schema for Authority (schema.prisma)
- [ ] Initialize Authority database: `npx prisma migrate dev --name init`
- [ ] Set up separate connection string for Authority DB
- [ ] Create index strategy for high-volume queries

### Database Backup & Recovery
- [ ] Set up automated backups for both databases
- [ ] Create backup recovery procedures
- [ ] Test backup/restore process

---

## Phase 2: Backend Service Implementation (Week 2)

### SOS Service
- [x] Create SOS Controller with all endpoints
- [x] Create SOS Routes with proper validation
- [x] Create SOS Schema with Zod validation
- [ ] Integrate push notification service
- [ ] Integrate SMS notification service
- [ ] Add emergency contact notifier
- [ ] Implement WebSocket event emitter
- [ ] Add unit tests for SOS service
- [ ] Add integration tests for SOS flow

### Data Sync Service
- [x] Create DataSyncService class
- [x] Implement PID sync logic
- [x] Implement Trip sync logic
- [x] Implement SOS sync logic
- [x] Implement Activity sync logic
- [ ] Add retry mechanism with exponential backoff
- [ ] Add failure alerts to operations team
- [ ] Implement sync log analytics
- [ ] Add unit tests

### Trip Activity Tracking
- [ ] Create activity logging controller
- [ ] Implement location update handler
- [ ] Implement zone violation detection
- [ ] Integrate with Authority realtime sync
- [ ] Add activity history retrieval

### WebSocket Integration
- [ ] Configure Socket.io for bidirectional communication
- [ ] Define SOS-related events
- [ ] Define Trip-related events
- [ ] Implement room-based broadcasting (per tourist, per authority)
- [ ] Add connection/disconnection handling
- [ ] Add heartbeat/keep-alive mechanism

---

## Phase 3: Tourist App Integration (Week 3)

### SOS Screen Updates
- [ ] Update SOSEmergency.tsx to call new SOS endpoint
- [ ] Implement proper error handling
- [ ] Add loading states and feedback
- [ ] Integrate emergency contact notification
- [ ] Test voice activation (SOS trigger)
- [ ] Test auto-detection scenarios
- [ ] Add offline SOS capability (SMS fallback)

### Trip Integration
- [ ] Update trip creation to sync with Authority
- [ ] Implement trip start/end tracking
- [ ] Add periodic location updates (background)
- [ ] Implement zone violation notifications
- [ ] Add trip activity logging
- [ ] Test all trip scenarios

### Emergency Contact Management
- [ ] Verify emergency contact creation
- [ ] Test notification delivery
- [ ] Implement contact verification
- [ ] Add call/SMS integration

### Location Services
- [ ] Implement background location tracking
- [ ] Add location permission handling
- [ ] Optimize battery usage
- [ ] Handle location accuracy issues

---

## Phase 4: Authority App Implementation (Week 4)

### Dashboard Enhancement
- [ ] Create real-time incident card
- [ ] Implement incident map visualization
- [ ] Add incident filtering and search
- [ ] Create incident detail modal
- [ ] Add incident assignment UI
- [ ] Implement status update buttons

### Incident Management
- [ ] Create incident list view
- [ ] Implement incident timeline
- [ ] Add responder assignment
- [ ] Create response log
- [ ] Add incident resolution workflow

### Zone Management
- [ ] Create zone creation form
- [ ] Implement zone editing
- [ ] Add zone visualization on map
- [ ] Create zone alert interface
- [ ] Implement zone-based filtering

### Analytics Dashboard
- [ ] Create incident statistics
- [ ] Implement trend charts
- [ ] Add heatmap of incidents
- [ ] Create response time metrics
- [ ] Add risk assessment dashboard

### Tourist Management
- [ ] Create tourist registry view
- [ ] Implement tourist search
- [ ] Add PID verification status tracking
- [ ] Create trip history view
- [ ] Add tourist notes/flags

---

## Phase 5: Integration & Testing (Week 5)

### End-to-End Testing
- [ ] Test PID creation → Authority sync
- [ ] Test Trip creation → Authority sync
- [ ] Test SOS trigger → Authority receives
- [ ] Test location updates → Authority tracks
- [ ] Test emergency contact notification
- [ ] Test zone violation detection

### Performance Testing
- [ ] Load test with 1000 concurrent users
- [ ] Test real-time sync latency
- [ ] Measure database query performance
- [ ] Test WebSocket message throughput
- [ ] Optimize slow queries

### Security Testing
- [ ] Test authentication and authorization
- [ ] Verify API endpoint protection
- [ ] Test data encryption
- [ ] Validate input sanitization
- [ ] Check for SQL injection vulnerabilities
- [ ] Test permission boundaries

### Scalability Testing
- [ ] Test database scalability
- [ ] Test API horizontal scaling
- [ ] Implement caching (Redis)
- [ ] Test message queue (if applicable)
- [ ] Load balancer configuration

---

## Phase 6: Deployment & Operations (Week 6)

### Environment Setup
- [ ] Configure production databases
- [ ] Set up environment variables
- [ ] Configure SSL/TLS certificates
- [ ] Set up API rate limiting
- [ ] Configure CORS properly

### Monitoring & Logging
- [ ] Set up application logging (Winston/Pino)
- [ ] Configure error tracking (Sentry)
- [ ] Set up performance monitoring (APM)
- [ ] Create dashboards for key metrics
- [ ] Set up alerts for critical issues

### DevOps
- [ ] Create Docker containers
- [ ] Set up CI/CD pipelines
- [ ] Configure staging environment
- [ ] Plan rollout strategy
- [ ] Create rollback procedures

### Documentation
- [ ] Create API documentation (Swagger/OpenAPI)
- [ ] Write deployment guide
- [ ] Create troubleshooting guide
- [ ] Document database schema
- [ ] Create runbooks for operations

---

## Phase 7: Post-Launch (Ongoing)

### Monitoring
- [ ] Monitor incident response times
- [ ] Track sync success rates
- [ ] Monitor API performance
- [ ] Track error rates
- [ ] Monitor database performance

### Optimization
- [ ] Analyze slow queries
- [ ] Optimize hot paths
- [ ] Fine-tune caching strategy
- [ ] Improve search performance
- [ ] Reduce sync latency

### Features & Improvements
- [ ] Gather user feedback
- [ ] Plan feature iterations
- [ ] Improve UX based on usage
- [ ] Enhance analytics
- [ ] Add new safety features

---

## Integration Code Examples

### Example 1: Integrate Sync Service in PID Controller

```typescript
// File: apps/backend/src/modules/pid/pid.controller.ts

import { getDataSyncService } from '../../libs/dataSync.service.js';

export const createPersonalId = async (req: Request, res: Response) => {
  try {
    const pid = await prisma.personalIdApplication.create({
      data: {
        userId: req.body.userId,
        fullName: req.body.fullName,
        mobile: req.body.mobile,
        email: req.body.email,
        // ... other fields
      },
    });

    // Sync to Authority Database
    const syncService = getDataSyncService();
    syncService.syncPersonalIdToAuthority(pid.id).catch(err => {
      console.error('Failed to sync PID:', err);
      // Log error for retry
    });

    return res.status(201).json({
      success: true,
      pid,
      message: 'Personal ID created. Syncing with authority...',
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create PID' });
  }
};
```

### Example 2: Integrate Sync Service in Trip Controller

```typescript
// File: apps/backend/src/modules/tourist/tourist.controller.ts

import { getDataSyncService } from '../../libs/dataSync.service.js';

export const createTrip = async (req: Request, res: Response) => {
  try {
    const trip = await prisma.touristTrip.create({
      data: {
        tid: generateTripId(),
        userId: req.body.userId,
        holderPid: req.body.pidId,
        destination: req.body.destination,
        startDate: new Date(req.body.startDate),
        endDate: new Date(req.body.endDate),
        // ... other fields
      },
    });

    // Sync to Authority
    const syncService = getDataSyncService();
    syncService.syncTouristTripToAuthority(trip.tid).catch(err => {
      console.error('Failed to sync trip:', err);
    });

    return res.status(201).json({
      success: true,
      trip,
      message: 'Trip created and synced to authority',
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create trip' });
  }
};

export const startTrip = async (req: Request, res: Response) => {
  try {
    const { tripId } = req.params;

    const trip = await prisma.touristTrip.update({
      where: { tid: tripId },
      data: { status: 'ACTIVE' },
    });

    // Log activity
    await prisma.tripActivityLog.create({
      data: {
        tripId,
        eventType: 'TRIP_STARTED',
        details: JSON.stringify({ startTime: new Date() }),
      },
    });

    return res.json({ success: true, trip });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to start trip' });
  }
};
```

### Example 3: Tourist App - Calling SOS Endpoint

```typescript
// File: Safara-RN/components/screens/SOSEmergency.tsx

const handleSOSSubmit = async () => {
  try {
    setLoading(true);

    const sosPayload = {
      userId: personal?.user_id,
      tripId: trip?.tid,
      description,
      sosType: 'MANUAL',
      severity: 'HIGH',
      locationLat: currentLocation?.lat,
      locationLng: currentLocation?.lng,
      audioBase64: audioBase64,
      photoBase64Array: JSON.stringify(photoBase64Array),
      userPhone: personal?.phone,
      userEmail: personal?.email,
    };

    const response = await fetch(`${API_BASE}/v1/sos/emergency`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(sosPayload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'SOS failed');
    }

    // Show success
    showNotification('SOS sent to emergency contacts and authority');
    setStage('escalation');

    // Emit WebSocket event for real-time tracking
    if (socket?.connected) {
      socket.emit('sos-created', {
        sosId: result.sosId,
        location: currentLocation,
        timestamp: new Date(),
      });
    }
  } catch (error) {
    Alert.alert('Error', error.message || 'Failed to send SOS');
  } finally {
    setLoading(false);
  }
};
```

### Example 4: Authority Dashboard - Display Incident

```typescript
// File: apps/authority/src/pages/Incidents.tsx

const [incidents, setIncidents] = useState([]);
const [selectedIncident, setSelectedIncident] = useState(null);

useEffect(() => {
  // Initial load
  const loadIncidents = async () => {
    const response = await fetch('/api/incidents?status=ACTIVE');
    const data = await response.json();
    setIncidents(data);
  };

  loadIncidents();

  // Real-time WebSocket updates
  socket.on('sos-created', (payload) => {
    setIncidents(prev => [payload, ...prev]);
    
    // Optionally focus on new incident
    setSelectedIncident(payload);
    
    // Show toast notification
    showNotification(`New SOS from ${payload.touristName}`, 'warning');
  });

  socket.on('sos-update', (payload) => {
    setIncidents(prev =>
      prev.map(inc =>
        inc.id === payload.sosId ? { ...inc, ...payload } : inc
      )
    );
  });

  return () => {
    socket.off('sos-created');
    socket.off('sos-update');
  };
}, []);

return (
  <div className="incidents-dashboard">
    <IncidentMap incidents={incidents} />
    <IncidentList
      incidents={incidents}
      onSelect={setSelectedIncident}
      selectedId={selectedIncident?.id}
    />
    {selectedIncident && (
      <IncidentDetails
        incident={selectedIncident}
        onAssign={assignResponder}
        onUpdateStatus={updateIncidentStatus}
      />
    )}
  </div>
);
```

---

## Configuration Template

### Environment Variables

```bash
# Backend (.env)
DATABASE_URL="file:./dev.db"
NODE_ENV="development"
PORT=3000
AUTHORITY_API_URL="http://localhost:3001"
AUTHORITY_API_KEY="your-secure-api-key"

# Notifications
FCM_SERVER_KEY="firebase-server-key"
TWILIO_ACCOUNT_SID="account-sid"
TWILIO_AUTH_TOKEN="auth-token"
TWILIO_PHONE_NUMBER="+1234567890"

# External Services
GOOGLE_MAPS_API_KEY="api-key"
CLOUDINARY_URL="cloudinary://url"

# WebSocket
REDIS_URL="redis://localhost:6379"
SOCKET_IO_CORS_ORIGIN="http://localhost:5173"

# Authority Backend (.env)
DATABASE_URL="file:./authority.db"
TOURIST_API_URL="http://localhost:3000"
TOURIST_API_KEY="api-key"
STAFF_JWT_SECRET="secret-key"
```

---

## Testing Checklist

### Unit Tests
- [ ] SOS Controller tests
- [ ] DataSync Service tests
- [ ] Trip Controller tests
- [ ] PID Controller tests
- [ ] Authorization tests

### Integration Tests
- [ ] End-to-end SOS flow
- [ ] PID → Authority sync
- [ ] Trip → Authority sync
- [ ] Emergency contact notification
- [ ] WebSocket events

### E2E Tests
- [ ] Tourist app SOS flow
- [ ] Authority dashboard updates
- [ ] Real-time location tracking
- [ ] Zone violation detection
- [ ] Multi-user scenarios

---

## Rollout Plan

### Beta Phase (Week 1-2)
- [ ] Deploy to staging environment
- [ ] Test with 100 beta users
- [ ] Gather feedback
- [ ] Fix critical issues

### Limited Release (Week 3-4)
- [ ] Deploy to production
- [ ] Gradual rollout to 1000 users
- [ ] Monitor performance and errors
- [ ] Scale based on load

### Full Release (Week 5+)
- [ ] Full production deployment
- [ ] Scale to all users
- [ ] Continuous monitoring
- [ ] Plan enhancements

---

## Success Metrics

- **SOS Response Time**: < 5 seconds from trigger to Authority notification
- **Sync Success Rate**: > 99.5% for all data syncs
- **System Uptime**: > 99.9%
- **API Latency**: < 200ms p95
- **Emergency Contact Notification**: < 10 seconds

---

**Last Updated**: April 2026
**Status**: Implementation Ready
