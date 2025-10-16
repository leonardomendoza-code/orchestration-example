import type { PromptTemplate } from '@sap-ai-sdk/orchestration';
import { masking } from './masking.config.js';
import { filteringModuleConfig } from './filtering.config.js';
import { translationModuleConfig } from './translation.config.js';

export const models = [
  'gpt-4o',
  'mistralai--mistral-large-instruct',
  'anthropic--claude-3.5-sonnet',
];

export const templating: PromptTemplate = {
  template: [
    {
      role: 'system',
      content: 'You are a customer support assistant. Analyze the sentiment of the user request provided and return whether the sentiment is positive, neutral, or negative. Also provide a one-line justification for your classification.',
    },
    {
      role: 'user',
      content: 'Please analyze the sentiment of the following support request: {{?support_text}}',
    },
  ],
};

export const createModelConfig = (modelName: string) => ({
  promptTemplating: {
    prompt: templating,
    model: {
      name: modelName as any,
      params: {
        max_tokens: 1000,
        temperature: 0.6,
      },
    },
  },
  masking: masking,
  filtering: filteringModuleConfig,
  translation: {
    input: translationModuleConfig.inputTranslation,
    output: translationModuleConfig.outputTranslation,
  },
});

export const deploymentConfig = {
  resourceGroup: 'default',
};
