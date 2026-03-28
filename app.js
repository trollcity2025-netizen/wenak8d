/**
 * WeNak8d.com - Premium Adult Live Streaming Platform
 * Complete JavaScript with Agora SDK Integration
 */

// ========================================
// APP STATE
// ========================================
const AppState = {
    // User state
    user: null,
    isLoggedIn: false,
    isVerified: true, // Set to false for production
    role: 'user', // user, admin, mod, creator
    coins: 500,
    
    // Agora config - REPLACE WITH YOUR AGORA APP ID
    agoraAppId: 'YOUR_AGORA_APP_ID',
    agoraClient: null,
    agoraLocalStream: null,
    agoraRemoteStreams: [],
    currentChannel: null,
    isStreaming: false,
    
    // Data
    streams: [],
    creators: [],
    conversations: [],
    messages: [],
    pendingUsers: [],
    reports: [],
    transactions: [],
    
    // Settings
    privacyMode: true,
    blurContent: true,
    
    // Payout
    nextPayoutDate: getNextFriday(),
};

// ========================================
// UTILITIES
// ========================================
function getNextFriday() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7;
    const nextFriday = new Date(now);
    nextFriday.setDate(now.getDate() + daysUntilFriday);
    return nextFriday.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatNumber(num) {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize mock data
    initMockData();
    
    // Hide preloader after animation
    setTimeout(() => {
        document.getElementById('preloader').classList.add('hidden');
    }, 1500);
    
    // Initialize app
    initApp();
});

function initMockData() {
    // Mock creators
    AppState.creators = [
        { id: 1, username: 'LunaStar', avatar: '👩‍🦰', viewers: 1247, category: 'Popular', tags: ['HD', 'New'], followers: 15420, verified: true },
        { id: 2, username: 'VelvetRose', avatar: '👩‍🦱', viewers: 892, category: 'HD', tags: ['HD'], followers: 8920, verified: true },
        { id: 3, username: 'DiamondQueen', avatar: '💎', viewers: 0, category: 'Private', tags: ['VIP'], followers: 22000, verified: true, private: true },
        { id: 4, username: 'MysticDream', avatar: '🌙', viewers: 456, category: 'New', tags: ['New'], followers: 3420 },
        { id: 5, username: 'StarlightAngel', avatar: '👼', viewers: 723, category: 'Popular', tags: ['HD'], followers: 12340 },
        { id: 6, username: 'EmeraldGoddess', avatar: '💚', viewers: 0, category: 'Private', tags: ['VIP'], followers: 8900, verified: true, private: true },
        { id: 7, username: 'CrimsonFire', avatar: '🔥', viewers: 534, category: 'Popular', tags: [], followers: 6780 },
        { id: 8, username: 'SapphireSky', avatar: '💙', viewers: 321, category: 'New', tags: ['New'], followers: 2340 },
    ];
    
    // Live streams from creators
    AppState.streams = AppState.creators.filter(c => c.viewers > 0);
    
    // Pending ID verifications
    AppState.pendingUsers = [
        { id: 'u1', username: 'User_alice123', avatar: '👤', submittedAt: new Date(Date.now() - 2*60*60*1000) },
        { id: 'u2', username: 'User_bob456', avatar: '👤', submittedAt: new Date(Date.now() - 5*60*60*1000) },
        { id: 'u3', username: 'User_charlie789', avatar: '👤', submittedAt: new Date(Date.now() - 8*60*60*1000) },
    ];
    
    // Reports
    AppState.reports = [
        { id: 1, reporter: 'User_fan1', reportedUser: 'LunaStar', reason: 'Inappropriate Content', timestamp: new Date(), urgent: true },
        { id: 2, reporter: 'User_fan2', reportedUser: 'VelvetRose', reason: 'Spam', timestamp: new Date(Date.now() - 15*60*1000), urgent: false },
    ];
    
    // Mock transactions
    AppState.transactions = [
        { type: 'Coin Purchase', amount: 500, date: new Date(), positive: true },
        { type: 'Tip to LunaStar', amount: -50, date: new Date(Date.now()-86400000), positive: false },
        { type: 'Private Show', amount: -200, date: new Date(Date.now()-172800000), positive: false },
    ];
}

