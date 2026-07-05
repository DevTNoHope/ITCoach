import { Amplify } from 'aws-amplify';

export const configureAmplify = () => {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || 'ap-southeast-1_placeholder',
        userPoolClientId: import.meta.env.VITE_COGNITO_APP_CLIENT_ID || 'placeholder',
        signUpVerificationMethod: 'code',
        loginWith: {
          oauth: {
            domain: import.meta.env.VITE_COGNITO_DOMAIN || '',
            scopes: ['email', 'openid', 'profile', 'aws.cognito.signin.user.admin'],
            redirectSignIn: [
              import.meta.env.VITE_OAUTH_REDIRECT_SIGN_IN || 'http://localhost:5173/dashboard'
            ],
            redirectSignOut: [
              import.meta.env.VITE_OAUTH_REDIRECT_SIGN_OUT || 'http://localhost:5173/'
            ],
            responseType: 'code'
          }
        }
      }
    }
  });
  console.log('AWS Amplify configured successfully with OAuth.');
};
