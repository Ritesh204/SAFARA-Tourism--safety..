/**
 * Data Sync Service
 * Handles syncing data from Tourist Database to Authority Database
 * 
 * Features:
 * - Sync Personal ID (PID) to Authority
 * - Sync Tourist Trip to Authority
 * - Sync SOS Emergency to Authority
 * - Retry mechanism for failed syncs
 * - Audit trail via DataSyncLog
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface SyncPayload {
  entityType: 'PID' | 'TRIP' | 'SOS' | 'ACTIVITY';
  entityId: string;
  data: any;
}

interface AuthorityDBConfig {
  baseUrl: string;
  apiKey: string;
  timeout?: number;
}

class DataSyncService {
  private authorityDB: AuthorityDBConfig;
  private maxRetries = 3;
  private retryDelayMs = 5000;

  constructor(authorityDBConfig: AuthorityDBConfig) {
    this.authorityDB = {
      timeout: 30000,
      ...authorityDBConfig,
    };
  }

  /**
   * Sync Personal ID Application to Authority
   */
  async syncPersonalIdToAuthority(pidApplicationId: string): Promise<boolean> {
    try {
      const pidApplication = await prisma.personalIdApplication.findUnique({
        where: { id: pidApplicationId },
        include: {
          user: {
            select: { id: true, email: true, phone: true },
          },
        },
      });

      if (!pidApplication) {
        throw new Error(`Personal ID Application not found: ${pidApplicationId}`);
      }

      const payload: any = {
        touristUserId: pidApplication.userId,
        fullName: pidApplication.fullName,
        mobile: pidApplication.mobile,
        email: pidApplication.email,
        documentType: pidApplication.documentType,
        documentNumber: pidApplication.documentNumber,
        nationality: pidApplication.nationality,
        personalId: pidApplication.personalId,
        status: pidApplication.status,
        createdAt: pidApplication.createdAt,
        user: pidApplication.user,
      };

      const authorityId = await this.callAuthorityAPI(
        '/v1/tourists/sync-pid',
        'POST',
        payload
      );

      // Update with sync tracking
      await prisma.personalIdApplication.update({
        where: { id: pidApplicationId },
        data: {},
      });

      // Log successful sync
      await this.logSync('PID', pidApplicationId, 'CREATE', 'COMPLETED', {
        authorityPidId: authorityId,
      });

      return true;
    } catch (error) {
      console.error('[DataSync] Error syncing PID:', error);
      await this.logSync('PID', pidApplicationId, 'CREATE', 'FAILED', {
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * Sync Tourist Trip to Authority
   */
  async syncTouristTripToAuthority(tripId: string): Promise<boolean> {
    try {
      const trip = await prisma.touristTrip.findUnique({
        where: { tid: tripId },
        include: {
          user: {
            select: { id: true, email: true, phone: true },
          },
          personalId: {
            select: {
              id: true,
              personalId: true,
              fullName: true,
            },
          },
        },
      });

      if (!trip) {
        throw new Error(`Trip not found: ${tripId}`);
      }

      const payload = {
        touristUserId: trip.userId,
        tripId: trip.tid,
        pidId: trip.personalId.id,
        personalId: trip.personalId.personalId,
        touristName: trip.personalId.fullName,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        title: trip.title,
        groupSize: trip.groupSize,
        safetyPriority: trip.safetyPriority,
        status: trip.status,
        itinerary: trip.itinerary,
        homeCity: trip.homeCity,
        contact: {
          email: trip.user.email,
          phone: trip.user.phone,
        },
        createdAt: trip.createdAt,
      };

      const authorityTripId = await this.callAuthorityAPI(
        '/v1/trips/sync-trip',
        'POST',
        payload
      );

      // Update trip with sync tracking
      await prisma.touristTrip.update({
        where: { tid: tripId },
        data: {
          syncedToAuthority: true,
          authorityTripId,
          lastSyncedAt: new Date(),
        },
      });

      // Log successful sync
      await this.logSync('TRIP', tripId, 'CREATE', 'COMPLETED', {
        authorityTripId,
      });

      return true;
    } catch (error) {
      console.error('[DataSync] Error syncing Trip:', error);
      await this.logSync('TRIP', tripId, 'CREATE', 'FAILED', {
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * Sync SOS Emergency to Authority
   */
  async syncSOSToAuthority(sosId: string): Promise<boolean> {
    try {
      const sos = await prisma.sOSEmergency.findUnique({
        where: { id: sosId },
        include: {
          user: {
            select: { id: true, email: true, phone: true },
          },
          trip: {
            select: { tid: true, destination: true, title: true },
          },
        },
      });

      if (!sos) {
        throw new Error(`SOS Emergency not found: ${sosId}`);
      }

      const payload = {
        sosId,
        touristUserId: sos.userId,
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
        sosType: sos.sosType,
        severity: sos.severity,
        status: sos.status,
        audioUrl: sos.audioRecordingUrl,
        photos: sos.photoUrls ? JSON.parse(sos.photoUrls) : [],
        trip: sos.trip ? {
          tid: sos.trip.tid,
          title: sos.trip.title,
          destination: sos.trip.destination,
        } : null,
        createdAt: sos.createdAt,
      };

      const authorityIncidentId = await this.callAuthorityAPI(
        '/v1/incidents/sync-sos',
        'POST',
        payload
      );

      // Update SOS with sync tracking
      await prisma.sOSEmergency.update({
        where: { id: sosId },
        data: {
          syncedToAuthority: true,
          authorityIncidentId,
          lastSyncedAt: new Date(),
        },
      });

      // Log successful sync
      await this.logSync('SOS', sosId, 'CREATE', 'COMPLETED', {
        authorityIncidentId,
      });

      return true;
    } catch (error) {
      console.error('[DataSync] Error syncing SOS:', error);
      await this.logSync('SOS', sosId, 'CREATE', 'FAILED', {
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * Sync Trip Activity Log to Authority (real-time updates)
   */
  async syncTripActivityToAuthority(activityId: string): Promise<boolean> {
    try {
      const activity = await prisma.tripActivityLog.findUnique({
        where: { id: activityId },
        include: {
          trip: {
            select: { tid: true, userId: true },
          },
        },
      });

      if (!activity) {
        throw new Error(`Activity not found: ${activityId}`);
      }

      const payload = {
        activityId,
        tripId: activity.trip.tid,
        touristUserId: activity.trip.userId,
        eventType: activity.eventType,
        location: activity.location ? JSON.parse(activity.location) : null,
        details: activity.details,
        createdAt: activity.createdAt,
      };

      await this.callAuthorityAPI(
        '/v1/trips/sync-activity',
        'POST',
        payload
      );

      // Log successful sync
      await this.logSync('ACTIVITY', activityId, 'CREATE', 'COMPLETED');

      return true;
    } catch (error) {
      console.error('[DataSync] Error syncing Activity:', error);
      await this.logSync('ACTIVITY', activityId, 'CREATE', 'FAILED', {
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * Retry failed sync attempts
   */
  async retrySyncLog(syncLogId: string): Promise<boolean> {
    try {
      const syncLog = await prisma.dataSyncLog.findUnique({
        where: { id: syncLogId },
      });

      if (!syncLog) {
        throw new Error(`Sync log not found: ${syncLogId}`);
      }

      if (syncLog.retryCount >= this.maxRetries) {
        console.warn(`[DataSync] Max retries exceeded for ${syncLogId}`);
        return false;
      }

      // Update retry count
      await prisma.dataSyncLog.update({
        where: { id: syncLogId },
        data: { retryCount: { increment: 1 } },
      });

      // Retry based on entity type
      let success = false;
      switch (syncLog.entityType) {
        case 'PID':
          success = await this.syncPersonalIdToAuthority(syncLog.entityId);
          break;
        case 'TRIP':
          success = await this.syncTouristTripToAuthority(syncLog.entityId);
          break;
        case 'SOS':
          success = await this.syncSOSToAuthority(syncLog.entityId);
          break;
        case 'ACTIVITY':
          success = await this.syncTripActivityToAuthority(syncLog.entityId);
          break;
      }

      return success;
    } catch (error) {
      console.error('[DataSync] Error retrying sync:', error);
      return false;
    }
  }

  /**
   * Log sync operation
   */
  private async logSync(
    entityType: string,
    entityId: string,
    syncType: string,
    status: string,
    metadata?: any
  ) {
    try {
      await prisma.dataSyncLog.create({
        data: {
          entityType,
          entityId,
          syncType,
          status,
          response: metadata ? JSON.stringify(metadata) : undefined,
        },
      });
    } catch (error) {
      console.error('[DataSync] Error logging sync:', error);
    }
  }

  /**
   * Call Authority API endpoint
   */
  private async callAuthorityAPI(
    endpoint: string,
    method: string,
    payload: any
  ): Promise<string> {
    try {
      const response = await fetch(
        `${this.authorityDB.baseUrl}${endpoint}`,
        {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.authorityDB.apiKey}`,
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(this.authorityDB.timeout || 30000),
        }
      );

      if (!response.ok) {
        throw new Error(`Authority API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.id || data.entityId || data.recordId;
    } catch (error) {
      console.error('[DataSync] Authority API call failed:', error);
      throw error;
    }
  }
}

// Create singleton instance
let syncServiceInstance: DataSyncService | null = null;

export function initializeDataSyncService(config: AuthorityDBConfig): DataSyncService {
  if (!syncServiceInstance) {
    syncServiceInstance = new DataSyncService(config);
  }
  return syncServiceInstance;
}

export function getDataSyncService(): DataSyncService {
  if (!syncServiceInstance) {
    throw new Error('DataSyncService not initialized. Call initializeDataSyncService first.');
  }
  return syncServiceInstance;
}

export default DataSyncService;
