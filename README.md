# Game Registration System

A responsive web form for game registration with backend integration using n8n workflows and Google Sheets.

## Features

- 📱 **Mobile-responsive design** with modern UI
- ✅ **Real-time form validation** for all fields
- 📞 **Smart phone number formatting** with international support
- 🤖 **reCAPTCHA integration** for bot protection
- 🔄 **Duplicate detection** via backend API
- 🎨 **Beautiful animations** and loading states
- 🔒 **Security headers** and input sanitization

## Quick Start (Local Testing)

### Prerequisites
- Node.js (version 12 or higher)
- A modern web browser

### 1. Run Locally

```bash
# Clone or download the project files
cd game-registration

# Start both frontend and mock backend
npm run dev
```

This will start:
- Frontend server at `http://localhost:8080`
- Mock API server at `http://localhost:3000`

### 2. Test the Form

1. Open `http://localhost:8080` in your browser
2. Fill out the form with test data
3. Try these phone numbers to test duplicate detection:
   - `+919876543210` (will show duplicate error)
   - `+911234567890` (will show duplicate error)
   - Any other number (will show success)

## Project Structure

```
game-registration/
├── index.html          # Main HTML form
├── script.js           # Frontend JavaScript logic
├── config.js           # Configuration settings
├── server.js           # Frontend file server
├── mock-server.js      # Mock backend API for testing
├── package.json        # Node.js dependencies and scripts
└── README.md           # This file
```

## Configuration

### Frontend Configuration (`config.js`)

```javascript
const CONFIG = {
    webhookUrl: 'http://localhost:3000/api/check-register', // Your n8n webhook URL
    authHeader: 'your-secret-auth-key-here',                // Your auth header value
    recaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI', // Your reCAPTCHA site key
    mockMode: true  // Set to false when using real n8n backend
};
```

### For Production Use

1. **Update `config.js`:**
   - Set `webhookUrl` to your n8n webhook endpoint
   - Set `authHeader` to your secret auth key
   - Set `recaptchaSiteKey` to your reCAPTCHA site key
   - Set `mockMode` to `false`

2. **Get reCAPTCHA keys:**
   - Visit [Google reCAPTCHA](https://www.google.com/recaptcha)
   - Register your domain and get site key

## Backend (n8n Workflow)

### Required n8n Workflow Structure

**Workflow Name:** `CheckAndAddRegistration`

**Nodes:**

1. **Webhook (POST)**
   - Path: `/check-register`
   - Method: POST
   - Headers: Check for `x-auth` header

2. **Google Sheets - Get row(s)**
   - Spreadsheet: `Palladium_Game_Users`
   - Sheet: `Sheet1`
   - Column: `Mobile NUmber`
   - Value: `{{$json.phone}}`

3. **IF Node**
   - Condition: `{{ $items("Google Sheets - Get row(s) in sheet").length > 0 }}`

4. **True Branch (Duplicate):**
   - Webhook Response: `{ "duplicate": true }`

5. **False Branch (New Entry):**
   - Function Node (Add Timestamp):
   ```javascript
   const now = new Date();
   const istOffset = 5.5 * 60 * 60 * 1000;
   const istTime = new Date(now.getTime() + istOffset);
   const timestamp = istTime.toISOString().replace('T', ' ').substring(0, 19);
   return [{
     json: {
       first: $json.first,
       last: $json.last,
       phone: $json.phone,
       time: timestamp
     }
   }];
   ```
   - Google Sheets - Append row
   - Webhook Response: `{ "duplicate": false }`

### Google Sheets Setup

Create a spreadsheet named `Palladium_Game_Users` with these columns:
- Column A: `First Name`
- Column B: `Last Name`
- Column C: `Mobile NUmber` (exact spelling important)
- Column D: `Time of Entry`

## Deployment Options

### Option 1: Netlify (Recommended for Frontend)

1. **Prepare for deployment:**
   ```bash
   # Update config.js with production values
   # Set mockMode to false
   ```

2. **Deploy to Netlify:**
   - Drag and drop the project folder to [Netlify Drop](https://app.netlify.com/drop)
   - Or connect your Git repository

3. **Configure environment:**
   - Update `config.js` with your n8n webhook URL
   - Set up your reCAPTCHA keys

### Option 2: Vercel

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel --prod
   ```

### Option 3: GitHub Pages

1. **Push to GitHub repository**
2. **Enable GitHub Pages** in repository settings
3. **Update config.js** with production URLs

### Option 4: Firebase Hosting

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   ```

2. **Initialize and deploy:**
   ```bash
   firebase init hosting
   firebase deploy
   ```

## Backend Alternatives

### If you don't want to use n8n:

#### Option 1: Firebase Functions + Firestore
- Use Firebase Functions for the API
- Store registrations in Firestore
- Sync with Google Sheets using Google Sheets API

#### Option 2: Netlify Functions
- Create serverless functions for the API
- Use external database (Airtable, Firebase, etc.)

#### Option 3: Vercel Functions
- Similar to Netlify Functions
- Good TypeScript support

## Security Considerations

1. **API Security:**
   - Always use HTTPS in production
   - Implement rate limiting
   - Validate all inputs on backend

2. **reCAPTCHA:**
   - Replace test keys with production keys
   - Configure for your domain

3. **Headers:**
   - Use strong `x-auth` header values
   - Consider JWT tokens for better security

## Testing

### Manual Testing Checklist

- [ ] Form validation (empty fields)
- [ ] Phone number formatting
- [ ] reCAPTCHA verification
- [ ] Duplicate phone detection
- [ ] Success registration flow
- [ ] Mobile responsiveness
- [ ] Error handling

### Test Phone Numbers

For duplicate testing:
- `+919876543210` (duplicate)
- `+911234567890` (duplicate)
- `+919999999999` (new registration)

## Troubleshooting

### Common Issues

1. **CORS errors:**
   - Make sure your n8n webhook allows CORS
   - Check that headers are properly set

2. **reCAPTCHA not working:**
   - Verify site key is correct
   - Check domain configuration

3. **Form submission fails:**
   - Check network tab in browser dev tools
   - Verify webhook URL is accessible
   - Check auth header is included

### Debug Mode

Enable debug logs by opening browser console and setting:
```javascript
localStorage.setItem('debug', 'true');
```

## Support

For issues or questions:
1. Check the browser console for error messages
2. Verify all configuration values
3. Test with the mock server first
4. Check n8n workflow execution logs

## License

MIT License - feel free to modify and use for your projects.