import type { PromptTemplate, MaskingModule } from '@sap-ai-sdk/orchestration';
import { buildTranslationConfig, buildAzureContentSafetyFilter, buildLlamaGuard38BFilter, OrchestrationClient } from "@sap-ai-sdk/orchestration";
import { writeFileSync } from "fs";
import xsenv from '@sap/xsenv';

// Load environment variables from default-env.json
xsenv.loadEnv();

const models = [ 
  'gpt-4o', 
  'mistralai--mistral-large-instruct', 
  'anthropic--claude-3.5-sonnet', 
];

const templating: PromptTemplate = {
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

// Define the data masking configuration
const masking: MaskingModule = { 
  masking_providers: [ 
    { 
      type: 'sap_data_privacy_integration', 
      method: 'anonymization', 
      entities: [ 
        { type: 'profile-email' }, 
        { type: 'profile-person' }, 
        { type: 'profile-phone' }, 
        { type: 'profile-org' }, 
        { type: 'profile-location' }, 
      ], 
    }, 
  ], 
}; 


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

const translationModuleConfig = {
  inputTranslation: inputTranslationConfig,
  outputTranslation: outputTranslationConfig,
};

console.log('✅ Translation configuration defined successfully (with buildTranslationConfig).');

// Define Azure content filtering rules for input
const azureInputFilter = buildAzureContentSafetyFilter('input', {
  hate: 'ALLOW_SAFE_LOW',
  violence: 'ALLOW_SAFE_LOW_MEDIUM',
  self_harm: 'ALLOW_SAFE',
  sexual: 'ALLOW_ALL'
});

// Define Azure content filtering rules for output
const azureOutputFilter = buildAzureContentSafetyFilter('output', {
  hate: 'ALLOW_SAFE_LOW',
  violence: 'ALLOW_SAFE_LOW_MEDIUM',
  self_harm: 'ALLOW_SAFE',
  sexual: 'ALLOW_ALL'
});

// Define Llama Guard filtering rules for input
const llamaGuardInputFilter = buildLlamaGuard38BFilter('input', ['hate', 'violent_crimes']);

// Define Llama Guard filtering rules for output
const llamaGuardOutputFilter = buildLlamaGuard38BFilter('output', ['hate', 'violent_crimes']);

// Configure filtering with both filters applied
const filteringModuleConfig = {
  input: {
    filters: [azureInputFilter, llamaGuardInputFilter] // Multiple filters applied for input
  },
  output: {
    filters: [azureOutputFilter, llamaGuardOutputFilter] // Multiple filters applied for output
  }
};

const createModelConfig = (modelName: string) => ({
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
    input: inputTranslationConfig,
    output: outputTranslationConfig,
  },
});

const deploymentConfig = {
  resourceGroup: 'default',
};


// Example support request
const support_request = "I am very unhappy  the service. The product stopped working after just one week!";

// Function to generate responses from multiple models
async function generateResponsesForModels(support_request: string) {
    const responses = [];
    for (const modelName of models) {
        console.log(`\n=== Responses for model: ${modelName} ===\n`);

        const modelConfig = createModelConfig(modelName);

        const orchestrationClient = new OrchestrationClient({
            ...deploymentConfig,
            ...modelConfig,
        });
        
        try {
            const response = await orchestrationClient.chatCompletion({
                placeholderValues: { support_text: support_request },
            });

            const content = response.getContent();
            console.log(`Response from ${modelName}:\n`, content);

            responses.push({
                model: modelName,
                response: content,
            });
        } catch (error: any) {
            console.error(`Error with model ${modelName}:`, error.response?.data || error.message);
        }
    }

    writeFileSync(
        'model_responses_js.txt',
        responses.map(res => `Response from model ${res.model}:\n${res.response}\n${'-'.repeat(80)}\n`).join(''),
        'utf-8'
    );
}

// Example usage
generateResponsesForModels(support_request);