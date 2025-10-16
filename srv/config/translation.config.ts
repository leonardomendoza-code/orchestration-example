import { buildTranslationConfig } from "@sap-ai-sdk/orchestration";

// Build input translation config: Español -> English
const inputTranslationConfig = buildTranslationConfig('input', {
  sourceLanguage: 'es-ES',
  targetLanguage: 'en-US',
});

// Build output translation config: English -> Español
const outputTranslationConfig = buildTranslationConfig('output', {
  sourceLanguage: 'en-US',
  targetLanguage: 'es-ES',
});

export const translationModuleConfig = {
  inputTranslation: inputTranslationConfig,
  outputTranslation: outputTranslationConfig,
};

console.log('✅ Translation configuration defined successfully (with buildTranslationConfig).');
