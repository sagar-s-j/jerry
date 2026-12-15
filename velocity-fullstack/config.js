/**
 * Velocity frontend runtime config.
 *
 * Local development: leave API_BASE as "".
 *   When served from localhost/127.0.0.1 the app auto-uses http://localhost:3000.
 *
 * Production (static hosting, e.g. GitHub Pages): set API_BASE to your deployed
 * backend origin (no trailing slash), e.g. "https://your-backend.onrender.com".
 * This file is loaded before app.js and is safe to edit per deployment.
 */
window.VELOCITY_CONFIG = {
  API_BASE: ""
};
