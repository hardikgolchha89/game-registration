// Configuration is now loaded from config.js
if (typeof CONFIG === 'undefined') {
    console.error('CONFIG not found. Make sure config.js is loaded before this script.');
}

class GameEntry {
    constructor() {
        this.form = document.getElementById('gameForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.loading = document.getElementById('loading');
        this.message = document.getElementById('message');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        this.form.addEventListener('submit', this.handleSubmit.bind(this));
        
        // Real-time validation
        document.getElementById('firstName').addEventListener('blur', this.validateFirstName.bind(this));
        document.getElementById('lastName').addEventListener('blur', this.validateLastName.bind(this));
        document.getElementById('phone').addEventListener('blur', this.validatePhone.bind(this));
        document.getElementById('phone').addEventListener('input', this.formatPhone.bind(this));
    }

    validateFirstName() {
        const firstName = document.getElementById('firstName').value.trim();
        const errorElement = document.getElementById('firstNameError');
        
        if (!firstName) {
            this.showFieldError(errorElement, 'First name is required');
            return false;
        }
        
        if (firstName.length < 2) {
            this.showFieldError(errorElement, 'First name must be at least 2 characters');
            return false;
        }
        
        if (!/^[a-zA-Z\s]+$/.test(firstName)) {
            this.showFieldError(errorElement, 'First name can only contain letters and spaces');
            return false;
        }
        
        this.hideFieldError(errorElement);
        return true;
    }

    validateLastName() {
        const lastName = document.getElementById('lastName').value.trim();
        const errorElement = document.getElementById('lastNameError');
        
        if (!lastName) {
            this.showFieldError(errorElement, 'Last name is required');
            return false;
        }
        
        if (lastName.length < 2) {
            this.showFieldError(errorElement, 'Last name must be at least 2 characters');
            return false;
        }
        
        if (!/^[a-zA-Z\s]+$/.test(lastName)) {
            this.showFieldError(errorElement, 'Last name can only contain letters and spaces');
            return false;
        }
        
        this.hideFieldError(errorElement);
        return true;
    }

    validatePhone() {
        const phone = document.getElementById('phone').value.trim();
        const errorElement = document.getElementById('phoneError');
        
        if (!phone) {
            this.showFieldError(errorElement, 'Phone number is required');
            return false;
        }
        
        // Regex for international phone format: +{country code}{number} (10-15 digits total)
        const phoneRegex = /^\+\d{10,15}$/;
        
        if (!phoneRegex.test(phone)) {
            this.showFieldError(errorElement, 'Phone number must be in format +91XXXXXXXXXX (10-15 digits)');
            return false;
        }
        
        this.hideFieldError(errorElement);
        return true;
    }

    formatPhone(event) {
        let value = event.target.value;
        
        // Remove all non-digit characters except +
        value = value.replace(/[^\d+]/g, '');
        
        // If it doesn't start with +, add +91
        if (!value.startsWith('+')) {
            if (value.length > 0) {
                value = '+91' + value;
            }
        }
        
        // Limit length
        if (value.length > 16) {
            value = value.substring(0, 16);
        }
        
        event.target.value = value;
    }

    normalizePhone(phone) {
        // Remove all non-digit characters except +
        phone = phone.replace(/[^\d+]/g, '');
        
        // If it starts with +91, return as is
        if (phone.startsWith('+91')) {
            return phone;
        }
        
        // If it starts with 91 (without +), add +
        if (phone.startsWith('91') && phone.length === 12) {
            return '+' + phone;
        }
        
        // If it starts with + but not +91, return as is (international)
        if (phone.startsWith('+')) {
            return phone;
        }
        
        // If it's a 10-digit number, add +91
        if (phone.length === 10) {
            return '+91' + phone;
        }
        
        // Otherwise, add +91 prefix
        return '+91' + phone;
    }

    showFieldError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
        element.parentElement.querySelector('input').style.borderBottomColor = '#dc2626';
    }

    hideFieldError(element) {
        element.style.display = 'none';
        element.parentElement.querySelector('input').style.borderBottomColor = '#e5e5e5';
    }



    showMessage(message, type) {
        this.message.textContent = message;
        this.message.className = `message ${type}`;
        this.message.style.display = 'block';
        
        // Auto-hide success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                this.hideMessage();
            }, 5000);
        }
    }

    hideMessage() {
        this.message.style.display = 'none';
    }

    showLoading() {
        this.loading.style.display = 'block';
        this.submitBtn.disabled = true;
        this.form.style.opacity = '0.7';
    }

    hideLoading() {
        this.loading.style.display = 'none';
        this.submitBtn.disabled = false;
        this.form.style.opacity = '1';
    }

    validateForm() {
        const isFirstNameValid = this.validateFirstName();
        const isLastNameValid = this.validateLastName();
        const isPhoneValid = this.validatePhone();
        
        return isFirstNameValid && isLastNameValid && isPhoneValid;
    }

    async handleSubmit(event) {
        event.preventDefault();
        
        this.hideMessage();
        
        // Validate all fields
        if (!this.validateForm()) {
            this.showMessage('Please fix the errors above before submitting.', 'error');
            return;
        }
        
        // Get form data
        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const phone = this.normalizePhone(document.getElementById('phone').value.trim());
        
        const payload = {
            first: firstName,
            last: lastName,
            phone: phone
        };
        
        console.log('Submitting payload:', payload);
        
        this.showLoading();
        
        try {
            const response = await fetch(CONFIG.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth': CONFIG.authHeader
                },
                body: JSON.stringify(payload)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Response:', result);
            
            if (result.duplicate === true) {
                this.showMessage('Thanks for playing! Only one entry allowed per phone number.', 'error');
            } else if (result.duplicate === false) {
                this.showMessage('Let it begin! Your entry has been recorded.', 'success');
                this.form.reset();
            } else {
                throw new Error('Unexpected response format');
            }
            
        } catch (error) {
            console.error('Submission error:', error);
            this.showMessage('Something went wrong. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new GameEntry();
});