class WhatsAppTracker {
    constructor() {
        this.isConnected = false;
        this.messages = [];
        this.chats = new Map();
        this.startTime = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadData();
        this.updateUI();
        setInterval(() => this.updateOnlineTime(), 1000);
    }

    bindEvents() {
        document.getElementById('connectBtn').addEventListener('click', () => this.connect());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearData());
        
        // Listen for WhatsApp Web messages (you'll need to scan QR code manually)
        window.addEventListener('message', (e) => this.handleWhatsAppMessage(e));
    }

    connect() {
        this.setStatus('connecting');
        // In a real implementation, you'd open WhatsApp Web and scan QR
        // For demo, simulate connection after 3 seconds
        setTimeout(() => {
            this.isConnected = true;
            this.startTime = new Date();
            this.setStatus('connected');
            this.updateButtons();
        }, 3000);
    }

    setStatus(status) {
        const statusEl = document.getElementById('status');
        statusEl.textContent = status.charAt(0).toUpperCase() + status.slice(1);
        statusEl.className = `status status-${status}`;
    }

    updateButtons() {
        const exportBtn = document.getElementById('exportBtn');
        const clearBtn = document.getElementById('clearBtn');
        exportBtn.disabled = !this.isConnected;
        clearBtn.disabled = !this.isConnected;
    }

    // Simulate message tracking (replace with real WhatsApp Web API)
    handleWhatsAppMessage(event) {
        if (!this.isConnected) return;

        const message = {
            id: Date.now(),
            chatId: `chat_${Math.floor(Math.random() * 1000)}`,
            sender: event.data?.sender || 'Unknown',
            content: event.data?.content || 'Demo message',
            timestamp: new Date(),
            type: 'text'
        };

        this.addMessage(message);
    }

    addMessage(message) {
        this.messages.unshift(message);
        this.updateChatStats(message.chatId, message.sender);
        this.saveData();
        this.updateUI();
    }

    updateChatStats(chatId, sender) {
        if (!this.chats.has(chatId)) {
            this.chats.set(chatId, { name: sender, count: 0, lastMessage: null });
        }
        const chat = this.chats.get(chatId);
        chat.count++;
        chat.lastMessage = new Date();
    }

    updateOnlineTime() {
        if (!this.isConnected || !this.startTime) return;
        
        const now = new Date();
        const diff = now - this.startTime;
        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        
        document.getElementById('onlineTime').textContent = 
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    updateUI() {
        this.updateStats();
        this.renderChats();
        this.renderTimeline();
    }

    updateStats() {
        document.getElementById('totalMessages').textContent = this.messages.length;
        document.getElementById('activeChats').textContent = this.chats.size;
        document.getElementById('todayMessages').textContent = 
            this.messages.filter(m => 
                new Date(m.timestamp).toDateString() === new Date().toDateString()
            ).length;
    }

    renderChats() {
        const chatList = document.getElementById('chatList');
        if (this.chats.size === 0) {
            chatList.innerHTML = '<h3>Recent Chats</h3><div class="no-chats">Connect WhatsApp to see chats</div>';
            return;
        }

        const sortedChats = Array.from(this.chats.entries())
            .sort((a, b) => (b[1].lastMessage || 0) - (a[1].lastMessage || 0))
            .slice(0, 10);

        chatList.innerHTML = '<h3>Recent Chats</h3>' + 
            sortedChats.map(([id, chat]) => `
                <div class="chat-item">
                    <div class="chat-avatar">${chat.name.charAt(0).toUpperCase()}</div>
                    <div class="chat-info">
                        <h4>${chat.name}</h4>
                        <div class="chat-meta">${chat.count} messages</div>
                    </div>
                </div>
            `).join('');
    }

    renderTimeline() {
        const timeline = document.getElementById('messageTimeline');
        if (this.messages.length === 0) {
            timeline.innerHTML = '<h3>Message Timeline</h3><div class="no-data">No messages yet</div>';
            return;
        }

        const recentMessages = this.messages.slice(0, 20);
        timeline.innerHTML = '<h3>Message Timeline</h3>' + 
            recentMessages.map(msg => `
                <div class="message-item">
                    <div>${msg.content.substring(0, 100)}${msg.content.length > 100 ? '...' : ''}</div>
                    <div class="message-time">${new Date(msg.timestamp).toLocaleString()}</div>
                </div>
            `).join('');
    }

    saveData() {
        localStorage.setItem('whatsappTracker', JSON.stringify({
            messages: this.messages,
            chats: Object.fromEntries(this.chats),
            startTime: this.startTime?.toISOString()
        }));
    }

    loadData() {
        const data = localStorage.getItem('whatsappTracker');
        if (data) {
            const parsed = JSON.parse(data);
            this.messages = parsed.messages || [];
            this.chats = new Map(Object.entries(parsed.chats || {}));
            this.startTime = parsed.startTime ? new Date(parsed.startTime) : null;
        }
    }

    exportData() {
        const data = {
            totalMessages: this.messages.length,
            activeChats: this.chats.size,
            messages: this.messages,
            exportDate: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `whatsapp-tracker-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    }

    clearData() {
        if (confirm('Are you sure you want to clear all tracking data?')) {
            localStorage.removeItem('whatsappTracker');
            this.messages = [];
            this.chats.clear();
            this.updateUI();
        }
    }
}

// Demo messages for testing
function simulateMessages() {
    setTimeout(() => {
        tracker.handleWhatsAppMessage({
            data: { sender: 'John Doe', content: 'Hello! How are you?' }
        });
    }, 2000);
    
    setTimeout(() => {
        tracker.handleWhatsAppMessage({
            data: { sender: 'Sarah Wilson', content: 'Meeting at 3 PM?' }
        });
    }, 4000);
}

// Initialize tracker
const tracker = new WhatsAppTracker();

// Simulate some activity for demo
simulateMessages();
setInterval(() => {
    if (Math.random() > 0.95 && tracker.isConnected) {
        tracker.handleWhatsAppMessage({
            data: { 
                sender: `User${Math.floor(Math.random() * 100)}`, 
                content: `Random message ${Math.floor(Math.random() * 1000)}`
            }
        });
    }
}, 10000);