document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const themeToggle = document.getElementById('themeToggle');
    const houseBtns = document.querySelectorAll('.house-btn');
    const sortingHatBtn = document.getElementById('sortingHatBtn');
    const minecraftToggle = document.getElementById('minecraftToggle');
    const logoHeader = document.querySelector('.logo-header');

    // --- Inject Interactive Elements ---
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);

    const cursorLight = document.createElement('div');
    cursorLight.id = 'cursor-light';
    document.body.appendChild(cursorLight);

    // --- Toast Function ---
    window.showToast = function(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'bx-info-circle';
        if (type === 'success') icon = 'bx-check-circle';
        if (type === 'error') icon = 'bx-error-circle';

        toast.innerHTML = `<i class='bx ${icon}'></i> <span>${message}</span>`;
        toastContainer.appendChild(toast);

        // Sound Effect
        playSound('notification');

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    // --- Sound Effects Engine ---
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function playSound(type) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        const now = audioCtx.currentTime;
        
        if (type === 'hover') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(300, now);
            oscillator.frequency.exponentialRampToValueAtTime(500, now + 0.05);
            gainNode.gain.setValueAtTime(0.02, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            oscillator.start(now);
            oscillator.stop(now + 0.05);
        } else if (type === 'click') {
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(600, now);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            oscillator.start(now);
            oscillator.stop(now + 0.1);
        } else if (type === 'notification') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(500, now);
            oscillator.frequency.exponentialRampToValueAtTime(1000, now + 0.1);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            oscillator.start(now);
            oscillator.stop(now + 0.3);
        }
    }

    // Attach sounds
    document.querySelectorAll('button, .house-btn, .theme-toggle-btn, a').forEach(el => {
        el.addEventListener('mouseenter', () => playSound('hover'));
        el.addEventListener('click', () => playSound('click'));
    });

    // --- Creeper Easter Egg Logic ---
    let logoClicks = 0;
    if (logoHeader) {
        logoHeader.style.cursor = 'pointer';
        logoHeader.addEventListener('click', () => {
            logoClicks++;
            if (logoClicks === 5) {
                activateCreeper(logoHeader);
                logoClicks = 0;
            }
        });
    }

    function activateCreeper(element) {
        // 1. Visuals: Turn Green & Shake
        element.classList.add('creeper-imminent');
        
        // 2. Audio: Hiss
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const bufferSize = audioCtx.sampleRate * 1.5;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
        noise.connect(gain);
        gain.connect(audioCtx.destination);
        noise.start();

        // 3. Explosion
        setTimeout(() => {
            element.classList.remove('creeper-imminent');
            element.classList.add('creeper-exploded');
            
            const osc = audioCtx.createOscillator();
            const boomGain = audioCtx.createGain();
            osc.frequency.setValueAtTime(100, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            boomGain.gain.setValueAtTime(1, audioCtx.currentTime);
            boomGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            osc.connect(boomGain);
            boomGain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.5);

            showToast("BOOM!", "error");

            setTimeout(() => {
                element.classList.remove('creeper-exploded');
            }, 3000);
        }, 1500);
    }

    // --- Theme Toggle Logic ---
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if(themeToggle) themeToggle.innerHTML = "<i class='bx bx-sun'></i>";
    } else if (savedTheme && savedTheme.startsWith('theme-')) {
        document.body.classList.add(savedTheme);
    } else if (savedTheme === 'minecraft') {
        document.body.classList.add('minecraft-theme');
    }
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.remove('theme-gryffindor', 'theme-slytherin', 'theme-ravenclaw', 'theme-hufflepuff');
            document.body.classList.remove('minecraft-theme');
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            themeToggle.innerHTML = isDark ? "<i class='bx bx-sun'></i>" : "<i class='bx bx-moon'></i>";
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
    }

    // --- Minecraft Toggle Logic ---
    if (minecraftToggle) {
        minecraftToggle.addEventListener('click', () => {
            document.body.classList.remove('dark-mode');
            document.body.classList.remove('theme-gryffindor', 'theme-slytherin', 'theme-ravenclaw', 'theme-hufflepuff');
            document.body.classList.toggle('minecraft-theme');
            
            const isMinecraft = document.body.classList.contains('minecraft-theme');
            if(themeToggle) themeToggle.innerHTML = "<i class='bx bx-moon'></i>";
            localStorage.setItem('theme', isMinecraft ? 'minecraft' : 'light');

            if (isMinecraft) triggerNetherPortal();
        });
    }

    function triggerNetherPortal() {
        let portal = document.getElementById('nether-portal-overlay');
        if (!portal) {
            portal = document.createElement('div');
            portal.id = 'nether-portal-overlay';
            document.body.appendChild(portal);
        }
        
        portal.classList.add('active');
        
        setTimeout(() => {
            portal.classList.remove('active');
        }, 3000);
    }

    // --- House Buttons Logic ---
    houseBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.id === 'sortingHatBtn') return;
            const house = btn.getAttribute('data-house');
            const themeClass = `theme-${house}`;

            document.body.classList.remove('dark-mode');
            document.body.classList.remove('minecraft-theme');
            document.body.classList.remove('theme-gryffindor', 'theme-slytherin', 'theme-ravenclaw', 'theme-hufflepuff');
            document.body.classList.add(themeClass);

            if(themeToggle) themeToggle.innerHTML = "<i class='bx bx-moon'></i>";
            localStorage.setItem('theme', themeClass);
        });
    });

    // --- Sorting Hat Logic ---
    if (sortingHatBtn) {
        sortingHatBtn.addEventListener('click', () => {
            const houses = ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'];
            let shuffles = 0;
            const maxShuffles = 10;
            
            const interval = setInterval(() => {
                const randomHouse = houses[Math.floor(Math.random() * houses.length)];
                document.body.className = `theme-${randomHouse}`;
                shuffles++;
                
                if (shuffles >= maxShuffles) {
                    clearInterval(interval);
                    const finalHouse = houses[Math.floor(Math.random() * houses.length)];
                    document.body.className = `theme-${finalHouse}`;
                    localStorage.setItem('theme', `theme-${finalHouse}`);
                    alert(`The Sorting Hat has placed you in... ${finalHouse.toUpperCase()}!`);
                }
            }, 100);
        });
    }

    // --- Hogwarts Sparkle Effect ---
    document.addEventListener('mousemove', (e) => {
        // Update Lumos Light
        const x = e.clientX;
        const y = e.clientY;
        cursorLight.style.setProperty('--x', `${x}px`);
        cursorLight.style.setProperty('--y', `${y}px`);

        if (document.body.className.includes('theme-')) {
            if (Math.random() < 0.2) {
                const currentTheme = document.body.className.match(/theme-(\w+)/)[1];
                const sparkle = document.createElement('div');
                sparkle.classList.add('sparkle', currentTheme);
                
                sparkle.style.left = `${e.pageX}px`;
                sparkle.style.top = `${e.pageY}px`;
                
                const tx = (Math.random() - 0.5) * 100;
                const ty = (Math.random() * 100) + 50;
                sparkle.style.setProperty('--tx', `${tx}px`);
                sparkle.style.setProperty('--ty', `${ty}px`);
                
                document.body.appendChild(sparkle);
                
                setTimeout(() => sparkle.remove(), 1000);
            }
        }
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get Values
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const studentId = document.getElementById('studentId').value.trim();
        const department = document.getElementById('department').value.trim();
        const gender = document.getElementById('gender').value;
        const role = document.getElementById('role').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const terms = document.getElementById('terms').checked;

        // --- Validation ---
        
        // Check if passwords match
        if (password !== confirmPassword) {
            showToast("Passwords do not match!", "error");
            return;
        }

        // Check password strength (Basic example: min 6 chars)
        if (password.length < 6) {
            showToast("Password must be at least 6 characters long.", "error");
            return;
        }

        // Check Terms
        if (!terms) {
            showToast("You must agree to the Terms & Conditions.", "error");
            return;
        }

        // Visual Feedback
        const btn = document.querySelector('.btn-register');
        const originalText = btn ? btn.innerHTML : 'Create Account';
        if(btn) {
            btn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Creating Account...";
            btn.disabled = true;
        }

        // --- Local Storage Logic (No Server) ---
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            if (users.some(u => u.email === email)) {
                showToast('User already exists!', "error");
                if(btn) { btn.innerHTML = originalText; btn.disabled = false; }
                return;
            }

            const newUser = { fullName, email, phone, studentId, department, gender, role, password };
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            showToast("Account created successfully! Redirecting...", "success");
            window.location.href = 'login.html';
        }, 1000);
    });

    // --- 3D Tilt Effect for Cards ---
    const cards = document.querySelectorAll('.glass-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -2; // Subtle tilt
            const rotateY = ((x - centerX) / centerX) * 2;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.01)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });
});