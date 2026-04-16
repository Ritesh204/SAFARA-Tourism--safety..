import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Globe, Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/utils/i18n';

interface LanguageSelectorProps {
  onLanguageSelect: (language: string) => void;
  onContinue: () => void;
  currentTheme?: 'light' | 'dark';
}

export default function LanguageSelector({ 
  onLanguageSelect, 
  onContinue,
  currentTheme = 'dark'
}: LanguageSelectorProps) {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const isDark = currentTheme === 'dark';

  const bgColor = isDark ? '#1a1a2e' : '#f8f9fa';
  const cardBg = isDark ? '#16213e' : '#ffffff';
  const textColor = isDark ? '#f1f5f9' : '#1a202c';
  const textSubtle = isDark ? '#a0aec0' : '#6b7280';
  const accentColor = '#2563eb';

  const handleLanguageSelect = (code: string) => {
    setSelectedLanguage(code);
    onLanguageSelect(code);
  };

  const languages = Object.values(SUPPORTED_LANGUAGES);

  return (
    <div 
      style={{
        minHeight: '100vh',
        backgroundColor: bgColor,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: isDark 
          ? `linear-gradient(135deg, ${bgColor} 0%, #0f0f23 100%)`
          : `linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)`,
      }}
    >
      <div style={{ width: '100%', maxWidth: '28rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{
            margin: '0 auto',
            width: '4rem',
            height: '4rem',
            backgroundColor: accentColor,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 4px 20px rgba(37, 99, 235, 0.3)`
          }}>
            <Globe style={{ width: '2rem', height: '2rem', color: '#ffffff' }} />
          </div>
          <div>
            <h1 style={{
              fontSize: '1.875rem',
              fontWeight: '700',
              color: textColor,
              margin: '0.5rem 0'
            }}>
              SaFara
            </h1>
            <p style={{
              color: textSubtle,
              margin: '0.5rem 0',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              Choose your preferred language
            </p>
            <p style={{
              color: textSubtle,
              margin: '0.25rem 0',
              fontSize: '0.875rem',
            }}>
              अपनी भाषा चुनें • మీ భాషను ఎంచుకోండి
            </p>
          </div>
        </div>

        {/* Language Selection Grid */}
        <Card 
          style={{
            padding: '1rem',
            backgroundColor: cardBg,
            borderColor: isDark ? '#2a3f5f' : '#e5e7eb',
            borderRadius: '0.75rem',
            border: `1px solid ${isDark ? '#2a3f5f' : '#e5e7eb'}`,
          }}
        >
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '0.75rem',
            maxHeight: '320px',
            overflowY: 'auto',
          }}>
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleLanguageSelect(language.code)}
                style={{
                  padding: '0.75rem',
                  height: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  borderRadius: '0.5rem',
                  border: selectedLanguage === language.code 
                    ? `2px solid ${accentColor}` 
                    : `2px solid ${isDark ? '#2a3f5f' : '#e5e7eb'}`,
                  backgroundColor: selectedLanguage === language.code 
                    ? `${accentColor}20`
                    : 'transparent',
                  color: selectedLanguage === language.code ? accentColor : textColor,
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  if (selectedLanguage !== language.code) {
                    (e.target as HTMLElement).style.backgroundColor = isDark ? '#1f2937' : '#f3f4f6';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedLanguage !== language.code) {
                    (e.target as HTMLElement).style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span style={{ fontSize: '0.875rem', fontWeight: '700', lineHeight: '1.25rem' }}>
                  {language.name}
                </span>
                <span style={{ 
                  fontSize: '0.75rem', 
                  opacity: 0.75,
                  color: selectedLanguage === language.code ? accentColor : textSubtle,
                  marginTop: '0.25rem'
                }}>
                  {language.nativeName}
                </span>
                {selectedLanguage === language.code && (
                  <Check style={{
                    position: 'absolute',
                    top: '0.25rem',
                    right: '0.25rem',
                    width: '1rem',
                    height: '1rem',
                    color: accentColor
                  }} />
                )}
              </button>
            ))}
          </div>
        </Card>

        {/* Continue Button */}
        <Button 
          onClick={onContinue}
          style={{
            width: '100%',
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            fontWeight: '700',
            backgroundColor: accentColor,
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: `0 4px 12px ${accentColor}40`,
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLElement).style.transform = 'translateY(-2px)';
            (e.target as HTMLElement).style.boxShadow = `0 6px 16px ${accentColor}60`;
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLElement).style.transform = 'translateY(0)';
            (e.target as HTMLElement).style.boxShadow = `0 4px 12px ${accentColor}40`;
          }}
        >
          Continue to SaFara
        </Button>

        {/* Footer Note */}
        <p style={{
          textAlign: 'center',
          color: textSubtle,
          fontSize: '0.75rem',
          marginTop: '0.5rem'
        }}>
          You can change the language anytime in settings
        </p>
      </div>
    </div>
  );
}