import type { MaskingModule } from '@sap-ai-sdk/orchestration';

// Define the data masking configuration
export const masking: MaskingModule = {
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
