import '@testing-library/jest-dom';

process.env.REACT_APP_API_URL = 'http://localhost:3000/api';
process.env.REACT_APP_COGNITO_USER_POOL_ID = 'test-pool-id';
process.env.REACT_APP_COGNITO_CLIENT_ID = 'test-client-id';
process.env.REACT_APP_AWS_REGION = 'us-east-1';
process.env.REACT_APP_RECAPTCHA_SITE_KEY = 'test-recaptcha-key';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});
