import { Amplify } from 'aws-amplify';

export const configureAmplify = () => {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || 'ap-southeast-1_placeholder',
        userPoolClientId: import.meta.env.VITE_COGNITO_APP_CLIENT_ID || 'placeholder',
        signUpVerificationMethod: 'code',
      }
    }
  });
  console.log('AWS Amplify configured successfully.');
};