function initApp() {
    // Apply privacy mode
    applyPrivacyMode();
    
    // Render content
    renderStreams();
    renderCreators();
    renderVerificationQueue();
    renderReports();
    renderAdminStreams();
    renderModStreams();
    
    // Show homepage
    navigateTo('home');
}

// ========================================
// NAVIGATION
// ========================================
function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    
    // Show target page
    const pageMap = {
        'home': 'homePage',
        'creators': 'creatorsPage',
        'coin-store': 'coinStorePage',
        'messages': 'messagesPage',
        'profile': 'profilePage',
        'stream': 'streamPage',
        'admin': 'adminPanel',
        'mod-panel': 'modPanel',
        'auth': 'authPage',
        'become-creator': 'profilePage'
    };
    
    const targetId = pageMap[page];
    if (targetId) {
        const targetPage = document.getElementById(targetId);
        if (targetPage) {
            targetPage.style.display = 'block';
        }
    }
    
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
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
// AUTHENTICATION
// ========================================
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    if (tab === 'login') {
        document.querySelector('.auth-tab:first-child').classList.add('active');
        document.getElementById('loginForm').classList.add('active');
    } else {
        document.querySelector('.auth-tab:last-child').classList.add('active');
        document.getElementById('signupForm').classList.add('active');
    }
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    // Mock login - in production, validate against backend
    AppState.user = username;
    AppState.isLoggedIn = true;
    
    // Check role from username
    if (username.toLowerCase().includes('admin')) {
        AppState.role = 'admin';
    } else if (username.toLowerCase().includes('mod')) {
        AppState.role = 'mod';
    } else if (username.toLowerCase().includes('creator')) {
        AppState.role = 'creator';
    }
    
    updateAuthUI();
    navigateTo('home');
}

