import { OrchestrationClient } from "@sap-ai-sdk/orchestration";
import { writeFileSync } from "fs";
import xsenv from '@sap/xsenv';
import { models, createModelConfig, deploymentConfig } from './config/model.config.js';

// Load environment variables from default-env.json
xsenv.loadEnv();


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