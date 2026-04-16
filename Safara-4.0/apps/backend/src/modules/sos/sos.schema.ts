import { z } from 'zod';

/**
 * SOS Emergency Schema
 */
export const createSOSSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  tripId: z.string().uuid().optional().nullable(),
  description: z.string().optional(),
  sosType: z.enum(['MANUAL', 'VOICE', 'AUTO_DETECTION']).default('MANUAL'),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('HIGH'),
  locationLat: z.number().optional(),
  locationLng: z.number().optional(),
  locationAccuracy: z.number().optional(),
  audioBase64: z.string().optional(),
  photoBase64Array: z.string().optional(), // JSON stringified array
  userPhone: z.string().min(10, 'Invalid phone number'),
  userEmail: z.string().email().optional(),
});

export const updateSOSStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'ESCALATED', 'RESOLVED', 'DISMISSED']),
  escalatedAt: z.date().optional(),
  resolvedAt: z.date().optional(),
});

export const sosResponseSchema = z.object({
  responderType: z.enum(['AUTHORITY', 'EMERGENCY_CONTACT', 'AGENCY', 'COMMUNITY']),
  responderId: z.string().optional(),
  responderName: z.string().optional(),
  responderPhone: z.string().optional(),
  actionTaken: z.string().optional(),
});

// Trip Data Sync Schema
export const syncTouristIdSchema = z.object({
  userId: z.string().uuid(),
  pidApplicationId: z.string().uuid(),
  fullName: z.string(),
  mobile: z.string(),
  email: z.string().email(),
  documentType: z.string().optional(),
  documentNumber: z.string().optional(),
  nationality: z.string().optional(),
  personalId: z.string().optional(),
  status: z.string(),
});

export const syncTouristTripSchema = z.object({
  userId: z.string().uuid(),
  tripId: z.string(),
  pidApplicationId: z.string().uuid(),
  travelerType: z.string(),
  startDate: z.date(),
  endDate: z.date(),
  title: z.string().optional(),
  destination: z.string().optional(),
  budget: z.number().optional(),
  groupSize: z.string().optional(),
  travelPace: z.string().optional(),
  budgetRange: z.string().optional(),
  safetyPriority: z.string().optional(),
  status: z.string(),
  itinerary: z.string().optional(),
  homeCity: z.string().optional(),
});

export type CreateSOSInput = z.infer<typeof createSOSSchema>;
export type UpdateSOSStatusInput = z.infer<typeof updateSOSStatusSchema>;
export type SOSResponseInput = z.infer<typeof sosResponseSchema>;
export type SyncTouristIdInput = z.infer<typeof syncTouristIdSchema>;
export type SyncTouristTripInput = z.infer<typeof syncTouristTripSchema>;
