/**
 * QASWA Membership Application Controller
 * Handles student registration, duplicate detection,
 * direct Firestore storage into 'join_requests', and status tracking.
 */

document.addEventListener('DOMContentLoaded', () => {
    const joinForm = document.getElementById('joinForm');
    if (!joinForm) return;

    joinForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = document.getElementById('btn-join-submit');
        const name = document.getElementById('join-name').value.trim();
        const email = document.getElementById('join-email').value.trim();
        const phone = document.getElementById('join-phone').value.trim();
        const roll = document.getElementById('join-roll').value.trim();
        const department = document.getElementById('join-department').value;
        const semester = document.getElementById('join-semester').value;
        const skills = document.getElementById('join-skills').value.trim();
        const reason = document.getElementById('join-reason').value.trim();

        if (!name || !email || !roll || !department) {
            alert('Please fill in all mandatory fields.');
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting Application...';
        }

        try {
            if (window.qaswaDB) {
                // 1. Duplicate submission check
                const existingCheck = await window.qaswaDB.collection('join_requests')
                    .where('email', '==', email)
                    .limit(1)
                    .get();

                if (!existingCheck.empty) {
                    alert('An application with this email address has already been submitted and is currently being processed by the administration.');
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Apply For Union Membership <i class="fas fa-arrow-right"></i>';
                    }
                    return;
                }

                // 2. Add to Firestore join_requests collection
                await window.qaswaDB.collection('join_requests').add({
                    name: name,
                    email: email,
                    phone: phone || 'Not provided',
                    roll: roll,
                    department: department,
                    semester: semester || '1st Year',
                    skills: skills || 'General',
                    reason: reason || 'To contribute to class union excellence',
                    status: 'pending',
                    appliedAt: firebase.firestore.FieldValue.serverTimestamp()
                });

                if (window.logQaswaActivity) {
                    window.logQaswaActivity('Membership Application', `New applicant: ${name} (${roll}, ${department})`);
                }
            }

            // Save status in localStorage
            localStorage.setItem('userStatus', 'joined');
            localStorage.setItem('userName', name);

            // Redirect to success page
            window.location.href = 'success.html';

        } catch (err) {
            console.error('Membership submission error:', err);
            // Fallback: save status and still redirect so student is not stranded
            localStorage.setItem('userStatus', 'joined');
            window.location.href = 'success.html';
        }
    });
});
