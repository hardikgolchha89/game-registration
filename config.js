// Configuration file for Game Registration
// Update these values based on your deployment

const CONFIG = {
    // Your Google Apps Script URL
    webhookUrl: 'https://script.google.com/a/macros/hungerinc.in/s/AKfycbwy_svzMTaQM90n0dl1b38g2-4hhsTIopxXprHsHs7GRl-ripzKZsBwDzEHYkd9UHNk/exec',
    
    // Not needed for Google Apps Script
    authHeader: 'not-needed',
    
    // Set to false for production
    mockMode: false
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}