/**
 * QASWA Central Firebase & Cloud Infrastructure Configuration
 * Provides unified Firestore instance, real-time synchronization helpers,
 * activity logging, and XSS sanitization across the entire ecosystem.
 */

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCfrBS9gmLIthFTxa88i2S6Q1dqcZwxbYA",
    authDomain: "qaswa-union-91a81.firebaseapp.com",
    projectId: "qaswa-union-91a81",
    storageBucket: "qaswa-union-91a81.firebasestorage.app",
    messagingSenderId: "480598291198",
    appId: "1:480598291198:web:d46e5cf2ac765b5df9abaf",
    measurementId: "G-BCLKHWQZV8"
};

// Initialize Firebase safely
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp(FIREBASE_CONFIG);
}

const qaswaDB = typeof firebase !== 'undefined' && firebase.firestore ? firebase.firestore() : null;

/**
 * XSS prevention and input sanitization helper
 */
function sanitizeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Audit Logger: records system actions into Firestore 'activity_logs'
 */
async function logQaswaActivity(action, details, actor = 'Administrator') {
    if (!qaswaDB) return;
    try {
        await qaswaDB.collection('activity_logs').add({
            action: action,
            details: details,
            actor: actor,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            userAgent: navigator.userAgent.substring(0, 100)
        });
    } catch (e) {
        console.warn('Activity logging silently skipped:', e.message);
    }
}

/**
 * Format timestamps into elegant institutional dates
 */
function formatQaswaDate(timestamp) {
    if (!timestamp) return 'Recent';
    let date;
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
        date = timestamp.toDate();
    } else if (timestamp instanceof Date) {
        date = timestamp;
    } else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
        date = new Date(timestamp);
    } else if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
    } else {
        return 'Recent';
    }

    if (isNaN(date.getTime())) return 'Recent';

    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Export to window
window.qaswaDB = qaswaDB;
window.sanitizeHTML = sanitizeHTML;
window.logQaswaActivity = logQaswaActivity;
window.formatQaswaDate = formatQaswaDate;
