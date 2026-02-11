document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const navLinks = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.view-section');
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

    // Attach sounds to interactive elements
    document.querySelectorAll('button, .house-btn, .icon-btn, a, .action-btn, .book-3d').forEach(el => {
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
        
        // 2. Audio: Hiss (White Noise + Filter)
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const bufferSize = audioCtx.sampleRate * 1.5; // 1.5 seconds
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

        // 3. Explosion after delay
        setTimeout(() => {
            element.classList.remove('creeper-imminent');
            element.classList.add('creeper-exploded');
            
            // Boom Sound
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

            showToast("BOOM! You found the Creeper!", "error");

            // Reset
            setTimeout(() => {
                element.classList.remove('creeper-exploded');
            }, 3000);
        }, 1500);
    }

    // --- Theme Toggle Logic ---
    // Check for saved theme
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
            // Disable all house themes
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
            
            if(isMinecraft) {
                showToast("Minecraft Theme Activated!", "success");
                triggerNetherPortal();
            }
        });
    }

    // --- House Buttons Logic ---
    houseBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.id === 'sortingHatBtn') return; // Skip sorting hat here
            const house = btn.getAttribute('data-house');
            const themeClass = `theme-${house}`;

            document.body.classList.remove('dark-mode'); // Disable Dark Mode
            document.body.classList.remove('minecraft-theme');
            document.body.classList.remove('theme-gryffindor', 'theme-slytherin', 'theme-ravenclaw', 'theme-hufflepuff');
            document.body.classList.add(themeClass);
            
            if(themeToggle) themeToggle.innerHTML = "<i class='bx bx-moon'></i>"; // Reset dark icon
            localStorage.setItem('theme', themeClass);
        });
    });

    // --- Sorting Hat Logic ---
    if (sortingHatBtn) {
        sortingHatBtn.addEventListener('click', () => {
            // Create Overlay
            const overlay = document.createElement('div');
            overlay.id = 'sorting-overlay';
            overlay.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.95); z-index: 10000;
                display: flex; flex-direction: column; align-items: center; justify-content: center;
                color: #fff; font-family: 'Cinzel', serif; font-size: 3rem; text-align: center;
                transition: opacity 0.5s;
            `;
            overlay.innerHTML = '<div id="sorting-text">Hmm... difficult...</div>';
            document.body.appendChild(overlay);

            const houses = ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'];
            let shuffles = 0;
            const maxShuffles = 20;
            
            const interval = setInterval(() => {
                const randomHouse = houses[Math.floor(Math.random() * houses.length)];
                document.body.className = `theme-${randomHouse}`;
                
                const text = document.getElementById('sorting-text');
                if(text) text.innerText = randomHouse.toUpperCase() + "?";
                
                shuffles++;
                
                if (shuffles >= maxShuffles) {
                    clearInterval(interval);
                    const finalHouse = houses[Math.floor(Math.random() * houses.length)];
                    document.body.className = `theme-${finalHouse}`;
                    localStorage.setItem('theme', `theme-${finalHouse}`);
                    
                    if(text) {
                        text.innerText = finalHouse.toUpperCase() + "!";
                        text.style.color = getComputedStyle(document.body).getPropertyValue('--glow-color');
                        text.style.textShadow = "0 0 20px currentColor";
                        text.style.transform = "scale(1.5)";
                        text.style.transition = "all 0.5s";
                    }

                    setTimeout(() => {
                        overlay.style.opacity = '0';
                        setTimeout(() => overlay.remove(), 500);
                    }, 2000);
                }
            }, 150);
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

    // --- Hogwarts Sparkle Effect ---
    document.addEventListener('mousemove', (e) => {
        // Update Lumos Light
        const x = e.clientX;
        const y = e.clientY;
        cursorLight.style.setProperty('--x', `${x}px`);
        cursorLight.style.setProperty('--y', `${y}px`);

        if (document.body.className.includes('theme-')) {
            // Create sparkles less frequently to save performance
            if (Math.random() < 0.2) {
                const currentTheme = document.body.className.match(/theme-(\w+)/)[1];
                const sparkle = document.createElement('div');
                sparkle.classList.add('sparkle', currentTheme);
                
                // Position at mouse cursor
                sparkle.style.left = `${e.pageX}px`;
                sparkle.style.top = `${e.pageY}px`;
                
                // Random movement direction
                const tx = (Math.random() - 0.5) * 100; // Horizontal spread
                const ty = (Math.random() * 100) + 50;  // Fall down
                sparkle.style.setProperty('--tx', `${tx}px`);
                sparkle.style.setProperty('--ty', `${ty}px`);
                
                document.body.appendChild(sparkle);
                
                // Cleanup after animation
                setTimeout(() => sparkle.remove(), 1000);
            }
        }
    });

    // --- Sidebar Toggle (Mobile) ---
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && sidebar && sidebarToggle) {
            if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });

    // --- Navigation Logic (SPA Feel) ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            link.classList.add('active');

            // Hide all sections
            sections.forEach(section => section.style.display = 'none');

            // Show target section
            const targetId = link.getAttribute('data-target');
            const targetSection = document.getElementById(`view-${targetId}`);
            if (targetSection) {
                targetSection.style.display = 'block';
            } else {
                // Default to dashboard if section not found (e.g. placeholder links)
                document.getElementById('view-dashboard').style.display = 'block';
            }
        });
    });

    // --- Data Management ---
    function fetchStudents() {
        const recentTableBody = document.getElementById('studentTableBody');
        const allTableBody = document.getElementById('allStudentsTableBody');
        const totalCount = document.getElementById('totalStudentsCount');

        // Initial Dummy Data if LocalStorage is empty
        const initialStudents = [
            { name: "Alice Johnson", id: "STU001", class: "10-A", section: "A", attendance: "92%", fees: "Paid" },
            { name: "Bob Smith", id: "STU002", class: "10-B", section: "B", attendance: "85%", fees: "Pending" },
            { name: "Charlie Brown", id: "STU003", class: "9-A", section: "A", attendance: "98%", fees: "Paid" },
            { name: "Diana Prince", id: "STU004", class: "11-C", section: "C", attendance: "75%", fees: "Pending" },
            { name: "Ethan Hunt", id: "STU005", class: "12-A", section: "A", attendance: "88%", fees: "Paid" },
        ];

        let students = JSON.parse(localStorage.getItem('students'));
        
        if (!students || students.length === 0) {
            students = initialStudents;
            localStorage.setItem('students', JSON.stringify(students));
        }

        // Update Count
        if(totalCount) totalCount.innerText = students.length;

        // Clear Tables
        if(recentTableBody) recentTableBody.innerHTML = '';
        if(allTableBody) allTableBody.innerHTML = '';
        
        students.forEach((student, index) => {
            // Determine status class
            const statusClass = student.fees === "Paid" ? "paid" : "pending";

            const rowContent = `
                <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img src="https://ui-avatars.com/api/?name=${student.name}&background=random" style="width:30px;height:30px;border-radius:50%;">
                        ${student.name}
                    </div>
                </td>
                <td>${student.id}</td>
                <td>${student.class}</td>
                <td>${student.section}</td>
                <td>${student.attendance}</td>
                <td><span class="status ${statusClass}">${student.fees}</span></td>
                <td>
                    <i class='bx bx-edit-alt action-btn' onclick="openStudentModal(${index})"></i>
                    <i class='bx bx-trash action-btn' style="color:#ef4444;" onclick="deleteStudent(${index})"></i>
                </td>
            `;

            // Populate Recent Table (Limit to 5)
            if (recentTableBody && index < 5) {
                const row = document.createElement('tr');
                row.innerHTML = rowContent;
                // Make row clickable to view details (except buttons)
                row.addEventListener('click', (e) => {
                    if(!e.target.classList.contains('action-btn')) openStudentModal(index);
                });
                row.style.cursor = 'pointer';
                recentTableBody.appendChild(row);
            }

            // Populate All Students Table
            if (allTableBody) {
                const row = document.createElement('tr');
                row.innerHTML = rowContent;
                allTableBody.appendChild(row);
            }
        });
    }

    // --- Modal & CRUD Logic ---
    const modal = document.getElementById('studentModal');
    const modalForm = document.getElementById('modalStudentForm');

    window.openStudentModal = function(index = null) {
        modal.style.display = 'flex';
        const students = JSON.parse(localStorage.getItem('students')) || [];
        
        if (index !== null) {
            // Edit Mode
            const s = students[index];
            document.getElementById('modalTitle').innerText = 'Edit Student';
            document.getElementById('editIndex').value = index;
            document.getElementById('m_name').value = s.name;
            document.getElementById('m_id').value = s.id;
            document.getElementById('m_class').value = s.class;
            document.getElementById('m_section').value = s.section;
            document.getElementById('m_fees').value = s.fees;
        } else {
            // Add Mode
            document.getElementById('modalTitle').innerText = 'Add New Student';
            document.getElementById('editIndex').value = '';
            modalForm.reset();
        }
    };

    window.closeStudentModal = function() {
        modal.style.display = 'none';
    };
    
    window.closePaymentModal = function() {
        const paymentModal = document.getElementById('paymentModal');
        if(paymentModal) paymentModal.style.display = 'none';
    };

    // Close modal on outside click
    window.onclick = function(event) {
        if (event.target == modal) closeStudentModal();
        if (event.target == document.getElementById('paymentModal')) closePaymentModal();
    };

    // Handle Form Submit
    if (modalForm) {
        modalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const students = JSON.parse(localStorage.getItem('students')) || [];
            const index = document.getElementById('editIndex').value;

            const newStudent = {
                name: document.getElementById('m_name').value,
                id: document.getElementById('m_id').value,
                class: document.getElementById('m_class').value,
                section: document.getElementById('m_section').value,
                attendance: index !== '' ? students[index].attendance : "0%", // Default 0% for new
                fees: document.getElementById('m_fees').value
            };

            if (index !== '') {
                students[index] = { ...students[index], ...newStudent }; // Update
            } else {
                students.push(newStudent); // Add
            }

            localStorage.setItem('students', JSON.stringify(students));
            closeStudentModal();
            fetchStudents();
        });
    }

    // Global Switch View Function
    window.switchView = function(viewName) {
        const link = document.querySelector(`li[data-target="${viewName}"]`);
        if(link) link.click();
    };

    window.deleteStudent = function(index) {
        if(confirm('Are you sure you want to delete this student?')) {
            let students = JSON.parse(localStorage.getItem('students'));
            students.splice(index, 1);
            localStorage.setItem('students', JSON.stringify(students));
            fetchStudents(); // Refresh table
        }
    };

    // --- Payment Modal Logic ---
    const paymentModal = document.getElementById('paymentModal');
    const paymentForm = document.getElementById('paymentForm');

    window.openPaymentModal = function() {
        if(paymentModal) {
            paymentModal.style.display = 'flex';
            // Set today's date as default
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('pay_date').value = today;
        }
    };

    if(paymentForm) {
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast("Payment Recorded Successfully!", "success");
            closePaymentModal();
            // Here you would typically update the fees table or send data to backend
        });
    }

    // --- Initialize Charts ---
    function initCharts() {
        const ctxAttendance = document.getElementById('attendanceChart');
        const ctxPerformance = document.getElementById('performanceChart');

        if (typeof Chart !== 'undefined') {
            // Attendance Chart
            if (ctxAttendance) {
                new Chart(ctxAttendance, {
                    type: 'line',
                    data: {
                        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                        datasets: [{
                            label: 'Attendance Rate',
                            data: [92, 95, 88, 94, 98],
                            borderColor: '#4f46e5',
                            backgroundColor: 'rgba(79, 70, 229, 0.1)',
                            fill: true,
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: true, max: 100 } }
                    }
                });
            }

            // Performance Chart
            if (ctxPerformance) {
                new Chart(ctxPerformance, {
                    type: 'bar',
                    data: {
                        labels: ['Math', 'Science', 'English', 'History', 'Sports'],
                        datasets: [{
                            label: 'Avg Grade',
                            data: [85, 90, 78, 88, 95],
                            backgroundColor: [
                                'rgba(255, 99, 132, 0.7)',
                                'rgba(54, 162, 235, 0.7)',
                                'rgba(255, 206, 86, 0.7)',
                                'rgba(75, 192, 192, 0.7)',
                                'rgba(153, 102, 255, 0.7)'
                            ],
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: { y: { beginAtZero: true, max: 100 } }
                    }
                });
            }
        }
    }
    initCharts();
    fetchStudents();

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

    // --- Potion Brewing Logic ---
    let selectedIngredient = null;

    window.openBrewingModal = function() {
        const modal = document.getElementById('brewingModal');
        if(modal) modal.style.display = 'flex';
    };

    window.closeBrewingModal = function() {
        const modal = document.getElementById('brewingModal');
        if(modal) modal.style.display = 'none';
        // Reset
        selectedIngredient = null;
        const slot = document.getElementById('ingredientSlot');
        if(slot) slot.innerHTML = '';
        const bar = document.querySelector('#brew-progress-bar .fill');
        if(bar) bar.style.width = '0%';
    };

    window.selectIngredient = function(ing) {
        selectedIngredient = ing;
        const slot = document.getElementById('ingredientSlot');
        let icon = '';
        if(ing === 'sugar') icon = "<i class='bx bxs-cube' style='color: #fff;'></i>";
        if(ing === 'golden_carrot') icon = "<i class='bx bxs-carrot' style='color: gold;'></i>";
        if(ing === 'pufferfish') icon = "<i class='bx bxs-fish' style='color: yellow;'></i>";
        if(ing === 'ink_sac') icon = "<i class='bx bxs-droplet' style='color: black;'></i>";
        if(slot) slot.innerHTML = icon;
    };

    window.brewPotion = function() {
        if(!selectedIngredient) {
            showToast("Select an ingredient first!", "error");
            return;
        }
        
        const bar = document.querySelector('#brew-progress-bar .fill');
        if(bar) {
            bar.style.width = '0%';
            bar.style.transition = 'width 2s linear';
            setTimeout(() => { bar.style.width = '100%'; }, 50);
        }
        
        // Finish Brewing
        setTimeout(() => {
            applyPotionEffect(selectedIngredient);
            closeBrewingModal();
            showToast("Potion Brewed & Consumed!", "success");
        }, 2100);
    };

    function applyPotionEffect(ing) {
        document.body.classList.remove('effect-speed', 'effect-night-vision', 'effect-nausea', 'effect-blindness');
        
        let effectClass = '';
        if(ing === 'sugar') effectClass = 'effect-speed';
        if(ing === 'golden_carrot') effectClass = 'effect-night-vision';
        if(ing === 'pufferfish') effectClass = 'effect-nausea';
        if(ing === 'ink_sac') effectClass = 'effect-blindness';
        
        if(effectClass) {
            document.body.classList.add(effectClass);
            setTimeout(() => {
                document.body.classList.remove(effectClass);
                showToast("Potion effect wore off.", "info");
            }, 10000); // 10 seconds duration
        }
    }
});