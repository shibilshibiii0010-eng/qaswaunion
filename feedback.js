/**
 * QASWA Feedback Dispatcher Engine
 * Direct Firestore real-time storage, Formspree redundancy fallback,
 * honeypot spam protection, and UX toast confirmations.
 */

document.addEventListener('DOMContentLoaded', () => {
    const feedbackForm = document.getElementById('qaswaFeedback');
    const successToast = document.getElementById('successToast');
    const submitBtn = document.getElementById('feedback-submit-btn');

    if (!feedbackForm) return;

    feedbackForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // 1. Spam check (Honeypot)
        const honeypot = document.getElementById('hp_field');
        if (honeypot && honeypot.value) {
            console.warn('Spam submission suppressed.');
            return;
        }

        const nameInput = document.getElementById('fb-name');
        const emailInput = document.getElementById('fb-email');
        const catInput = document.getElementById('fb-category');
        const msgInput = document.getElementById('fb-message');

        const name = nameInput ? nameInput.value.trim() : '';
        const email = emailInput ? emailInput.value.trim() : '';
        const category = catInput ? catInput.value : 'General';
        const message = msgInput ? msgInput.value.trim() : '';

        if (!name || !message) {
            alert('Please provide your name and message.');
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Dispatching...';
        }

        let savedToFirestore = false;

        // 2. Direct Firestore storage for Administrator Review
        if (window.qaswaDB) {
            try {
                await window.qaswaDB.collection('feedback').add({
                    name: name,
                    email: email,
                    category: category,
                    message: message,
                    read: false,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                savedToFirestore = true;
                if (window.logQaswaActivity) {
                    window.logQaswaActivity('Feedback Received', `Feedback from ${name} (${category})`);
                }
            } catch (err) {
                console.warn('Firestore feedback storage error:', err.message);
            }
        }

        // 3. Formspree fallback
        try {
            const formData = new FormData(feedbackForm);
            fetch(feedbackForm.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            }).catch(e => console.warn('Formspree dispatch notice:', e.message));
        } catch (e) {
            // Non-blocking
        }

        // 4. Confirmation UI
        if (successToast) {
            successToast.classList.add('show');
            setTimeout(() => {
                successToast.classList.remove('show');
            }, 5500);
        }

        feedbackForm.reset();

        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Submit Feedback <i class="fas fa-paper-plane"></i>';
        }
    });
});