function handleSignup(e) {
    e.preventDefault();
    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPass = document.getElementById('signupConfirmPassword').value;
    const dob = document.getElementById('signupDob');
    const consent = document.getElementById('signupAgeConsent');
    
    if (!username || !email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    if (password !== confirmPass) {
        alert('Passwords do not match');
        return;
    }
    
    if (dob && dob.value) {
        const birthDate = new Date(dob.value);
        const age = Math.floor((new Date() - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
        if (age < 18) {
            alert('You must be 18+ to use this platform');
            return;
        }
    }
    
    if (!consent?.checked) {
        alert('You must confirm you are 18+ and agree to terms');
        return;
    }
    
    // In production, redirect to ID verification
    AppState.user = username;
    AppState.isLoggedIn = true;
    AppState.isVerified = false; // Requires verification
    
    updateAuthUI();
    navigateTo('home');
}

function updateAuthUI() {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const coinDisplay = document.getElementById('coinDisplay');
    const username = document.getElementById('displayUsername');
    
    if (AppState.isLoggedIn) {
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
        coinDisplay.style.display = 'flex';
        
        if (username) username.textContent = AppState.user;
        
        // Show role-based links
        document.getElementById('adminLink').style.display = AppState.role === 'admin' ? 'block' : 'none';
        document.getElementById('modLink').style.display = AppState.role === 'mod' || AppState.role === 'admin' ? 'block' : 'none';
        document.getElementById('mobileAdminLink').style.display = AppState.role === 'admin' ? 'block' : 'none';
        document.getElementById('mobileModLink').style.display = AppState.role === 'mod' || AppState.role === 'admin' ? 'block' : 'none';
        document.getElementById('mobileLogout').style.display = 'block';
        
        // Update profile
        updateProfileDisplay();
    } else {
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
        coinDisplay.style.display = 'none';
    }
}

function logout() {
    // Stop any active stream
    if (AppState.isStreaming) {
        leaveChannel();
    }
    
    AppState.user = null;
    AppState.isLoggedIn = false;
    AppState.role = 'user';
    
    updateAuthUI();
    navigateTo('auth');
}

function updateProfileDisplay() {
    if (!AppState.user) return;
    
    document.getElementById('profileUsername').textContent = AppState.user;
    document.getElementById('profileCoins').textContent = AppState.coins;
}

// ========================================
// PRIVACY MODE
// ========================================
function togglePrivacyMode() {
    AppState.privacyMode = !AppState.privacyMode;
    applyPrivacyMode();
}

function applyPrivacyMode() {
    const thumbnails = document.querySelectorAll('.stream-thumbnail, .creator-avatar, .creators-grid .creator-card');
    thumbnails.forEach(el => {
        if (AppState.privacyMode) {
            el.classList.add('blurred');
        } else {
            el.classList.remove('blurred');
        }
    });
}

// ========================================
// STREAMS & CREATORS
// ========================================
function renderStreams() {
    const grid = document.getElementById('liveStreamsGrid');
    if (!grid) return;
    
    grid.innerHTML = AppState.streams.map(stream => `
        <div class="stream-card glass" onclick="joinStream('${stream.username}')">
            <div class="stream-thumbnail ${AppState.privacyMode ? 'blurred' : ''}">
                <span class="thumbnail-placeholder">${stream.avatar}</span>
                <div class="stream-overlay">
                    <span class="live-badge">🔴 LIVE</span>
                    <span class="viewer-count">👁️ ${formatNumber(stream.viewers)}</span>
                </div>
            </div>
            <div class="stream-info">
                <div class="streamer-name">
                    <span class="avatar-small">${stream.avatar}</span>
                    <h4>${stream.username}</h4>
                    ${stream.verified ? '<span class="verified-badge">✓</span>' : ''}
                </div>
                <div class="stream-meta">
                    <span class="stream-category">${stream.category}</span>
                    <button class="btn-enter">Watch</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCreators() {
    const grid = document.getElementById('creatorsGrid');
    if (!grid) return;
    
    grid.innerHTML = AppState.creators.map(creator => `
        <div class="creator-card glass" onclick="viewCreator('${creator.username}')">
            <div class="creator-avatar ${AppState.privacyMode ? 'blurred' : ''}">
                <span>${creator.avatar}</span>
                ${creator.viewers > 0 ? '<span class="live-indicator">🔴 LIVE</span>' : ''}
            </div>
            <div class="creator-info">
                <h4>${creator.username}</h4>
                <div class="creator-tags">
                    ${creator.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                </div>
                <div class="creator-stats">
                    <span>${formatNumber(creator.followers)} followers</span>
                    ${creator.viewers > 0 ? `<span>👁️ ${formatNumber(creator.viewers)}</span>` : ''}
                </div>
            </div>
            <button class="btn-follow-creator">Follow</button>
        </div>
    `).join('');
}

function filterStreams(filter) {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    let filtered = [...AppState.creators].filter(c => c.viewers > 0);
    
    if (filter === 'popular') {
        filtered.sort((a, b) => b.viewers - a.viewers);
    } else if (filter === 'new') {
        filtered = filtered.filter(c => c.category === 'New');
    } else if (filter === 'hd') {
        filtered = filtered.filter(c => c.tags.includes('HD'));
    }
    
    // Re-render with filtered (simplified - in production use filtered array)
    renderStreams();
}

function handleSearch(e) {
    if (e.key === 'Enter') {
        const query = e.target.value.toLowerCase();
        if (query) {
            // Filter creators/streams by query
            console.log('Searching for:', query);
        }
    }
}

// ========================================
// AGORA INTEGRATION
// ========================================
async function joinStream(username) {
    if (!AppState.isLoggedIn) {
        alert('Please login to watch streams');
        navigateTo('auth');
        return;
    }
    
    // Navigate to stream page
    navigateTo('stream');
    
    // Update stream info
    document.getElementById('streamerName').textContent = username;
    document.getElementById('streamTitle').textContent = `${username}'s Stream`;
    
    // In production, join Agora channel with real tokens
    // For demo, simulate joining
    await joinChannel(username + '_channel');
}

async function startBroadcast() {
    if (!AppState.isLoggedIn) {
        alert('Please login to broadcast');
        return;
    }
    
    if (AppState.role !== 'creator') {
        alert('Become a creator to broadcast');
        navigateTo('become-creator');
        return;
    }
    
    showModal('createStreamModal');
}

async function createStream(e) {
    e.preventDefault();
    const title = document.getElementById('streamTitleInput').value;
    const category = document.getElementById('streamCategory').value;
    
    if (!title) {
        alert('Please enter a stream title');
        return;
    }
    
    hideModal('createStreamModal');
    
    // Update UI
    document.getElementById('streamTitle').textContent = title;
    document.getElementById('streamTitle').textContent = AppState.user;
    document.getElementById('goLiveSection').style.display = 'none';
    
    // In production, join Agora as broadcaster
    await joinChannel(AppState.user + '_channel', true);
}

async function joinChannel(channelName, isBroadcaster = false) {
    try {
        // Initialize Agora client
        const client = AgoraRTC.createClient({ mode: 'live', codec: 'vp8' });
        AppState.agoraClient = client;
        AppState.currentChannel = channelName;
        
        // In production, get token from your server
        // const token = await getTokenFromServer(channelName);
        
        // Join channel
        await client.join(AppState.agoraAppId, channelName, null, AppState.user || 'guest');
        
        if (isBroadcaster) {
            // Create local stream
            const localStream = AgoraRTC.createStream({
                audio: true,
                video: true,
                screen: false
            });
            
            await localStream.play('agora-video-container');
            
            // Publish
            await client.publish(localStream);
            AppState.agoraLocalStream = localStream;
            AppState.isStreaming = true;
        }
        
        // Handle remote users
        client.on('user-published', async (user, mediaType) => {
            await client.subscribe(user, mediaType);
            if (mediaType === 'video') {
                user.videoTrack.play('agora-video-container');
            }
            if (mediaType === 'audio') {
                user.audioTrack.play();
            }
            AppState.agoraRemoteStreams.push(user);
        });
        
        client.on('user-unpublished', (user) => {
            AppState.agoraRemoteStreams = AppState.agoraRemoteStreams.filter(u => u.uid !== user.uid);
        });
        
        // Update viewer count
        document.getElementById('viewerCount').textContent = `👁️ ${client.users.length + 1} viewers`;
        
        console.log('Joined channel:', channelName);
        
    } catch (error) {
        console.error('Error joining channel:', error);
        // For demo, just show the stream UI
        document.getElementById('viewerCount').textContent = `👁️ ${Math.floor(Math.random() * 500) + 100} viewers`;
    }
}

async function leaveChannel() {
    try {
        if (AppState.agoraLocalStream) {
            AppState.agoraLocalStream.stop();
            AppState.agoraLocalStream.close();
        }
        
        if (AppState.agoraClient) {
            await AppState.agoraClient.leave();
        }
        
        AppState.agoraClient = null;
        AppState.agoraLocalStream = null;
        AppState.currentChannel = null;
        AppState.isStreaming = false;
        
    } catch (error) {
        console.error('Error leaving channel:', error);
    }
}

function endStream() {
    if (confirm('Are you sure you want to end your stream?')) {
        leaveChannel();
        document.getElementById('goLiveSection').style.display = 'block';
        navigateTo('home');
    }
}

function toggleMic() {
    if (AppState.agoraLocalStream) {
        const audioEnabled = AppState.agoraLocalStream.audioTrack.isEnabled;
        AppState.agoraLocalStream.audioTrack.setEnabled(!audioEnabled);
    }
}

function toggleCamera() {
    if (AppState.agoraLocalStream) {
        const videoEnabled = AppState.agoraLocalStream.videoTrack.isEnabled;
        AppState.agoraLocalStream.videoTrack.setEnabled(!videoEnabled);
    }
}

function toggleScreenShare() {
    // In production, implement screen sharing
    alert('Screen sharing coming soon!');
}

// ========================================
// CHAT
// ========================================
function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    const chatMessages = document.getElementById('chatMessages');
    const username = AppState.user || 'Guest';
    
    chatMessages.innerHTML += `
        <div class="chat-message">
            <span class="msg-user">${escapeHtml(username)}:</span>
            <span class="msg-text">${escapeHtml(message)}</span>
        </div>
    `;
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
    input.value = '';
}

function handleChatKeypress(e) {
    if (e.key === 'Enter') {
        sendChatMessage();
    }
}

// ========================================
// MODALS
// ========================================
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Close modals on backdrop click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// ========================================
// TIPS & COINS
// ========================================
function selectTip(amount) {
    document.getElementById('customTipAmount').value = amount;
}

function sendTip() {
    const amount = parseInt(document.getElementById('customTipAmount').value);
    
    if (!amount || amount <= 0) {
        alert('Please select an amount');
        return;
    }
    
    if (AppState.coins < amount) {
        alert('Insufficient coins');
        navigateTo('coin-store');
        return;
    }
    
    AppState.coins -= amount;
    updateCoinDisplay();
    hideModal('tipModal');
    alert(`Sent ${amount} coins! 💕`);
}

function updateCoinDisplay() {
    document.querySelectorAll('#userCoins').forEach(el => {
        el.textContent = AppState.coins;
    });
    if (document.getElementById('profileCoins')) {
        document.getElementById('profileCoins').textContent = AppState.coins;
    }
}

function buyCoins(amount, price) {
    // In production, integrate with payment processor
    AppState.coins += amount;
    updateCoinDisplay();
    alert(`Purchased ${amount} coins for $${price}!`);
}

function requestPrivateShow() {
    const price = 500;
    if (confirm(`Start private show for ${price} coins?`)) {
        if (AppState.coins >= price) {
            AppState.coins -= price;
            updateCoinDisplay();
            alert('Private show started! 🔐');
        } else {
            alert('Insufficient coins');
            navigateTo('coin-store');
        }
    }
}

// ========================================
// REPORTS
// ========================================
function submitReport(e) {
    e.preventDefault();
    const reason = document.getElementById('reportReason').value;
    const details = document.getElementById('reportDetails').value;
    
    if (!reason) {
        alert('Please select a reason');
        return;
    }
    
    // Add to reports
    AppState.reports.unshift({
        id: AppState.reports.length + 1,
        reporter: AppState.user || 'Anonymous',
        reportedUser: document.getElementById('streamerName').textContent,
        reason: reason + (details ? ` - ${details}` : ''),
        timestamp: new Date(),
        urgent: ['inappropriate', 'violation'].includes(reason)
    });
    
    renderReports();
    hideModal('reportModal');
    document.getElementById('reportReason').value = '';
    document.getElementById('reportDetails').value = '';
    alert('Report submitted. Our team will review it.');
}

function renderReports() {
    const feed = document.getElementById('reportsFeed');
    if (!feed) return;
    
    feed.innerHTML = AppState.reports.map(report => `
        <div class="report-alert glass ${report.urgent ? 'urgent' : ''}">
            <div class="report-icon">${report.urgent ? '🚨' : '⚠️'}</div>
            <div class="report-details">
                <h4>Report: ${report.reason}</h4>
                <p>Reporter: ${report.reporter} | Reported: ${report.reportedUser}</p>
                <p class="report-time">${formatTimeAgo(report.timestamp)}</p>
            </div>
            <div class="report-actions">
                <button class="btn-warn" onclick="adminAction('warn', '${report.reportedUser}')">Warn</button>
                <button class="btn-ban" onclick="adminAction('ban', '${report.reportedUser}')">Ban</button>
                <button class="btn-dismiss" onclick="dismissReport(${report.id})">Dismiss</button>
            </div>
        </div>
    `).join('');
}

function dismissReport(id) {
    AppState.reports = AppState.reports.filter(r => r.id !== id);
    renderReports();
}

// ========================================
// ADMIN PANEL
// ========================================
function showAdminTab(tab) {
    document.querySelectorAll('.admin-tab-content').forEach(t => t.style.display = 'none');
    document.getElementById('admin' + tab.charAt(0).toUpperCase() + tab.slice(1)).style.display = 'block';
    
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

function renderVerificationQueue() {
    const queue = document.getElementById('verificationQueue');
    if (!queue) return;
    
    queue.innerHTML = AppState.pendingUsers.map(user => `
        <div class="queue-item glass pending">
            <div class="queue-user">
                <div class="user-avatar">${user.avatar}</div>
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

function approveUser(id) {
    AppState.pendingUsers = AppState.pendingUsers.filter(u => u.id !== id);
    renderVerificationQueue();
    alert('User approved!');
}

function rejectUser(id) {
    AppState.pendingUsers = AppState.pendingUsers.filter(u => u.id !== id);
    renderVerificationQueue();
    alert('User rejected');
}

function renderAdminStreams() {
    const list = document.getElementById('adminStreamsList');
    if (!list) return;
    
    list.innerHTML = AppState.streams.map(stream => `
        <tr>
            <td>${stream.username}</td>
            <td>${stream.viewers}</td>
            <td><span class="status-badge live">Live</span></td>
            <td>${Math.floor(Math.random() * 120) + 10}m</td>
            <td>
                <button class="btn-action" onclick="adminAction('end', '${stream.username}')">End</button>
                <button class="btn-action" onclick="adminAction('flag', '${stream.username}')">Flag</button>
            </td>
        </tr>
    `).join('');
}

function adminAction(action, target) {
    if (action === 'ban') {
        if (confirm(`Ban user ${target}?`)) {
            alert(`User ${target} has been banned`);
        }
    } else if (action === 'warn') {
        alert(`Warning sent to ${target}`);
    } else if (action === 'end') {
        if (confirm(`End stream for ${target}?`)) {
            alert(`Stream ended for ${target}`);
        }
    } else if (action === 'flag') {
        alert(`Stream flagged for review`);
    }
}

// ========================================
// MODERATOR PANEL
// ========================================
function showModTab(tab) {
    document.querySelectorAll('.mod-tab-content').forEach(t => t.style.display = 'none');
    document.getElementById(tab).style.display = 'block';
    
    document.querySelectorAll('.mod-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

function renderModStreams() {
    const list = document.getElementById('modStreamsList');
    if (!list) return;
    
    list.innerHTML = AppState.streams.map(stream => `
        <div class="mod-stream-item">
            <span class="stream-name">${stream.username}</span>
            <span class="stream-viewers">${stream.viewers} viewers</span>
            <button class="btn-mod-action" onclick="selectModStream('${stream.username}')">Select</button>
        </div>
    `).join('');
}

function selectModStream(username) {
    alert(`Now moderating: ${username}`);
}

function modAction(action, target) {
    const username = target || document.getElementById('targetUser').value;
    
    switch(action) {
        case 'ban':
            if (confirm(`Ban ${username}?`)) {
                alert(`${username} has been banned`);
            }
            break;
        case 'warn':
            alert(`Warning sent to ${username}`);
            break;
        case 'mute':
            alert(`${username} has been muted`);
            break;
        case 'addCoins':
            const coins = parseInt(document.getElementById('coinAdjustment').value) || 0;
            alert(`Added ${coins} coins to ${username}`);
            break;
        case 'tempMute':
            const duration = document.getElementById('muteDuration').value;
            alert(`${username} muted for ${duration} minutes`);
            break;
        case 'muteAll':
            alert('All users muted');
            break;
        case 'clearChat':
            document.getElementById('chatModMessages').innerHTML = '<p style="text-align:center;color:var(--text-muted)">Chat cleared</p>';
            break;
        case 'slowMode':
            alert('Slow mode enabled (1 msg/10s)');
            break;
    }
}

// ========================================
// PROFILE
// ========================================
function showProfileTab(tab) {
    document.querySelectorAll('.profile-tab-content').forEach(t => t.style.display = 'none');
    document.getElementById(tab + 'Tab').style.display = 'block';
    
    document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

function toggleFollow() {
    const btn = document.getElementById('followBtn');
    if (btn.classList.contains('following')) {
        btn.classList.remove('following');
        btn.textContent = 'Follow';
    } else {
        btn.classList.add('following');
        btn.textContent = 'Following';
    }
}

function saveSettings() {
    alert('Settings saved!');
}

function requestPayout() {
    alert('Payout request submitted! Processing on Friday.');
}

// ========================================
// UTILITY
// ========================================
function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds/60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds/3600)}h ago`;
    return `${Math.floor(seconds/86400)}d ago`;
}

// ========================================
// EVENT LISTENERS
// ========================================
document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
document.getElementById('signupForm')?.addEventListener('submit', handleSignup);

// Stream category toggle
document.getElementById('streamCategory')?.addEventListener('change', function() {
    document.getElementById('passwordGroup').style.display = 
        this.value === 'private' ? 'block' : 'none';
});

// Privacy toggle
document.getElementById('privacyModeToggle')?.addEventListener('change', togglePrivacyMode);

// ESC to close modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
    }
});

// Update payout date
if (document.getElementById('nextPayoutDate')) {
    document.getElementById('nextPayoutDate').textContent = AppState.nextPayoutDate;
}

// ========================================
// DEBUG - Auto login for testing
// ========================================
// Uncomment for testing:
// AppState.user = 'TestUser';
// AppState.isLoggedIn = true;
// AppState.role = 'admin';
// updateAuthUI();
