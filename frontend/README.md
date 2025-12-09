# Request Manager Frontend

React application for the Request Manager system.

## Features

- **Public Form:** Anonymous users can submit requests
- **Admin Login:** Secure authentication with AWS Cognito
- **Admin Dashboard:** View all submitted requests
- **Responsive Design:** Works on desktop and mobile devices
- **Modern UI:** Beautiful gradient design with smooth animations

## Technology Stack

- React 18
- TypeScript
- React Router 6
- AWS Amplify (Authentication)
- CSS3 (Custom styles)

## Prerequisites

- Node.js 18+
- npm or yarn

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the `frontend` directory:

```bash
cp .env.example .env
```

Edit `.env` with your AWS resources:

```env
REACT_APP_API_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/prod
REACT_APP_COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
REACT_APP_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
REACT_APP_AWS_REGION=us-east-1
```

### 3. Start Development Server

```bash
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000).

## Available Scripts

### `npm start`

Runs the app in development mode at [http://localhost:3000](http://localhost:3000).

The page will reload when you make changes.

### `npm run build`

Builds the app for production to the `build` folder.

The build is minified and optimized for best performance.

### `npm test`

Launches the test runner in interactive watch mode.

## Project Structure

```
frontend/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── components/         # Reusable components
│   │   └── ProtectedRoute.tsx
│   ├── contexts/           # React contexts
│   │   └── AuthContext.tsx
│   ├── pages/              # Page components
│   │   ├── HomePage.tsx
│   │   ├── AdminLoginPage.tsx
│   │   └── AdminDashboardPage.tsx
│   ├── services/           # API services
│   │   └── api.ts
│   ├── styles/             # CSS files
│   │   ├── HomePage.css
│   │   ├── AdminLoginPage.css
│   │   └── AdminDashboardPage.css
│   ├── App.tsx             # Main app component
│   ├── index.tsx           # Entry point
│   └── index.css           # Global styles
├── package.json
└── tsconfig.json
```

## Routes

- `/` - Home page with public request form
- `/admin/login` - Admin login page
- `/admin/dashboard` - Admin dashboard (protected)

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_API_URL` | API Gateway URL | `https://xxx.execute-api.us-east-1.amazonaws.com/prod` |
| `REACT_APP_COGNITO_USER_POOL_ID` | Cognito User Pool ID | `us-east-1_xxxxxxxxx` |
| `REACT_APP_COGNITO_CLIENT_ID` | Cognito Client ID | `xxxxxxxxxxxxxxxxxx` |
| `REACT_APP_AWS_REGION` | AWS Region | `us-east-1` |

## Authentication

The application uses AWS Cognito for authentication:

1. Admin navigates to `/admin/login`
2. Enters username and password
3. Cognito validates credentials
4. JWT tokens are stored in memory
5. Protected routes check authentication status
6. API calls include the ID token in Authorization header

## Components

### HomePage

Public page with a form to create new requests. Features:
- Form validation
- Success/error messages
- Responsive design

### AdminLoginPage

Login page for administrators. Features:
- Username/password authentication
- Error handling
- Auto-redirect if already authenticated

### AdminDashboardPage

Protected dashboard showing all requests. Features:
- Table view of all requests
- Statistics cards
- Real-time data refresh
- Formatted dates and currency
- Logout functionality

### ProtectedRoute

Higher-order component that protects routes requiring authentication:
- Checks authentication status
- Redirects to login if not authenticated
- Shows loading state during check

## Styling

The application uses custom CSS with:
- Gradient backgrounds
- Modern card-based layouts
- Smooth animations and transitions
- Responsive breakpoints
- Accessible color contrasts

## API Integration

API calls are handled by the `services/api.ts` module:

### Create Request (Public)

```typescript
import { createRequest } from './services/api';

const newRequest = await createRequest({
  nombre: 'Juan Pérez',
  email: 'juan@example.com',
  monto: 5000,
  tipo: 'Préstamo Personal',
  comentarios: 'Test'
});
```

### List Requests (Protected)

```typescript
import { listRequests } from './services/api';
import { useAuth } from './contexts/AuthContext';

const { idToken } = useAuth();
const requests = await listRequests(idToken);
```

## Error Handling

The application handles various error scenarios:

- Network errors
- API errors
- Authentication errors
- Validation errors
- Loading states

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations

- Code splitting with React.lazy (can be added)
- Memoization with React.memo (can be added)
- Optimized images and assets
- Minified production build
- CDN delivery via CloudFront

## Security Considerations

- No sensitive data in localStorage
- HTTPS only
- CORS properly configured
- XSS protection via React
- Secure token handling
- Input sanitization

## Deployment

The frontend is deployed to S3 and served via CloudFront:

```bash
# Build
npm run build

# Deploy to S3
aws s3 sync build/ s3://your-bucket-name --delete

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

Or use the automated deployment script from the project root:

```bash
cd ..
./scripts/deploy.sh
```

## Troubleshooting

### CORS Errors

If you see CORS errors, verify:
- API URL in `.env` is correct
- API Gateway has CORS configured
- Using HTTPS (not HTTP)

### Authentication Errors

If authentication fails:
- Check Cognito User Pool ID and Client ID
- Verify user exists in Cognito
- Check user password is correct
- Ensure user account is confirmed

### API Errors

If API calls fail:
- Check network tab in DevTools
- Verify API Gateway is deployed
- Check Lambda function logs
- Verify DynamoDB table exists

## Future Enhancements

- Add unit tests with Jest
- Add integration tests with React Testing Library
- Implement pagination for large datasets
- Add search and filter functionality
- Add request status updates
- Add email notifications
- Implement offline support with service workers
- Add analytics tracking
- Improve accessibility (ARIA labels, keyboard navigation)
- Add internationalization (i18n)

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT

