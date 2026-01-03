// Daily verses and devotionals database
const dailyContent = [
    {
        verse: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
        reference: "John 3:16",
        title: "God's Amazing Love",
        devotional: "Today, take a moment to reflect on the depth of God's love for you. This verse reminds us that God's love isn't conditional—it's freely given. No matter what you're facing today, remember that you are deeply loved by the Creator of the universe. Let this truth transform how you see yourself and others."
    },
    {
        verse: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
        reference: "Proverbs 3:5-6",
        title: "Trust Beyond Understanding",
        devotional: "Life often presents challenges that don't make sense in the moment. This verse calls us to trust God even when we can't see the full picture. Today, surrender your need to understand everything and instead choose to trust in God's perfect wisdom. He sees what you cannot see and is always working for your good."
    },
    {
        verse: "I can do all things through Christ who strengthens me.",
        reference: "Philippians 4:13",
        title: "Strength in Christ",
        devotional: "This isn't just about accomplishing great tasks—it's about finding strength for every moment. Whether you're facing a mountain or a valley today, Christ's strength is available to you. You're not alone in your struggles. Draw near to Him, and you'll find the power to face whatever comes your way."
    },
    {
        verse: "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul.",
        reference: "Psalm 23:1-3",
        title: "The Good Shepherd",
        devotional: "In our busy, noisy world, God invites us to rest. He doesn't drive us relentlessly; He leads us to places of peace and refreshment. Today, allow yourself to be led by the Good Shepherd. Find those moments of quiet where your soul can be restored. You are cared for by One who knows exactly what you need."
    },
    {
        verse: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
        reference: "Romans 8:28",
        title: "God's Purposeful Work",
        devotional: "Even in difficult circumstances, God is at work. This promise doesn't mean everything that happens is good, but that God can weave even our hardest moments into something beautiful. Today, look for ways God might be working in your current situation. Trust that He has not abandoned His purposes for your life."
    },
    {
        verse: "Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.",
        reference: "Psalm 46:10",
        title: "The Power of Stillness",
        devotional: "In a world that demands constant activity, God calls us to be still. This isn't passivity—it's active trust. It's choosing to stop striving and recognize God's sovereignty. Today, carve out time to simply be in God's presence. In the stillness, you'll discover a peace that transcends your circumstances."
    },
    {
        verse: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.",
        reference: "Psalm 34:18",
        title: "God's Nearness in Pain",
        devotional: "If you're hurting today, know that God hasn't left you. He doesn't distance Himself from our pain—He draws near to it. Your broken heart matters to Him. Your crushed spirit doesn't disqualify you from His presence; it actually invites His closeness. Bring your pain to Him today and experience His compassionate presence."
    }
];

// App state
let deferredPrompt;
let currentDayIndex = new Date().getDate() % dailyContent.length;

// DOM Elements
const welcomeScreen = document.getElementById('welcome-screen');
const mainApp = document.getElementById('main-app');
const enterAppBtn = document.getElementById('enter-app');
const installPrompt = document.getElementById('install-prompt');
const installButton = document.getElementById('install-button');
const dismissInstallBtn = document.getElementById('dismiss-install');
const notificationToggle = document.getElementById('notification-toggle');
const notificationStatus = document.getElementById('notification-status');
const shareVerseBtn = document.getElementById('share-verse');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Register service worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed', err));
    }

    // Set current date
    document.getElementById('current-date').textContent = formatDate(new Date());

    // Load daily content
    loadDailyContent();

    // Check notification permission
    checkNotificationPermission();
});

// Welcome screen - Enter app
enterAppBtn.addEventListener('click', () => {
    welcomeScreen.classList.add('hidden');
    mainApp.classList.remove('hidden');
    
    // Show install prompt after a delay if not installed
    setTimeout(() => {
        if (!window.matchMedia('(display-mode: standalone)').matches && !localStorage.getItem('installDismissed')) {
            showInstallPrompt();
        }
    }, 2000);
});

