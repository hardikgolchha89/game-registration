# 🔗 Simple Google Sheets Integration Guide

## Option 1: Google Apps Script (Recommended - Free & Simple)

### Step 1: Create Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet named "Game Entries"
3. Set up columns:
   - Column A: `First Name`
   - Column B: `Last Name` 
   - Column C: `Phone Number`
   - Column D: `Timestamp`

### Step 2: Create Apps Script
1. In your Google Sheet, go to `Extensions > Apps Script`
2. Replace the default code with this:

```javascript
function doPost(e) {
  try {
    // Parse the incoming data
    const data = JSON.parse(e.postData.contents);
    
    // Get the active spreadsheet
    const sheet = SpreadsheetApp.getActiveSheet();
    
    // Check for duplicate phone numbers
    const phoneRange = sheet.getRange('C:C');
    const phoneValues = phoneRange.getValues();
    
    for (let i = 0; i < phoneValues.length; i++) {
      if (phoneValues[i][0] === data.phone) {
        // Duplicate found
        return ContentService
          .createTextOutput(JSON.stringify({ duplicate: true }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    // No duplicate found, add new entry
    const timestamp = new Date().toISOString();
    sheet.appendRow([data.first, data.last, data.phone, timestamp]);
    
    return ContentService
      .createTextOutput(JSON.stringify({ duplicate: false }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

### Step 3: Deploy the Script
1. Click `Deploy > New deployment`
2. Choose type: `Web app`
3. Execute as: `Me`
4. Who has access: `Anyone`
5. Click `Deploy`
6. Copy the Web app URL

### Step 4: Update Your Config
Update `config.js`:
```javascript
const CONFIG = {
    webhookUrl: 'YOUR_APPS_SCRIPT_URL_HERE', // Paste the URL from step 3
    authHeader: 'not-needed-for-apps-script',
    mockMode: false // Set to false for production
};
```

---

## Option 2: Netlify Functions + Google Sheets API

### Step 1: Create Netlify Function
Create `netlify/functions/submit.js`:

```javascript
const { GoogleSpreadsheet } = require('google-spreadsheet');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const data = JSON.parse(event.body);
    
    // Initialize the sheet
    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID);
    await doc.useServiceAccountAuth({
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
    
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    
    // Check for duplicates
    const rows = await sheet.getRows();
    const existingPhone = rows.find(row => row['Phone Number'] === data.phone);
    
    if (existingPhone) {
      return {
        statusCode: 200,
        body: JSON.stringify({ duplicate: true })
      };
    }
    
    // Add new row
    await sheet.addRow({
      'First Name': data.first,
      'Last Name': data.last,
      'Phone Number': data.phone,
      'Timestamp': new Date().toISOString()
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ duplicate: false })
    };
    
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
```

### Step 2: Set Environment Variables in Netlify
1. Go to your Netlify site dashboard
2. Go to `Site Settings > Environment Variables`
3. Add these variables:
   - `GOOGLE_SHEET_ID`: Your Google Sheet ID
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`: Service account email
   - `GOOGLE_PRIVATE_KEY`: Service account private key

---

## Option 3: Vercel Functions + Google Sheets

### Step 1: Create API Route
Create `api/submit.js`:

```javascript
import { GoogleSpreadsheet } from 'google-spreadsheet';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { first, last, phone } = req.body;
    
    // Initialize the sheet
    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID);
    await doc.useServiceAccountAuth({
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
    
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    
    // Check for duplicates
    const rows = await sheet.getRows();
    const existingPhone = rows.find(row => row['Phone Number'] === phone);
    
    if (existingPhone) {
      return res.status(200).json({ duplicate: true });
    }
    
    // Add new row
    await sheet.addRow({
      'First Name': first,
      'Last Name': last,
      'Phone Number': phone,
      'Timestamp': new Date().toISOString()
    });
    
    return res.status(200).json({ duplicate: false });
    
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
```

---

## 🚀 Quick Start Instructions

### For Beginners (Apps Script - Recommended):

1. **Create Google Sheet** with 4 columns
2. **Copy the Apps Script code** above
3. **Deploy as web app**
4. **Update config.js** with the web app URL
5. **Deploy your form** to Netlify/Vercel
6. **Test it!**

### For Advanced Users:

Choose Netlify Functions or Vercel Functions for more control and better performance.

---

## 🔧 Testing Your Setup

1. **Local Testing**: Keep using the mock server
2. **Production Testing**: 
   - Deploy your form
   - Update config.js
   - Test with different phone numbers
   - Check your Google Sheet

---

## 🛠 Deployment Options

### Netlify (Free):
```bash
# Drag and drop your project folder to netlify.com
# Or connect GitHub repo
```

### Vercel (Free):
```bash
npm i -g vercel
vercel --prod
```

### GitHub Pages (Free):
```bash
# Push to GitHub
# Enable Pages in Settings
```

---

## 📱 Form URL Structure

After deployment, update your `config.js`:

```javascript
const CONFIG = {
    webhookUrl: 'https://your-deployed-function-url',
    authHeader: 'your-secret-key', // Optional for Apps Script
    mockMode: false
};
```

That's it! Your form will now save directly to Google Sheets with duplicate checking.