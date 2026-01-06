// Frontend Configuration
// This file centralizes all API endpoints and configuration

const config = {
  // API Base URL - from environment variable
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  
  // App Information
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Genius Library',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // API Endpoints
  endpoints: {
    // Auth
    STUDENT_LOGIN: '/api/auth/student/login',
    ADMIN_LOGIN: '/api/auth/admin/login',
    REGISTER_STUDENT: '/api/auth/register',
    
    // Payments
    SUBMIT_PAYMENT: '/api/payments/submit',
    PENDING_PAYMENTS: '/api/payments/pending',
    VERIFY_PAYMENT: '/api/payments',
    
    // Notices
    SEND_NOTICE: '/api/notices/send',
    MY_NOTICES: '/api/notices/my-notices',
    ALL_NOTICES: '/api/notices/all',
    
    // Students
    ALL_STUDENTS: '/api/students/all',
    AVAILABLE_SEATS: '/api/students/available-seats',
    STUDENT_BY_ID: '/api/students',
  }
};

// Helper function to build full URL
export const getApiUrl = (endpoint) => {
  return `${config.API_URL}${endpoint}`;
};

export default config;