// libs/sms.service.ts - Twilio SMS Service for sending alerts to authorities

import twilio from 'twilio';
import { env } from '../config/env.js';

// Initialize Twilio client
const twilioClient = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);

export interface SMSAlert {
  phoneNumber: string;
  message: string;
  sosId: string;
  userId: string;
  locationLat: number;
  locationLng: number;
}

/**
 * Send SOS alert SMS to authority
 */
export const sendSOSAlert = async (alert: SMSAlert): Promise<string> => {
  try {
    if (!env.TWILIO_PHONE_NUMBER) {
      console.warn('Twilio phone number not configured. SMS alert not sent.');
      return 'SMS_SKIPPED';
    }

    const googleMapsLink = `https://maps.google.com/?q=${alert.locationLat},${alert.locationLng}`;

    const smsMessage = `🚨 SOS EMERGENCY ALERT 🚨
User ID: ${alert.userId}
Incident ID: ${alert.sosId}
Location: ${alert.locationLat.toFixed(4)}, ${alert.locationLng.toFixed(4)}
Map: ${googleMapsLink}

${alert.message}

Respond to this alert immediately.
Time: ${new Date().toISOString()}`;

    const response = await twilioClient.messages.create({
      body: smsMessage,
      from: env.TWILIO_PHONE_NUMBER,
      to: alert.phoneNumber,
    });

    console.log(`SMS sent to ${alert.phoneNumber}: ${response.sid}`);
    return response.sid;
  } catch (error: any) {
    console.error('Failed to send SMS:', error.message);
    throw new Error(`SMS delivery failed: ${error.message}`);
  }
};

/**
 * Send SOS to multiple authorities (batch)
 */
export const sendSOSToAuthorities = async (
  alert: Omit<SMSAlert, 'phoneNumber'>
): Promise<{ success: number; failed: number; sids: string[] }> => {
  const authorityNumbers = [
    env.AUTHORITY_PHONE_1,
    env.AUTHORITY_PHONE_2,
    env.AUTHORITY_PHONE_3,
  ].filter(Boolean) as string[];

  if (authorityNumbers.length === 0) {
    console.warn('No authority phone numbers configured for SOS alerts.');
    return { success: 0, failed: 0, sids: [] };
  }

  const results = {
    success: 0,
    failed: 0,
    sids: [] as string[],
  };

  for (const phoneNumber of authorityNumbers) {
    try {
      const sid = await sendSOSAlert({
        ...alert,
        phoneNumber,
      });
      results.sids.push(sid);
      results.success++;
    } catch (error) {
      results.failed++;
      console.error(`Failed to send to ${phoneNumber}:`, error);
    }
  }

  return results;
};

/**
 * Send confirmation SMS to user
 */
export const sendSOSConfirmation = async (
  userPhone: string,
  sosId: string,
  location: { lat: number; lng: number }
): Promise<string> => {
  try {
    if (!env.TWILIO_PHONE_NUMBER) {
      console.warn('Twilio phone number not configured. Confirmation SMS not sent.');
      return 'SMS_SKIPPED';
    }

    const googleMapsLink = `https://maps.google.com/?q=${location.lat},${location.lng}`;

    const confirmationMessage = `✅ Your SOS has been triggered and authorities have been notified.

Incident ID: ${sosId}
Your Location: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}
Map Link: ${googleMapsLink}

Emergency services are on the way.
Stay calm and await assistance.

Contact emergency support: ${env.SAFARA_SUPPORT_PHONE || '+91-XXXX-XXXX'}`;

    const response = await twilioClient.messages.create({
      body: confirmationMessage,
      from: env.TWILIO_PHONE_NUMBER,
      to: `+91${userPhone}`, // Assuming Indian number format
    });

    console.log(`Confirmation SMS sent to ${userPhone}: ${response.sid}`);
    return response.sid;
  } catch (error: any) {
    console.error('Failed to send confirmation SMS:', error.message);
    // Don't throw - this is non-critical
    return 'FAILED';
  }
};

/**
 * Send SOS status update SMS
 */
export const sendSOSUpdate = async (
  phoneNumber: string,
  sosId: string,
  status: string,
  updateMessage: string
): Promise<string> => {
  try {
    if (!env.TWILIO_PHONE_NUMBER) {
      return 'SMS_SKIPPED';
    }

    const message = `📢 SOS Update
Incident ID: ${sosId}
Status: ${status.toUpperCase()}

${updateMessage}

Time: ${new Date().toISOString()}`;

    const response = await twilioClient.messages.create({
      body: message,
      from: env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });

    return response.sid;
  } catch (error: any) {
    console.error('Failed to send update SMS:', error.message);
    return 'FAILED';
  }
};

export default {
  sendSOSAlert,
  sendSOSToAuthorities,
  sendSOSConfirmation,
  sendSOSUpdate,
};
