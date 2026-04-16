import { Router, Request, Response } from 'express';
import * as sosController from './sos.controller.js';

export const router = Router();

/**
 * POST /v1/sos/emergency
 * Create a new SOS emergency
 * Body: { userId, tripId?, description, sosType, severity, locationLat, locationLng, audioBase64?, photoBase64Array?, userPhone, userEmail? }
 */
router.post('/emergency', sosController.createSOS);

/**
 * GET /v1/sos/emergency/:sosId
 * Get SOS emergency details
 */
router.get('/emergency/:sosId', sosController.getSOSEmergency);

/**
 * PATCH /v1/sos/emergency/:sosId/status
 * Update SOS status
 * Body: { status, escalatedAt?, resolvedAt? }
 */
router.patch('/emergency/:sosId/status', sosController.updateSOSStatus);

/**
 * POST /v1/sos/emergency/:sosId/response
 * Log a response to SOS from responder
 * Body: { responderType, responderId, responderName, responderPhone, actionTaken }
 */
router.post('/emergency/:sosId/response', sosController.logSOSResponse);

/**
 * GET /v1/sos/user/:userId
 * Get all SOS emergencies for a user
 */
router.get('/user/:userId', sosController.getUserSOS);
