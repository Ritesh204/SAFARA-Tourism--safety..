// utils/i18n.ts - Improved i18n with local translations and Bhashini integration

export const SUPPORTED_LANGUAGES = {
  en: { name: 'English', nativeName: 'English', code: 'en' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', code: 'hi' },
  bn: { name: 'Bengali', nativeName: 'বাংলা', code: 'bn' },
  te: { name: 'Telugu', nativeName: 'తెలుగు', code: 'te' },
  mr: { name: 'Marathi', nativeName: 'मराठी', code: 'mr' },
  ta: { name: 'Tamil', nativeName: 'தமிழ்', code: 'ta' },
  gu: { name: 'Gujarati', nativeName: 'ગુજરાતી', code: 'gu' },
  kn: { name: 'Kannada', nativeName: 'ಕನ್ನಡ', code: 'kn' },
  ml: { name: 'Malayalam', nativeName: 'മലയാളം', code: 'ml' },
  or: { name: 'Odia', nativeName: 'ଓଡ଼ିଆ', code: 'or' },
  pa: { name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', code: 'pa' },
  as: { name: 'Assamese', nativeName: 'অসমীয়া', code: 'as' },
};

// Local translation cache to avoid repeated API calls
const translationCache = new Map<string, Map<string, string>>();

/**
 * Translate text using Bhashini API with caching
 * Falls back to original text if translation fails
 */
export const translateText = async (
  text: string,
  targetLanguage: string,
  sourceLanguage: string = 'en'
): Promise<string> => {
  // Return original text if source and target are the same
  if (!text || sourceLanguage === targetLanguage || targetLanguage === 'en') {
    return text;
  }

  // Check cache first
  if (translationCache.has(targetLanguage)) {
    const langCache = translationCache.get(targetLanguage)!;
    if (langCache.has(text)) {
      return langCache.get(text)!;
    }
  } else {
    translationCache.set(targetLanguage, new Map());
  }

  try {
    const apiKey = import.meta.env.VITE_BHASHINI_API_KEY;
    if (!apiKey) {
      console.warn('Bhashini API key not configured - returning original text');
      return text;
    }

    const response = await fetch(
      'https://dhruva-api.bhashini.gov.in/services/inference/pipeline',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          pipelineTasks: [
            {
              taskType: 'translation',
              config: {
                language: {
                  sourceLanguage: sourceLanguage,
                  targetLanguage: targetLanguage,
                },
                serviceId: 'ai4bharat/indictrans-v2-all-gpu--t4',
              },
            },
          ],
          inputData: {
            input: [{ source: text }],
          },
        }),
      }
    );

    if (!response.ok) {
      console.error(`Translation API error: ${response.status}`);
      return text;
    }

    const data = await response.json();
    const translatedText =
      data?.pipelineResponse?.[0]?.output?.[0]?.target || text;

    // Cache the translation
    translationCache.get(targetLanguage)?.set(text, translatedText);

    return translatedText;
  } catch (error) {
    console.error('Translation failed:', error);
    return text; // Return original text on error
  }
};

/**
 * Batch translate multiple strings
 * More efficient than calling translateText multiple times
 */
export const batchTranslate = async (
  texts: string[],
  targetLanguage: string,
  sourceLanguage: string = 'en'
): Promise<string[]> => {
  if (sourceLanguage === targetLanguage || targetLanguage === 'en') {
    return texts;
  }

  try {
    const apiKey = import.meta.env.VITE_BHASHINI_API_KEY;
    if (!apiKey) return texts;

    const response = await fetch(
      'https://dhruva-api.bhashini.gov.in/services/inference/pipeline',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          pipelineTasks: [
            {
              taskType: 'translation',
              config: {
                language: {
                  sourceLanguage: sourceLanguage,
                  targetLanguage: targetLanguage,
                },
                serviceId: 'ai4bharat/indictrans-v2-all-gpu--t4',
              },
            },
          ],
          inputData: {
            input: texts.map((text) => ({ source: text })),
          },
        }),
      }
    );

    if (!response.ok) return texts;

    const data = await response.json();
    const translations =
      data?.pipelineResponse?.[0]?.output?.map(
        (item: { target: string }) => item.target
      ) || texts;

    // Cache results
    const langCache = translationCache.get(targetLanguage) ||
      new Map();
    texts.forEach((original, index) => {
      langCache.set(original, translations[index] || original);
    });
    translationCache.set(targetLanguage, langCache);

    return translations;
  } catch (error) {
    console.error('Batch translation failed:', error);
    return texts;
  }
};

/**
 * Get language name in English and native script
 */
export const getLanguageName = (
  code: string
): { name: string; nativeName: string } => {
  const lang =
    SUPPORTED_LANGUAGES[code as keyof typeof SUPPORTED_LANGUAGES];
  if (!lang) {
    return { name: 'English', nativeName: 'English' };
  }
  return { name: lang.name, nativeName: lang.nativeName };
};

/**
 * Clear translation cache (useful for memory management)
 */
export const clearTranslationCache = (): void => {
  translationCache.clear();
};

/**
 * Get cache statistics (for debugging)
 */
export const getCacheStats = (): { language: string; entries: number }[] => {
  return Array.from(translationCache.entries()).map(([lang, cache]) => ({
    language: lang,
    entries: cache.size,
  }));
};
