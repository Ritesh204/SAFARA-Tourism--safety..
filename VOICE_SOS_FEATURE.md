# Voice SOS Feature Documentation

## Overview
The Voice SOS Feature enables users to trigger an emergency alert by saying "help safara" or "emergency". The system uses Web Speech API for voice recognition and Twilio for SMS notifications to authorities.

## Architecture

### Frontend (React/Vite)
- **Component**: `VoiceSOS.tsx` - Web Speech API integration
- **Styles**: `voice-sos.css` - Responsive UI with animations
- **Features**:
  - Real-time voice recognition using Web Speech API
  - Keyword detection: "help safara", "emergency", "help", "distress"
  - Geolocation capture
  - Manual SOS trigger button
  - Visual feedback (listening indicator, SOS alert animation)

### Backend (Express/Node.js)
- **SMS Service**: `libs/sms.service.ts` - Twilio integration
- **SOS Controller**: `modules/sos/sos.controller.ts` - Enhanced with Voice SOS handling
- **Database**: Prisma with SQLite

### Flow Diagram
```
User speaks "help safara"
    ↓
[Web Speech API detects keyword]
    ↓
[Get device location via Geolocation API]
    ↓
[POST /api/v1/sos/emergency with VOICE type]
    ↓
[Backend creates SOSEmergency record]
    ↓
[Send SMS to User (confirmation)]
    ↓
[Send SMS to Emergency Contacts]
    ↓
[Send SMS to Authorities]
    ↓
[Sync to Authority Database]
    ↓
[Real-time notifications via WebSocket]
```

## Frontend Implementation

### VoiceSOS Component

```tsx
<VoiceSOS 
  userId={currentUser.id}
  isActive={true}
  onSOSTriggered={(data) => console.log('SOS:', data)}
/>
```

**Features**:
1. **Voice Recognition**
   - Uses browser's Web Speech API (Chrome, Edge, Safari)
   - Continuous listening mode
   - Real-time transcript display
   - Support for multiple keywords

2. **Geolocation**
   - Captures GPS coordinates
   - Falls back to default location if denied
   - Sends to backend with SOS record

3. **Visual Feedback**
   - Listening indicator (🔴 red pulse)
   - Active microphone animation
   - SOS triggered alert with location
   - Error messages for failed operations

4. **Manual Trigger**
   - Red "Manual SOS" button as fallback
   - For users whose voice isn't recognized

### Styling Highlights
- **Dark themed** for visibility in emergency situations
- **Animations**: Pulsing effects, mic animation
- **Responsive**: Works on mobile and desktop
- **Accessible**: Clear status indicators and error messages

## Backend Implementation

### SMS Service (`libs/sms.service.ts`)

```typescript
// Send SOS alert to single authority
await sendSOSAlert({
  phoneNumber: '+91-1234567890',
  sosId: 'sos-id',
  userId: 'user-id',
  locationLat: 28.6139,
  locationLng: 77.209,
  message: 'Voice SOS: Emergency assistance needed'
});

// Send to multiple authorities
await sendSOSToAuthorities({
  sosId: 'sos-id',
  userId: 'user-id',
  locationLat: 28.6139,
  locationLng: 77.209,
  message: 'Voice SOS triggered'
});

// Send confirmation to user
await sendSOSConfirmation(
  userPhone,
  sosId,
  { lat: 28.6139, lng: 77.209 }
);
```

### SOS Controller Updates
- Added `audioTranscript` field to capture voice-to-text
- Enhanced `createSOS` to handle `sosType: 'VOICE'`
- Automatic SMS notifications to:
  - User (confirmation)
  - Emergency contacts (alert)
  - Authorities (immediate response)

### SMS Message Format
```
🚨 SOS EMERGENCY ALERT 🚨
User ID: [user-id]
Incident ID: [sos-id]
Location: [lat], [lng]
Map: [Google Maps Link]

[Emergency Message]

Time: [ISO timestamp]
```

## Database Schema

### SOSEmergency Model (Updated)
```prisma
model SOSEmergency {
  id                    String    @id @default(uuid())
  userId                String
  tripId                String?
  
  // Location & Contact
  locationLat           Float?
  locationLng           Float?
  locationAccuracy      Float?
  userPhone             String
  userEmail             String?
  
  // SOS Details
  description           String?
  sosType               String    @default("MANUAL") // MANUAL, VOICE, AUTO_DETECTION
  severity              String    @default("HIGH")
  
  // Media - NOW INCLUDES VOICE TRANSCRIPT
  audioRecordingUrl     String?
  audioTranscript       String?   // ← NEW: Voice-to-text
  audioBase64           String?
  photoUrls             String?
  photoBase64Array      String?
  
  // Status & Timeline
  status                String    @default("ACTIVE")
  createdAt             DateTime  @default(now())
  escalatedAt           DateTime?
  resolvedAt            DateTime?
  
  // Authority Sync
  syncedToAuthority     Boolean   @default(false)
  authorityIncidentId   String?
  lastSyncedAt          DateTime?
  emergencyContactsNotified String?
  
  // Relations
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  trip                  TouristTrip? @relation(fields: [tripId], references: [tid], onDelete: SetNull)
  sosResponses          SOSResponse[]
  
  @@index([userId])
  @@index([status])
  @@index([createdAt])
}
```

