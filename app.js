/**
 * WeNak8d.com - Premium Adult Streaming Platform
 * Main Application JavaScript
 */

// ========================================
// Application State
// ========================================
const AppState = {
    currentUser: null,
    isLoggedIn: false,
    userRole: 'user', // user, admin, mod, creator
    isVerified: false,
    pendingVerification: false,
    privacyMode: true,
    coins: 500,
    role: 'user',
    
    // Mock data
    streams: [
        { id: 1, username: 'LunaStar', viewers: 1247, category: 'Popular', status: 'live', private: false },
        { id: 2, username: 'VelvetRose', viewers: 892, category: 'HD', status: 'live', private: false },
        { id: 3, username: 'DiamondQueen', viewers: 0, category: 'Private', status: 'private', private: true, price: 500 },
        { id: 4, username: 'MysticDream', viewers: 456, category: 'New', status: 'live', private: false },
        { id: 5, username: 'StarlightAngel', viewers: 723, category: 'Popular', status: 'live', private: false },
        { id: 6, username: 'EmeraldGoddess', viewers: 0, category: 'Private', status: 'private', private: true, price: 750 },
    ],
    
    pendingUsers: [
        { id: 'abc123', username: 'User_abc123', submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000) },
        { id: 'xyz789', username: 'User_xyz789', submittedAt: new Date(Date.now() - 5 * 60 * 60 * 1000) },
    ],
    
    reports: [
        { id: 1, reporter: 'User_anon456', reportedUser: 'LunaStream', reason: 'Violation of community guidelines', timestamp: new Date(Date.now() - 2 * 60 * 1000), urgent: true },
        { id: 2, reporter: 'User_fan123', reportedUser: 'VelvetRose', reason: 'Repeated spam messages', timestamp: new Date(Date.now() - 15 * 60 * 1000), urgent: false },
    ],
    
    transactions: [
        { id: 1, type: 'Coin Purchase', amount: 500, date: new Date('2026-03-28'), positive: true },
        { id: 2, type: 'Tip to LunaStar', amount: -50, date: new Date('2026-03-27'), positive: false },
        { id:3, type: 'Private Show', amount: -200, date: new Date('2026-03-26'), positive: false },
    ],
    
    favorites: ['LunaStar', 'VelvetRose'],
    
    coinPackages: [
        { amount: 800, price: 8, featured: true },
        { amount: 500, price: 5, featured: false },
        { amount: 300, price: 1, featured: false },
    ],
    
    payoutTiers: [
        { coins: 25000, dollars: 50 },
        { coins: 50000, dollars: 100 },
        { coins: 100000, dollars: 200 },
        { coins: 300000, dollars: 600 },
    ],
    
    nextPayoutDate: getNextFriday(),
};

// ========================================
// Utility Functions
// ========================================
function getNextFriday() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7;
    const nextFriday = new Date(now);
    nextFriday.setDate(now.getDate() + daysUntilFriday);
    return nextFriday;
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

// ========================================
// Preloader
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        document.getElementById('preloader').classList.add('hidden');
    }, 1500);
    
    // Initialize the app
    initApp();
});

function initApp() {
    // Set default privacy mode
    document.getElementById('privacyModeToggle').checked = AppState.privacyMode;
    applyPrivacyMode();
    
    // Populate streams
    renderStreams();
    
    // Update coin display
    updateCoinDisplay();
    
    // Show verification modal if needed
    if (!AppState.isVerified && !AppState.pendingVerification) {
        // Show ID verification modal
    }
}

// ========================================
// Page Navigation
// ========================================
function showPage(pageName) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.style.display = 'none';
    });
    
    // Show requested page
    const targetPage = document.getElementById(pageName + 'Page') || 
                       document.getElementById(pageName.replace('-', '') + 'Panel') ||
                       document.getElementById(pageName.replace('-', '') + 'Page');
    
    if (targetPage) {
        targetPage.style.display = 'block';
    }
    
    // Update nav active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.textContent.toLowerCase().includes(pageName.replace('-', ' '))) {
            link.classList.add('active');
        }
    });
    
    // Close mobile menu
    document.getElementById('mobileNav').classList.remove('active');
    
    // Scroll to top
    window.scrollTo(0, 0);
}

function toggleMobileMenu() {
    document.getElementById('mobileNav').classList.toggle('active');
}

// ========================================
// ID Verification
// ========================================
function showIdVerification() {
    document.getElementById('idVerificationModal').classList.add('active');
}

