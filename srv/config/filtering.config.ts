import { buildAzureContentSafetyFilter, buildLlamaGuard38BFilter } from "@sap-ai-sdk/orchestration";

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
export const filteringModuleConfig = {
  input: {
    filters: [azureInputFilter, llamaGuardInputFilter] // Multiple filters applied for input
  },
  output: {
    filters: [azureOutputFilter, llamaGuardOutputFilter] // Multiple filters applied for output
  }
};