// Install prompt handlers
function showInstallPrompt() {
    if (deferredPrompt) {
        installPrompt.classList.remove('hidden');
    }
}

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
});

installButton.addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`User response: ${outcome}`);
        deferredPrompt = null;
        installPrompt.classList.add('hidden');
    }
});

dismissInstallBtn.addEventListener('click', () => {
    installPrompt.classList.add('hidden');
    localStorage.setItem('installDismissed', 'true');
});

// Load daily content
function loadDailyContent() {
    const content = dailyContent[currentDayIndex];
    
    document.getElementById('verse-text').textContent = `"${content.verse}"`;
    document.getElementById('verse-reference').textContent = content.reference;
    document.getElementById('devotional-title').textContent = content.title;
    document.getElementById('devotional-text').textContent = content.devotional;
}

// Notification handling
notificationToggle.addEventListener('change', async (e) => {
    if (e.target.checked) {
        await requestNotificationPermission();
    } else {
        disableNotifications();
    }
});

async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        showNotificationStatus('Your browser does not support notifications.', 'error');
        notificationToggle.checked = false;
        return;
    }

    try {
        const permission = await Notification.requestPermission();
        
        if (permission === 'granted') {
            showNotificationStatus('Notifications enabled! You\'ll receive daily reminders.', 'success');
            localStorage.setItem('notificationsEnabled', 'true');
            scheduleNotification();
        } else {
            showNotificationStatus('Notification permission denied.', 'error');
            notificationToggle.checked = false;
            localStorage.setItem('notificationsEnabled', 'false');
        }
    } catch (error) {
        showNotificationStatus('Error enabling notifications.', 'error');
        notificationToggle.checked = false;
    }
}

function disableNotifications() {
    localStorage.setItem('notificationsEnabled', 'false');
    showNotificationStatus('Notifications disabled.', 'error');
}

function checkNotificationPermission() {
    if (localStorage.getItem('notificationsEnabled') === 'true' && Notification.permission === 'granted') {
        notificationToggle.checked = true;
        showNotificationStatus('Notifications are enabled.', 'success');
    }
}

function scheduleNotification() {
    // Send a test notification
    if (Notification.permission === 'granted' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(registration => {
            const content = dailyContent[currentDayIndex];
            registration.showNotification('First Fruits - Daily Verse', {
                body: `${content.verse.substring(0, 100)}... - ${content.reference}`,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="80" font-size="80">📖</text></svg>',
                badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="80" font-size="80">📖</text></svg>',
                tag: 'daily-verse',
                requireInteraction: false,
                vibrate: [200, 100, 200]
            });
        });
    }
}

function showNotificationStatus(message, type) {
    notificationStatus.textContent = message;
    notificationStatus.className = `notification-status ${type}`;
}

// Share functionality
shareVerseBtn.addEventListener('click', async () => {
    const content = dailyContent[currentDayIndex];
    const shareText = `"${content.verse}"\n\n- ${content.reference}\n\nFrom First Fruits Daily Devotional`;

    if (navigator.share) {
        try {
            await navigator.share({
                title: 'First Fruits - Daily Verse',
                text: shareText
            });
        } catch (error) {
            console.log('Error sharing:', error);
        }
    } else {
        // Fallback: copy to clipboard
        try {
            await navigator.clipboard.writeText(shareText);
            alert('Verse copied to clipboard!');
        } catch (error) {
            console.log('Error copying:', error);
        }
    }
});

// Utility functions
function formatDate(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Check for updates daily
setInterval(() => {
    const newDayIndex = new Date().getDate() % dailyContent.length;
    if (newDayIndex !== currentDayIndex) {
        currentDayIndex = newDayIndex;
        loadDailyContent();
        
        // Send notification if enabled
        if (localStorage.getItem('notificationsEnabled') === 'true') {
            scheduleNotification();
        }
    }
}, 60000); // Check every minute