function hideIdVerification() {
    document.getElementById('idVerificationModal').classList.remove('active');
}

function submitIdVerification(e) {
    e.preventDefault();
    
    const idUpload = document.getElementById('idUpload').files[0];
    const dob = document.getElementById('dob').value;
    const ageConsent = document.getElementById('ageConsent').checked;
    
    if (!idUpload) {
        alert('Please upload your ID document');
        return;
    }
    
    if (!dob) {
        alert('Please enter your date of birth');
        return;
    }
    
    if (!ageConsent) {
        alert('You must confirm you are 18+ and agree to terms');
        return;
    }
    
    // Check age
    const birthDate = new Date(dob);
    const age = Math.floor((new Date() - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
    
    if (age < 18) {
        alert('You must be 18 years or older to use this platform');
        return;
    }
    
    // Submit for verification (mock)
    AppState.pendingVerification = true;
    hideIdVerification();
    showPendingScreen();
}

function showPendingScreen() {
    document.getElementById('idVerificationModal').classList.remove('active');
    document.getElementById('pendingScreen').classList.add('active');
    document.getElementById('mainApp').style.display = 'none';
}

function hidePendingScreen() {
    document.getElementById('pendingScreen').classList.remove('active');
}

function approveUser(userId) {
    // Remove from pending list
    const index = AppState.pendingUsers.findIndex(u => u.id === userId);
    if (index > -1) {
        AppState.pendingUsers.splice(index, 1);
    }
    
    // Re-render admin panel
    renderVerificationQueue();
    alert('User approved successfully!');
}

function rejectUser(userId) {
    // Remove from pending list
    const index = AppState.pendingUsers.findIndex(u => u.id === userId);
    if (index > -1) {
        AppState.pendingUsers.splice(index, 1);
    }
    
    // Re-render admin panel
    renderVerificationQueue();
    alert('User rejected');
}

// ========================================
// Privacy Mode
// ========================================
function togglePrivacyMode() {
    AppState.privacyMode = !AppState.privacyMode;
    applyPrivacyMode();
}

function applyPrivacyMode() {
    const blurElements = document.querySelectorAll('.stream-thumbnail:not(.locked)');
    blurElements.forEach(el => {
        if (AppState.privacyMode) {
            el.classList.add('blurred');
        } else {
            el.classList.remove('blurred');
        }
    });
}

document.getElementById('privacyModeToggle')?.addEventListener('change', togglePrivacyMode);

// ========================================
// Stream Rendering
// ========================================
function renderStreams() {
    const liveGrid = document.getElementById('liveStreamsGrid');
    const privateGrid = document.getElementById('privateStreamsGrid');
    
    if (liveGrid) {
        liveGrid.innerHTML = '';
        AppState.streams.filter(s => !s.private).forEach(stream => {
            liveGrid.innerHTML += createStreamCard(stream);
        });
    }
    
    if (privateGrid) {
        privateGrid.innerHTML = '';
        AppState.streams.filter(s => s.private).forEach(stream => {
            privateGrid.innerHTML += createPrivateCard(stream);
        });
    }
}

function createStreamCard(stream) {
    return `
        <div class="stream-card glass" onclick="openStream('${stream.username}')">
            <div class="stream-thumbnail ${AppState.privacyMode ? 'blurred' : ''}">
                <span class="thumbnail-placeholder">🎥</span>
                <div class="stream-overlay">
                    <span class="live-badge">🔴 LIVE</span>
                    <span class="viewer-count">👁️ ${stream.viewers}</span>
                </div>
            </div>
            <div class="stream-info">
                <div class="streamer-name">
                    <h4>${stream.username}</h4>
                </div>
                <div class="stream-meta">
                    <span class="stream-category">${stream.category}</span>
                    <button class="btn-enter">Watch</button>
                </div>
            </div>
        </div>
    `;
}

function createPrivateCard(stream) {
    return `
        <div class="stream-card private-card glass">
            <div class="stream-thumbnail blurred">
                <span class="lock-icon">🔒</span>
                <span class="thumbnail-placeholder">🎥</span>
            </div>
            <div class="stream-info">
                <div class="streamer-name">
                    <h4>Private: ${stream.username}</h4>
                </div>
                <div class="stream-meta">
                    <span class="stream-price">🪙 ${stream.price}/min</span>
                    <button class="btn-unlock" onclick="unlockPrivate('${stream.username}', ${stream.price})">Unlock</button>
                </div>
            </div>
        </div>
    `;
}

function openStream(username) {
    showPage('stream');
    
    // Update stream page with username
    const streamerName = document.querySelector('.streamer-details h2');
    if (streamerName) {
        streamerName.textContent = username;
    }
    
    // Show tip/report buttons
    document.querySelector('.btn-report').style.display = 'block';
}

function unlockPrivate(username, price) {
    if (AppState.coins >= price) {
        AppState.coins -= price;
        updateCoinDisplay();
        alert(`Unlocked private show with ${username}!`);
    } else {
        alert('Insufficient coins. Please purchase more coins.');
        showPage('coin-store');
    }
}

// ========================================
// Coin System
// ========================================
function updateCoinDisplay() {
    const coinDisplays = document.querySelectorAll('#userCoins');
    coinDisplays.forEach(el => {
        el.textContent = AppState.coins;
    });
}

function purchaseCoins(amount, price) {
    // In real app, this would integrate with payment processor
    AppState.coins += amount;
    updateCoinDisplay();
    alert(`Successfully purchased ${amount} coins for $${price}!`);
}

function selectTipAmount(amount) {
    document.getElementById('customTipAmount').value = amount;
}

function sendTip() {
    const customAmount = parseInt(document.getElementById('customTipAmount').value) || 0;
    
    if (customAmount <= 0) {
        alert('Please select or enter a tip amount');
        return;
    }
    
    if (AppState.coins >= customAmount) {
        AppState.coins -= customAmount;
        updateCoinDisplay();
        closeTipModal();
        alert(`Sent ${customAmount} coins as tip! 💕`);
    } else {
        alert('Insufficient coins');
        showPage('coin-store');
    }
}

function requestPrivateShow() {
    const price = 500; // Example price
    if (AppState.coins >= price) {
        if (confirm(`Start private show for ${price} coins?`)) {
            AppState.coins -= price;
            updateCoinDisplay();
            alert('Private show started! 🔐');
        }
    } else {
        alert('Insufficient coins');
        showPage('coin-store');
    }
}

// ========================================
// Chat System
// ========================================
function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (message) {
        const chatMessages = document.getElementById('chatMessages');
        const currentUser = AppState.currentUser || 'Anonymous';
        
        chatMessages.innerHTML += `
            <div class="chat-message">
                <span class="msg-user">${currentUser}:</span>
                <span class="msg-text">${escapeHtml(message)}</span>
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
        input.value = '';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Enter key sends message
document.getElementById('chatInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendChatMessage();
    }
});

// ========================================
// Report System
// ========================================
function showReportModal() {
    document.getElementById('reportModal').classList.add('active');
}

function closeReportModal() {
    document.getElementById('reportModal').classList.remove('active');
}

function submitReport(e) {
    e.preventDefault();
    
    const reason = document.getElementById('reportReason').value;
    const details = document.getElementById('reportDetails').value;
    
    if (!reason) {
        alert('Please select a reason for the report');
        return;
    }
    
    // Add to reports
    AppState.reports.unshift({
        id: AppState.reports.length + 1,
        reporter: AppState.currentUser || 'Anonymous',
        reportedUser: document.querySelector('.streamer-details h2').textContent,
        reason: reason + (details ? ` - ${details}` : ''),
        timestamp: new Date(),
        urgent: reason === 'inappropriate' || reason === 'violation'
    });
    
    closeReportModal();
    alert('Report submitted. Our team will review it shortly.');
    document.getElementById('reportForm').reset();
}

// ========================================
// Modals
// ========================================
function showTipModal() {
    document.getElementById('tipModal').classList.add('active');
}

function closeTipModal() {
    document.getElementById('tipModal').classList.remove('active');
}

function showLoginModal() {
    document.getElementById('loginModal').classList.add('active');
}

function closeLoginModal() {
    document.getElementById('loginModal').classList.remove('active');
}

function showSignupModal() {
    document.getElementById('signupModal').classList.add('active');
    closeLoginModal();
}

function closeSignupModal() {
    document.getElementById('signupModal').classList.remove('active');
}

function showBecomeCreator() {
    document.getElementById('creatorModal').classList.add('active');
}

function closeCreatorModal() {
    document.getElementById('creatorModal').classList.remove('active');
}

// ========================================
// Auth System
// ========================================
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    // Mock login - in real app, this would validate against backend
    if (username && password) {
        AppState.currentUser = username;
        AppState.isLoggedIn = true;
        
        // Check for admin/mod credentials
        if (username.toLowerCase().includes('admin')) {
            AppState.userRole = 'admin';
            document.querySelector('.btn-admin').style.display = 'block';
            document.getElementById('mobileAdminLink').style.display = 'block';
        } else if (username.toLowerCase().includes('mod')) {
            AppState.userRole = 'mod';
            document.querySelector('.btn-mod').style.display = 'block';
            document.getElementById('mobileModLink').style.display = 'block';
        }
        
        AppState.isVerified = true;
        hidePendingScreen();
        document.getElementById('mainApp').style.display = 'block';
        
        closeLoginModal();
        updateAuthButtons();
    }
}

function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const consent = document.getElementById('signupConsent').checked;
    
    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }
    
    if (!consent) {
        alert('You must agree to the terms');
        return;
    }
    
    // Close signup and show ID verification
    closeSignupModal();
    showIdVerification();
}

function updateAuthButtons() {
    const authButtons = document.querySelector('.auth-buttons');
    if (AppState.isLoggedIn) {
        authButtons.innerHTML = `
            <span class="user-greeting">Hello, ${AppState.currentUser}</span>
            <button class="btn-login" onclick="logout()">Logout</button>
        `;
    }
}

function logout() {
    AppState.currentUser = null;
    AppState.isLoggedIn = false;
    AppState.userRole = 'user';
    document.querySelector('.btn-admin').style.display = 'none';
    document.querySelector('.btn-mod').style.display = 'none';
    document.getElementById('mobileAdminLink').style.display = 'none';
    document.getElementById('mobileModLink').style.display = 'none';
    updateAuthButtons();
    showPage('home');
}

// ========================================
// Creator System
// ========================================
function handleCreatorApplication(e) {
    e.preventDefault();
    
    const stageName = document.getElementById('creatorStageName').value;
    const consentForm = document.getElementById('consentUpload').files[0];
    const creatorConsent = document.getElementById('creatorConsent').checked;
    
    if (!stageName || !consentForm) {
        alert('Please complete all fields and upload consent form');
        return;
    }
    
    if (!creatorConsent) {
        alert('You must confirm you are 18+ and consent to perform');
        return;
    }
    
    // In real app, this would submit to backend for review
    closeCreatorModal();
    alert('Creator application submitted! You will be notified once reviewed.');
    
    // Show payout section in profile
    document.getElementById('creatorPayoutSection').style.display = 'block';
}

// ========================================
// Profile
// ========================================
function showProfileTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.profile-tab-content');
    tabs.forEach(tab => tab.style.display = 'none');
    
    // Show selected tab
    const targetTab = document.getElementById(tabName + 'Tab');
    if (targetTab) {
        targetTab.style.display = 'block';
    }
    
    // Update tab buttons
    const tabButtons = document.querySelectorAll('.profile-tab');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function updateProfile() {
    // Update username display
    const usernameEl = document.getElementById('profileUsername');
    if (usernameEl && AppState.currentUser) {
        usernameEl.textContent = AppState.currentUser;
    }
}

// ========================================
// Admin Panel
// ========================================
function showAdminTab(tabName) {
    // Hide all admin tabs
    const tabs = document.querySelectorAll('.admin-tab-content');
    tabs.forEach(tab => tab.style.display = 'none');
    
    // Show selected tab
    const targetTab = document.getElementById('admin' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
    if (targetTab) {
        targetTab.style.display = 'block';
    }
    
    // Update tab buttons
    const tabButtons = document.querySelectorAll('.admin-tab');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function renderVerificationQueue() {
    const queueList = document.querySelector('.queue-list');
    if (queueList) {
        queueList.innerHTML = AppState.pendingUsers.map(user => `
            <div class="queue-item glass pending">
                <div class="queue-user">
                    <div class="user-avatar">👤</div>
                    <div class="user-info">
                        <h4>${user.username}</h4>
                        <p>Submitted: ${formatTimeAgo(user.submittedAt)}</p>
                    </div>
                </div>
                <div class="queue-id-preview">
                    <div class="id-thumbnail">📄</div>
                </div>
                <div class="queue-actions">
                    <button class="btn-approve" onclick="approveUser('${user.id}')">Approve</button>
                    <button class="btn-reject" onclick="rejectUser('${user.id}')">Reject</button>
                </div>
            </div>
        `).join('');
    }
}

function endStream(streamId) {
    if (confirm('Are you sure you want to end this stream?')) {
        alert('Stream ended successfully');
    }
}

function flagStream(streamId) {
    alert('Stream has been flagged for review');
}

// ========================================
// Mod Panel
// ========================================
function showModTab(tabName) {
    // Hide all mod tabs
    const tabs = document.querySelectorAll('.mod-tab-content');
    tabs.forEach(tab => tab.style.display = 'none');
    
    // Show selected tab
    const targetTab = document.getElementById(tabName);
    if (targetTab) {
        targetTab.style.display = 'block';
    }
    
    // Update tab buttons
    const tabButtons = document.querySelectorAll('.mod-tab');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function freezeStream() {
    alert('Stream frozen temporarily');
}

function viewStream() {
    showPage('stream');
}

function muteAllChat() {
    alert('All chat has been muted');
}

function clearChat() {
    const chatMessages = document.querySelector('.chat-messages-mod');
    if (chatMessages) {
        chatMessages.innerHTML = '<p style="color: var(--text-muted); text-align: center;">Chat cleared by moderator</p>';
    }
}

function slowMode() {
    alert('Slow mode enabled (1 message per 10 seconds)');
}

function deleteMessage(btn) {
    const message = btn.closest('.chat-message');
    if (message) {
        message.remove();
    }
}

function banUser() {
    if (confirm('Are you sure you want to ban this user?')) {
        alert('User has been banned');
    }
}

function restrictUser() {
    alert('User has been restricted');
}

function sendWarning() {
    alert('Warning sent to user');
}

function muteUser() {
    alert('User has been muted');
}

function adjustCoins() {
    const amount = parseInt(document.getElementById('coinAdjustment').value) || 0;
    if (amount > 0) {
        alert(`${amount} coins added to user account`);
    }
}

function removeCoins() {
    const amount = parseInt(document.getElementById('coinAdjustment').value) || 0;
    if (amount > 0) {
        alert(`${amount} coins removed from user account`);
    }
}

function temporaryMute() {
    const duration = document.getElementById('muteDuration').value;
    alert(`User muted for ${duration} minutes`);
}

// ========================================
// Colorado Legal Compliance
// ========================================
function checkCompliance() {
    // This would check all compliance requirements
    console.log('Checking Colorado compliance requirements...');
    
    // Age Verification (already implemented via ID upload)
    // Performer Consent (CRS § 18-7-107) - consent forms required
    // Intimate Deep Fakes - need AI detection (placeholder)
    // Child Protection - 18 USC § 2257 records
    // Business Licensing - check if license required
    // Data Privacy - CPA compliance
    
    return {
        ageVerification: true,
        consentRecords: true,
        deepfakeDetection: false, // Would require AI integration
        childProtection: true,
        businessLicense: false, // Would need check based on location
        dataPrivacy: true
    };
}

// ========================================
// Event Listeners
// ========================================
// ID Verification Form
document.getElementById('idVerificationForm')?.addEventListener('submit', submitIdVerification);

// Login/Signup Forms
document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
document.getElementById('signupForm')?.addEventListener('submit', handleSignup);

// Creator Application
document.getElementById('creatorForm')?.addEventListener('submit', handleCreatorApplication);

// Report Form
document.getElementById('reportForm')?.addEventListener('submit', submitReport);

// Close modals on backdrop click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Escape key closes modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});

// ========================================
// Drag & Drop for File Upload
// ========================================
const dropZone = document.getElementById('dropZone');
if (dropZone) {
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--accent-pink)';
    });
    
    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'rgba(255, 255, 255, 0.2)';
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const input = document.getElementById('idUpload');
            input.files = files;
            dropZone.querySelector('p').textContent = `Selected: ${files[0].name}`;
        }
    });
    
    dropZone.addEventListener('click', () => {
        document.getElementById('idUpload').click();
    });
    
    document.getElementById('idUpload')?.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            dropZone.querySelector('p').textContent = `Selected: ${e.target.files[0].name}`;
        }
    });
}

// ========================================
// Filter Tabs
// ========================================
document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        
        const filter = this.textContent;
        // In real app, this would filter streams
    });
});

// ========================================
// Buy Coins Buttons
// ========================================
document.querySelectorAll('.btn-buy-coins').forEach((btn, index) => {
    btn.addEventListener('click', () => {
        const package = AppState.coinPackages[index];
        if (package) {
            purchaseCoins(package.amount, package.price);
        }
    });
});

// ========================================
// Initialize on load
// ========================================
window.addEventListener('load', () => {
    // Show ID verification on first load (demo mode - auto verify for now)
    // In production, this would check user verification status
    
    // For demo purposes, let's auto-show the main app
    document.getElementById('mainApp').style.display = 'block';
    
    // Render initial data
    renderStreams();
    updateProfile();
});
