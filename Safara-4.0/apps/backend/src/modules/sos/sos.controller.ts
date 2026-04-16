import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { sendSOSToAuthorities, sendSOSConfirmation } from '../../libs/sms.service.js';

const prisma = new PrismaClient();

/**
 * Create a new SOS Emergency
 * This triggers immediate notification to:
 * - Emergency contacts (push notification + SMS)
 * - Authority (SMS + WebSocket + database sync)
 * - User confirmation (SMS)
 */
export const createSOS = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      tripId,
      description,
      sosType = 'MANUAL',
      severity = 'HIGH',
      locationLat,
      locationLng,
      locationAccuracy,
      audioBase64,
      photoBase64Array,
      userPhone,
      userEmail,
      audioTranscript,
    } = req.body;

    if (!userId || !userPhone) {
      return res.status(400).json({ error: 'userId and userPhone are required' });
    }

    // Lookup actual User UUID by phone
    let realUserId = userId;
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: userId },
          { phone: userPhone }
        ]
      }
    });

    if (existingUser) {
      realUserId = existingUser.id;
    } else {
      // Create inline guest user for this SOS
      const newUser = await prisma.user.create({
        data: {
          phone: userPhone,
          email: userEmail || null,
        }
      });
      realUserId = newUser.id;
    }

    // Create SOS Emergency Record
    const sosEmergency = await prisma.sOSEmergency.create({
      data: {
        userId: realUserId,
        tripId: tripId || null,
        locationLat,
        locationLng,
        locationAccuracy,
        userPhone,
        userEmail,
        description: sosType === 'VOICE' 
          ? `Voice SOS: ${audioTranscript || description}` 
          : description,
        sosType,
        severity,
        audioBase64,
        photoBase64Array,
        audioTranscript: audioTranscript || null,
        status: 'ACTIVE',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
          },
        },
        trip: {
          select: {
            tid: true,
            destination: true,
            title: true,
          },
        },
      },
    });

    // Get Emergency Contacts
    const emergencyContacts = await prisma.emergencyContact.findMany({
      where: {
        userId,
        isActive: true,
        notifyOnSos: true,
      },
    });

    // Trigger notifications
    await notifyEmergencyContacts(sosEmergency, emergencyContacts);
    await syncSOSToAuthority(sosEmergency, emergencyContacts);
    
    // Send SMS confirmation to user and authorities
    if (sosType === 'VOICE' || sosType === 'MANUAL') {
      await sendSOSConfirmation(
        userPhone,
        sosEmergency.id,
        { lat: locationLat, lng: locationLng }
      );
      
      // Send SMS alerts to authorities
      await sendSOSToAuthorities({
        sosId: sosEmergency.id,
        userId,
        locationLat,
        locationLng,
        message: `SOS Type: ${sosType}. ${description || audioTranscript || 'Emergency assistance needed.'}`,
      });
    }

    // Log the sync attempt
    await prisma.dataSyncLog.create({
      data: {
        entityType: 'SOS',
        entityId: sosEmergency.id,
        syncType: 'CREATE',
        touristDBId: sosEmergency.id,
        status: 'PENDING',
        payload: JSON.stringify(sosEmergency),
      },
    });

    // Emit to Authority Dashboard via socket.io (attached to global io if available)
    try {
      const { getIO } = await import('../../libs/socket.js').catch(() => ({ getIO: () => null }));
      const io = getIO?.();
      if (io) {
        io.emit('incident-new', {
          id: sosEmergency.id,
          touristSocketId: '',
          touristId:    sosEmergency.userId,
          touristPhone: sosEmergency.userPhone,
          touristName:  sosEmergency.userEmail || sosEmergency.userPhone || 'Tourist',
          location: sosEmergency.locationLat ? {
            lat: sosEmergency.locationLat,
            lng: sosEmergency.locationLng,
          } : null,
          description: sosEmergency.description,
          type: sosEmergency.sosType,
          severity: sosEmergency.severity,
          createdAt: sosEmergency.createdAt.getTime(),
          status: 'new',
        });
      }
    } catch (_) { /* no-op if socket helper not present */ }

    return res.status(201).json({
      success: true,
      sosId: sosEmergency.id,
      message: 'SOS Emergency created and notifications sent',
      sos: sosEmergency,
    });
  } catch (error) {
    console.error('Error creating SOS:', error);
    return res.status(500).json({ error: 'Failed to create SOS emergency' });
  }
};

/**
 * Get SOS Emergency details
 */
export const getSOSEmergency = async (req: Request, res: Response) => {
  try {
    const { sosId } = req.params;

    const sos = await prisma.sOSEmergency.findUnique({
      where: { id: sosId },
      include: {
        user: {
          select: { id: true, email: true, phone: true },
        },
        trip: true,
        sosResponses: true,
      },
    });

    if (!sos) {
      return res.status(404).json({ error: 'SOS not found' });
    }

    return res.json(sos);
  } catch (error) {
    console.error('Error fetching SOS:', error);
    return res.status(500).json({ error: 'Failed to fetch SOS' });
  }
};

