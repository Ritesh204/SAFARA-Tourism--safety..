import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertTriangle, Phone } from 'lucide-react';
import '../styles/voice-sos.css';

interface VoiceSOSProps {
  userId?: string;
  userPhone?: string;
  userEmail?: string;
  onSOSTriggered?: (data: any) => void;
  isActive?: boolean;
}

export default function VoiceSOS({ userId, userPhone, userEmail, onSOSTriggered, isActive = false }: VoiceSOSProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [sosTriggered, setSosTriggered] = useState(false);
  const [sosData, setSosData] = useState<any>(null);
  const [error, setError] = useState('');
  const [deviceLocationData, setDeviceLocationData] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  
  const recognitionRef = useRef<any>(null);

  // Initialize Web Speech API
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Voice SOS not supported on this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setError('');
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript || interimTranscript);

      // Check for SOS keywords
      const voiceText = (finalTranscript || interimTranscript).toLowerCase();
      if (
        voiceText.includes('help safara') ||
        voiceText.includes('emergency') ||
        voiceText.includes('help') ||
        voiceText.includes('distress')
      ) {
        triggerSOS(voiceText);
      }
    };

    recognition.onerror = (event: any) => {
      setError(`Voice recognition error: ${event.error}`);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Get device location
  const getLocationData = () => {
    return new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setDeviceLocationData({ latitude, longitude });
            resolve({ latitude, longitude });
          },
          (error) => {
            console.warn('Location access denied:', error);
            // Use mock location if user denies
            resolve({ latitude: 28.6139, longitude: 77.209 }); // Delhi default
          }
        );
      } else {
        reject(new Error('Geolocation not supported'));
      }
    });
  };

  // Trigger SOS
  const triggerSOS = async (voiceTranscript: string) => {
    if (sosTriggered) return; // Prevent duplicate triggers

    try {
      setSosTriggered(true);
      
      // Get location
      const location = await getLocationData();

      const sosPayload = {
        userId: userId || 'anonymous',
        userPhone: userPhone || userId || '0000000000',
        userEmail: userEmail || 'anonymous@safara.local',
        sosType: 'VOICE',
        description: `Voice SOS triggered. Transcript: "${voiceTranscript}"`,
        severity: 'HIGH',
        locationLat: location.latitude,
        locationLng: location.longitude,
        audioTranscript: voiceTranscript,
        timestamp: new Date().toISOString(),
      };

      setSosData(sosPayload);

      // Send to backend
      const response = await fetch('/api/v1/sos/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sosPayload),
      });

      if (!response.ok) {
        throw new Error(`SOS API error: ${response.status}`);
      }

      const result = await response.json();
      console.log('SOS triggered:', result);

      if (onSOSTriggered) {
        onSOSTriggered(result);
      }

      // Show success for 5 seconds
      setTimeout(() => {
        setSosTriggered(false);
        setTranscript('');
      }, 5000);
    } catch (err: any) {
      setError(`Failed to trigger SOS: ${err.message}`);
      setSosTriggered(false);
    }
  };

  // Manual SOS trigger
  const handleManualSOS = async () => {
    const voiceText = 'Manual Emergency Trigger';
    await triggerSOS(voiceText);
  };

  // Toggle listening
  const toggleListening = () => {
    if (!recognitionRef.current) {
      setError('Voice recognition not available');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  if (!isActive) return null;

  return (
    <div className="voice-sos-container">
      {/* SOS Triggered Alert */}
      {sosTriggered && (
        <div className="voice-sos-alert voice-sos-triggered">
          <div className="voice-sos-alert-content">
            <AlertTriangle size={32} className="voice-sos-alert-icon" />
            <h2>SOS ACTIVATED</h2>
            <p>Emergency services have been notified</p>
            {deviceLocationData && (
              <p className="voice-sos-location">
                📍 Location: {deviceLocationData.latitude.toFixed(4)}, {deviceLocationData.longitude.toFixed(4)}
              </p>
            )}
            <p className="voice-sos-subtitle">Stay calm. Help is on the way.</p>
          </div>
        </div>
      )}

      {/* Listening Panel */}
      {!sosTriggered && (
        <div className={`voice-sos-panel ${isListening ? 'listening' : ''}`}>
          <div className="voice-sos-content">
            <h3>🎤 Voice SOS Active</h3>
            <p className="voice-sos-instruction">
              Say "help safara" or "emergency" to trigger SOS
            </p>

            {/* Mic Status */}
            <div className="voice-sos-status">
              <button
                className={`voice-sos-mic-btn ${isListening ? 'listening' : ''}`}
                onClick={toggleListening}
                title={isListening ? 'Stop listening' : 'Start listening'}
              >
                {isListening ? <Mic size={40} /> : <MicOff size={40} />}
              </button>
              <div className="voice-sos-status-text">
                <p className="voice-sos-status-label">
                  {isListening ? '🔴 Listening...' : '⚫ Inactive'}
                </p>
                {transcript && (
                  <p className="voice-sos-transcript">
                    You said: "{transcript}"
                  </p>
                )}
              </div>
            </div>

            {/* Manual Emergency Button */}
            <button
              className="voice-sos-emergency-btn"
              onClick={handleManualSOS}
              title="Manually trigger SOS"
            >
              <Phone size={24} />
              <span>Manual SOS</span>
            </button>

            {error && <div className="voice-sos-error">⚠ {error}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
