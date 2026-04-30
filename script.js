const AppState = {
    coins: 1500,
    diamonds: 4200,
    currentTab: 'tab-home',
    stream: null,
    userName: "Walter Dev"
};

document.addEventListener('DOMContentLoaded', () => {
    renderContent();
    syncUI();
    setupChatListener();
});

function syncUI() {
    const coinDisplay = document.getElementById('balance-display');
    if (coinDisplay) coinDisplay.innerText = AppState.coins.toLocaleString();

    if (AppState.currentTab === 'tab-profile') {
        const stats = document.querySelectorAll('.stat strong');
        if (stats.length > 0) {
            stats[0].innerText = (AppState.diamonds / 1000).toFixed(1) + "k";
        }
    }
}

function renderContent() {
    const storiesList = document.getElementById('stories-list');
    const mainGrid = document.getElementById('main-grid');
    
    const users = [
        { name: "Saray", img: "https://randomuser.me/api/portraits/women/11.jpg" },
        { name: "Luna", img: "https://randomuser.me/api/portraits/women/22.jpg" },
        { name: "Karla", img: "https://randomuser.me/api/portraits/women/33.jpg" },
        { name: "Mia", img: "https://randomuser.me/api/portraits/women/44.jpg" },
        { name: "Sofia", img: "https://randomuser.me/api/portraits/women/55.jpg" },
        { name: "Emma", img: "https://randomuser.me/api/portraits/women/66.jpg" }
    ];

    if(storiesList) {
        storiesList.innerHTML = users.map(u => `
            <div class="story-circle">
                <div class="inner"><img src="${u.img}" alt="${u.name}"></div>
                <span>${u.name}</span>
            </div>
        `).join('');
    }

    if(mainGrid) {
        mainGrid.innerHTML = users.map(u => `
            <div class="user-card" onclick="switchTab('tab-live', document.querySelectorAll('.nav-btn')[2])">
                <img src="${u.img}" alt="${u.name}" loading="lazy">
                <div class="user-info">
                    <strong>${u.name}, 22</strong>
                    <div class="live-indicator">● En Vivo</div>
                </div>
            </div>
        `).join('');
    }
}

function switchTab(tabId, btn) {
    document.querySelectorAll('.view-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    btn.classList.add('active');
    AppState.currentTab = tabId;

    if (tabId === 'tab-live') {
        startLive();
        addLiveMessage("Sistema", "Conectando al servidor seguro...");
    } else {
        stopLive();
    }

    syncUI();
}

async function startLive() {
    const video = document.getElementById('webcam');
    try {
        AppState.stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "user" }, 
            audio: true 
        });
        if (video) video.srcObject = AppState.stream;
    } catch (e) {
        console.log("No se pudo iniciar la cámara. Verifica permisos.");
    }
}

function stopLive() {
    if (AppState.stream) {
        AppState.stream.getTracks().forEach(track => track.stop());
        AppState.stream = null;
    }
    document.getElementById('live-chat-box').innerHTML = ""; 
}

function sendGift(giftName, cost) {
    if (AppState.coins >= cost) {
        AppState.coins -= cost;
        AppState.diamonds += Math.floor(cost * 0.8); 
        
        syncUI();
        triggerGiftAnimation(giftName);
        addLiveMessage("Tú", `Envió ${giftName} 🎁`);
        
        document.getElementById('gift-modal').style.display = 'none';
    } else {
        alert("Fondos insuficientes. Redirigiendo a billetera.");
        document.getElementById('gift-modal').style.display = 'none';
        openModal('recharge-modal');
    }
}

function recharge(amount) {
    AppState.coins += amount;
    syncUI();
    document.getElementById('recharge-modal').style.display = 'none';
    alert(`¡Recarga exitosa! Se añadieron ${amount} monedas.`);
}

function triggerGiftAnimation(name) {
    const emojis = { 'Rosa': '🌹', 'Bebida': '🍹', 'Estrella': '⭐', 'Diamante': '💎', 'Corona': '👑', 'Castillo': '🏰' };
    const layer = document.getElementById('gift-anim-layer');
    
    if (layer) {
        const ani = document.createElement('div');
        ani.className = 'floating-gift';
        ani.innerText = emojis[name] || '🎁';
        layer.appendChild(ani);
        
        setTimeout(() => ani.remove(), 2500);
    }
}

function addLiveMessage(sender, text) {
    const chat = document.getElementById('live-chat-box');
    if (chat) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'chat-msg';
        msgDiv.innerHTML = `<span class="sender">${sender}:</span> ${text}`;
        chat.appendChild(msgDiv);
        
        chat.scrollTop = chat.scrollHeight;
    }
}

function sendHeart() {
    addLiveMessage("Tú", "Envió un Me Gusta ❤️");
}

function setupChatListener() {
    const input = document.getElementById('chat-input');
    if(input) {
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter' && this.value.trim() !== "") {
                addLiveMessage("Tú", this.value);
                this.value = ""; 
            }
        });
    }
}

function openModal(id) { 
    const modal = document.getElementById(id);
    if(modal) modal.style.display = 'block'; 
}

function closeOnOverlay(e) { 
    if (e.target.classList.contains('modal-overlay')) {
        e.target.style.display = 'none';
    }
}