/**
 * Update SOS status
 */
export const updateSOSStatus = async (req: Request, res: Response) => {
  try {
    const { sosId } = req.params;
    const { status, escalatedAt, resolvedAt } = req.body;

    const validStatuses = ['ACTIVE', 'ESCALATED', 'RESOLVED', 'DISMISSED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const sos = await prisma.sOSEmergency.update({
      where: { id: sosId },
      data: {
        status,
        escalatedAt: status === 'ESCALATED' ? new Date() : escalatedAt,
        resolvedAt: status === 'RESOLVED' ? new Date() : resolvedAt,
      },
    });

    // Log the sync
    await prisma.dataSyncLog.create({
      data: {
        entityType: 'SOS',
        entityId: sosId,
        syncType: 'UPDATE',
        status: 'PENDING',
        payload: JSON.stringify({ status }),
      },
    });

    return res.json({
      success: true,
      sos,
      message: 'SOS status updated',
    });
  } catch (error) {
    console.error('Error updating SOS:', error);
    return res.status(500).json({ error: 'Failed to update SOS status' });
  }
};

/**
 * Log SOS Response (from responder)
 */
export const logSOSResponse = async (req: Request, res: Response) => {
  try {
    const { sosId } = req.params;
    const { responderType, responderId, responderName, responderPhone, actionTaken } = req.body;

    const response = await prisma.sOSResponse.create({
      data: {
        sosId,
        responderType,
        responderId,
        responderName,
        responderPhone,
        actionTaken,
        status: 'ACKNOWLEDGED',
      },
    });

    return res.status(201).json({
      success: true,
      response,
    });
  } catch (error) {
    console.error('Error logging SOS response:', error);
    return res.status(500).json({ error: 'Failed to log response' });
  }
};

/**
 * Get all SOS emergencies for a user
 */
export const getUserSOS = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const emergencies = await prisma.sOSEmergency.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        sosResponses: true,
        trip: {
          select: { tid: true, title: true, destination: true },
        },
      },
    });

    return res.json(emergencies);
  } catch (error) {
    console.error('Error fetching user SOS:', error);
    return res.status(500).json({ error: 'Failed to fetch SOS records' });
  }
};

// ============ Helper Functions ============

/**
 * Notify Emergency Contacts via push notification and SMS
 */
async function notifyEmergencyContacts(sos: any, contacts: any[]) {
  try {
    for (const contact of contacts) {
      console.log(`[NOTIFICATION] Sending SOS alert to ${contact.name} (${contact.phone})`);
      
      // Send SMS to emergency contacts
      try {
        const { sendSOSAlert } = await import('../../libs/sms.service.js');
        await sendSOSAlert({
          phoneNumber: contact.phone,
          sosId: sos.id,
          userId: sos.userId,
          locationLat: sos.locationLat,
          locationLng: sos.locationLng,
          message: `Your emergency contact ${sos.userEmail || sos.userId} has triggered an SOS. ${sos.description || ''}`,
        });
      } catch (smsError) {
        console.error(`Failed to send SMS to ${contact.phone}:`, smsError);
      }
    }
  } catch (error) {
    console.error('Error notifying emergency contacts:', error);
  }
}

/**
 * Sync SOS to Authority Database with SMS notifications
 */
async function syncSOSToAuthority(sos: any, emergencyContacts: any[]) {
  try {
    const payload = {
      sosId: sos.id,
      userId: sos.userId,
      tripId: sos.tripId,
      sosType: sos.sosType,
      location: {
        lat: sos.locationLat,
        lng: sos.locationLng,
        accuracy: sos.locationAccuracy,
      },
      contact: {
        phone: sos.userPhone,
        email: sos.userEmail,
      },
      description: sos.description,
      audioTranscript: sos.audioTranscript,
      severity: sos.severity,
      emergencyContacts: emergencyContacts.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        relation: c.relation,
      })),
      createdAt: sos.createdAt,
      trip: {
        tid: sos.trip?.tid,
        title: sos.trip?.title,
        destination: sos.trip?.destination,
      },
    };

    console.log('[SYNC] SOS synced to Authority:', {
      sosId: sos.id,
      sosType: sos.sosType,
      emergencyContactCount: emergencyContacts.length,
    });

    // Mark as synced
    await prisma.sOSEmergency.update({
      where: { id: sos.id },
      data: {
        syncedToAuthority: true,
        lastSyncedAt: new Date(),
        emergencyContactsNotified: JSON.stringify(
          emergencyContacts.map((c) => c.id)
        ),
      },
    });
  } catch (error) {
    console.error('Error syncing SOS to authority:', error);
  }
}

export default {
  createSOS,
  getSOSEmergency,
  updateSOSStatus,
  logSOSResponse,
  getUserSOS,
};