## Environment Configuration

### Required .env Variables
```env
# Twilio SMS Service
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Authority Contact Numbers
AUTHORITY_PHONE_1=+911234567890
AUTHORITY_PHONE_2=+911234567891
AUTHORITY_PHONE_3=+911234567892
SAFARA_SUPPORT_PHONE=+91-1234-567890
```

### Getting Twilio Credentials
1. Sign up at https://www.twilio.com/
2. Get Account SID and Auth Token from dashboard
3. Provision a phone number
4. Add credentials to .env file

## API Endpoint

### POST /api/v1/sos/emergency

**Request Body** (Voice SOS):
```json
{
  "userId": "user-123",
  "sosType": "VOICE",
  "severity": "HIGH",
  "description": "Voice SOS triggered",
  "audioTranscript": "help safara",
  "locationLat": 28.6139,
  "locationLng": 77.209,
  "userPhone": "9876543210",
  "userEmail": "user@example.com"
}
```

**Response**:
```json
{
  "success": true,
  "sosId": "sos-123",
  "message": "SOS Emergency created and notifications sent",
  "sos": {
    "id": "sos-123",
    "userId": "user-123",
    "sosType": "VOICE",
    "status": "ACTIVE",
    "location": { "lat": 28.6139, "lng": 77.209 },
    "createdAt": "2026-04-16T10:30:00Z"
  }
}
```

## Testing the Voice SOS Feature

### 1. Frontend Voice Recognition Testing
```bash
# Start frontend dev server
cd apps/frontend
npm run dev
# Open http://localhost:5174/
# Navigate to a page with VoiceSOS component enabled
```

### 2. Manual SMS Testing
```bash
# Without actual Twilio:
# SMS will be logged to console
# Error messages will indicate SMS would be sent

# With Twilio credentials:
# Update .env with your credentials
# SMS will be sent immediately to configured numbers
```

### 3. Trigger SOS via Voice
1. Grant microphone permission
2. Click mic button to start listening
3. Say "help safara" or "emergency"
4. System will detect keyword and trigger SOS
5. Location will be captured
6. Backend will process and send SMS alerts

### 4. Manual SOS Trigger
1. Click "Manual SOS" button as fallback
2. Same flow as voice but no transcript needed

## Key Features Implemented

✅ **Voice Recognition**
- Web Speech API integration
- Real-time keyword detection
- Transcript capture and storage

✅ **Geolocation**
- GPS coordinate capture
- Fallback location support
- Google Maps link generation

✅ **SMS Notifications**
- Twilio integration
- Multi-recipient support
- Rich message format with location links

✅ **Data Storage**
- Prisma database integration
- Audio transcript storage
- Authority database sync
- Real-time logging

✅ **User Experience**
- Visual feedback (listening indicator)
- Emergency alert animation
- Error handling and display
- Responsive mobile design

✅ **Authority Notifications**
- Immediate SMS to authorities
- Location in link format
- Incident tracking
- Multi-contact support

## Security Considerations

1. **Geolocation**: User consent required
2. **SMS Costs**: Monitor Twilio usage
3. **Rate Limiting**: Implement to prevent SOS spam
4. **Phone Validation**: Verify numbers before sending SMS
5. **Data Encryption**: Store sensitive location data securely

## Future Enhancements

- [ ] Voice recording (full audio capture)
- [ ] Multiple language support for keywords
- [ ] Automatic SOS escalation timing
- [ ] SOS cancellation mechanism
- [ ] Responder app integration
- [ ] Real-time incident dashboard
- [ ] WhatsApp integration for authorities
- [ ] Push notification fallback

## Troubleshooting

### Issue: Voice Recognition Not Working
- **Solution**: Ensure microphone permission is granted
- Check browser console for errors
- Verify browser supports Web Speech API (Chrome/Edge/Safari)

### Issue: SMS Not Sending
- **Solution**: Verify Twilio credentials in .env
- Check phone numbers are in correct format
- Review Twilio account balance and limits

### Issue: Location Not Captured
- **Solution**: Ensure geolocation permission is granted
- Check that app is served over HTTPS (if production)
- System uses fallback location if denied

## Contact & Support
For issues or questions about the Voice SOS implementation, contact the development team.
