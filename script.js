/**
 * Website Interactivity Script
 * Author: Vino Bimo A.
 * Version: 9.1 (Failsafe Loading Fix)
 */
document.addEventListener('DOMContentLoaded', () => {

    const $ = s => document.querySelector(s);
    const $$ = s => Array.from(document.querySelectorAll(s));

    const state = {
        isMobile: window.innerWidth <= 768,
        prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };

    // --- UTILITY ---
    const throttle = (func, limit) => { let inThrottle; return function () { const args = arguments; const context = this; if (!inThrottle) { func.apply(context, args); inThrottle = true; setTimeout(() => inThrottle = false, limit); } }; };

    // --- CORE APP ---
    const App = {
        init() {
            // 1. Prioritas Utama: Hapus Preloader Segera
            this.handlePreloader();

            // 2. Jalankan fitur lain
            this.handleTheme();
            this.initGradient();
            Menu.init();
            ScrollAnimations.init();
            InteractiveEffects.init();
            ActiveNav.init();
            PortfolioFilter.init();
            PortfolioModal.init();
            AnimatedCounters.init();
            ContactForm.init();
            this.handleBackToTop();
        },

        // PERBAIKAN DI SINI: Logika Preloader yang Lebih Aman
        handlePreloader() {
            const preloader = document.getElementById('preloader');
            const body = document.body;

            // Fungsi untuk menghapus loader
            const removeLoader = () => {
                if (!preloader) return;

                // Tambahkan efek fade out
                preloader.style.opacity = '0';

                // Tunggu transisi CSS selesai (0.5s), lalu hapus elemen
                setTimeout(() => {
                    if (preloader.parentNode) {
                        preloader.remove();
                    }
                    body.classList.remove('loading');
                }, 500);
            };

            // CARA 1: Jika halaman sudah selesai loading (Normal)
            window.addEventListener('load', removeLoader);

            // CARA 2 (FAILSAFE): Paksa hapus setelah 1.5 detik jika loading macet
            // Ini mencegah website stuck jika koneksi lambat atau script eksternal error
            setTimeout(removeLoader, 1500);
        },

        handleTheme() {
            const themeBtn = $('#themeBtn');
            const root = document.documentElement;
            // Default ke dark jika belum ada setting
            const savedTheme = localStorage.getItem('theme') || 'dark';

            const setTheme = (theme) => {
                root.setAttribute('data-theme', theme);
                localStorage.setItem('theme', theme);
                if (themeBtn) {
                    themeBtn.textContent = theme === 'light' ? '☀️' : '🌓';
                    themeBtn.setAttribute('aria-pressed', theme === 'light');
                }
            };

            setTheme(savedTheme);

            if (themeBtn) {
                themeBtn.addEventListener('click', () => {
                    const newTheme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
                    setTheme(newTheme);
                });
            }
        },

        initGradient() {
            // Bungkus dalam try-catch agar jika script error, web tidak crash
            try {
                if (typeof GradientAnimator !== 'undefined' && document.getElementById('gradient-canvas')) {
                    new GradientAnimator().init('gradient-canvas');
                }
            } catch (e) {
                console.warn("Gradient animation skipped due to error or missing script.");
            }
        },

        handleBackToTop() {
            const btn = $('.back-to-top-btn');
            if (btn) window.addEventListener('scroll', throttle(() => btn.classList.toggle('visible', window.scrollY > 400), 200));
        }
    };

    // --- MENU ---
    const Menu = {
        init() {
            this.btn = $('#hamburger-btn');
            this.nav = $('#main-nav');
            if (!this.btn || !this.nav) return; // Safety check

            this.btn.addEventListener('click', () => this.toggle());
            this.nav.querySelectorAll('a').forEach(l => l.addEventListener('click', () => this.nav.classList.contains('active') && this.toggle()));
        },
        toggle() {
            const isActive = this.nav.classList.toggle('active');
            this.btn.classList.toggle('active');
            document.body.classList.toggle('no-scroll', isActive);
        }
    };

    // --- ANIMATIONS ---
    const ScrollAnimations = {
        init() {
            // Gunakan fallback jika IntersectionObserver tidak didukung browser lama
            if (!('IntersectionObserver' in window)) {
                document.body.classList.add('no-animations');
                return;
            }

            const obs = new IntersectionObserver((entries, o) => {
                entries.forEach(e => {
                    if (e.isIntersecting) {
                        e.target.classList.add('visible');

                        // Efek Stagger (Berurutan)
                        if (e.target.classList.contains('reveal-stagger')) {
                            const children = e.target.querySelectorAll('.service-card, .project-card, .skill-item, .process-step, .achievement-item, .portfolio-grid > div');
                            children.forEach((c, i) => c.style.transitionDelay = `${i * 0.1}s`);
                        }

                        // Efek Skill Bar
                        if (e.target.classList.contains('skills-grid')) {
                            e.target.querySelectorAll('.skill-progress').forEach(b => b.style.width = b.dataset.width);
                        }
                        o.unobserve(e.target);
                    }
                });
            }, { threshold: 0.1 });

            $$('.reveal, .reveal-stagger, .skills-grid').forEach(el => obs.observe(el));
        }
    };

    // --- EFFECTS ---
    const InteractiveEffects = {
        init() {
            this.typewriter();
            if (state.prefersReducedMotion || state.isMobile) return;
            this.customCursor();
            this.magneticEffect();
        },
        typewriter() {
            const el = $('#typed-job');
            if (!el) return;
            const words = ["Full-Stack Developer", "UI/UX Designer", "Problem Solver"];
            let i = 0, j = 0, isDeleting = false;

            const loop = () => {
                const currentWord = words[i];
                if (!currentWord) return; // Safety check

                el.textContent = currentWord.substring(0, isDeleting ? j-- : j++);

                if (!isDeleting && j === currentWord.length) {
                    isDeleting = true;
                    setTimeout(loop, 2000);
                } else if (isDeleting && j === 0) {
                    isDeleting = false;
                    i = (i + 1) % words.length;
                    setTimeout(loop, 500);
                } else {
                    setTimeout(loop, isDeleting ? 50 : 100);
                }
            };
            loop();
        },
        customCursor() {
            const dot = $('.cursor-dot'), outline = $('.cursor-outline');
            if (!dot || !outline) return;

            window.addEventListener('mousemove', e => {
                // Menggunakan requestAnimationFrame untuk performa lebih baik
                requestAnimationFrame(() => {
                    dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
                    outline.animate({ transform: `translate(${e.clientX}px, ${e.clientY}px)` }, { duration: 500, fill: "forwards" });
                });
            });

            $$('a, button, input, .project-card, .service-card').forEach(el => {
                el.addEventListener('mouseenter', () => outline.classList.add('cursor-interact'));
                el.addEventListener('mouseleave', () => outline.classList.remove('cursor-interact'));
            });
        },
        magneticEffect() {
            $$('.magnetic').forEach(el => {
                el.addEventListener('mousemove', e => {
                    const r = el.getBoundingClientRect();
                    const x = e.clientX - r.left - r.width / 2;
                    const y = e.clientY - r.top - r.height / 2;
                    el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
                });
                el.addEventListener('mouseleave', () => el.style.transform = 'translate(0,0)');
            });
        }
    };

    // --- PORTFOLIO FILTER ---
    const PortfolioFilter = {
        init() {
            const btns = $$('.filter-btn');
            const items = $$('.project-card');
            if (btns.length === 0) return;

            btns.forEach(btn => btn.addEventListener('click', () => {
                btns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;

                items.forEach(item => {
                    const category = item.dataset.category || "";
                    const show = filter === 'all' || category.includes(filter);
                    item.classList.toggle('hidden', !show);
                });
            }));
        }
    };

    // --- PORTFOLIO MODAL ---
    const PortfolioModal = {
        data: {
            "project-1": {
                title: "Nexus E-Commerce",
                cat: "Web Development",
                img: "https://via.placeholder.com/800x500/0d6efd/ffffff?text=Nexus+Store",
                desc: "Platform e-commerce skala penuh yang dibangun untuk menangani ribuan transaksi harian. Fokus utama adalah kecepatan load dan keamanan data pengguna.",
                tech: "Next.js, Node.js, PostgreSQL, Redis",
                res: "Peningkatan konversi 30% dan waktu load di bawah 1.5 detik."
            },
            "project-2": {
                title: "FinTech Dashboard SaaS",
                cat: "Web App",
                img: "https://via.placeholder.com/800x500/5b21b6/ffffff?text=Fintech+Dashboard",
                desc: "Dashboard analitik keuangan untuk klien korporat. Memungkinkan visualisasi arus kas real-time dan pelaporan otomatis.",
                tech: "React, D3.js, Firebase Auth, Tailwind",
                res: "Memangkas waktu pelaporan bulanan tim finance dari 3 hari menjadi 2 jam."
            },
            "project-3": {
                title: "Wanderlust Travel App",
                cat: "UI/UX Design",
                img: "https://via.placeholder.com/800x500/10b981/ffffff?text=Wanderlust+UI",
                desc: "Desain High-Fidelity untuk aplikasi pemesanan perjalanan. Studi kasus mendalam tentang User Flow dari pencarian hingga pembayaran.",
                tech: "Figma, Adobe Illustrator, Protopie",
                res: "Desain terpilih untuk dikembangkan oleh startup travel lokal."
            },
            "project-4": {
                title: "Energi Corp Profile",
                cat: "Corporate Web",
                img: "https://via.placeholder.com/800x500/f59e0b/ffffff?text=Corporate+Web",
                desc: "Website profil perusahaan modern dengan animasi interaktif (GSAP) untuk menceritakan visi misi perusahaan energi hijau.",
                tech: "WordPress Custom Theme, GSAP, PHP",
                res: "Meningkatkan brand awareness dan inquiry klien sebesar 40%."
            },
            "project-5": {
                title: "MediCare System",
                cat: "Health Tech",
                img: "https://via.placeholder.com/800x500/ec4899/ffffff?text=Hospital+System",
                desc: "Digitalisasi sistem rekam medis rumah sakit. Fitur mencakup pendaftaran online, resep dokter digital, dan integrasi BPJS.",
                tech: "Laravel, Vue.js, MySQL",
                res: "Mengurangi antrian fisik pasien hingga 60%."
            },
            "project-6": {
                title: "Smart Home Controller",
                cat: "Mobile App",
                img: "https://via.placeholder.com/800x500/6366f1/ffffff?text=IoT+Controller",
                desc: "Aplikasi mobile hybrid untuk mengontrol perangkat IoT. Menggunakan protokol MQTT untuk komunikasi real-time.",
                tech: "React Native, MQTT, AWS IoT",
                res: "Rating 4.8/5 di Play Store dengan 10k+ unduhan."
            }
        },
        init() {
            this.modal = $('#project-detail-modal');
            if (!this.modal) return;

            this.body = this.modal.querySelector('.modal-body');

            document.addEventListener('click', e => {
                const trigger = e.target.closest('[data-modal-trigger]');
                if (trigger) {
                    e.preventDefault();
                    this.open(trigger.dataset.modalTrigger);
                } else if (e.target === this.modal || e.target.closest('.modal-close-btn')) {
                    this.close();
                }
            });
            document.addEventListener('keydown', e => e.key === 'Escape' && this.close());
        },
        open(id) {
            const d = this.data[id];
            if (!d) return;
            this.body.innerHTML = `
                <span class="modal-cat">${d.cat}</span>
                <h2>${d.title}</h2>
                <img src="${d.img}" alt="${d.title}" loading="lazy">
                <h3>Tentang Proyek</h3><p>${d.desc}</p>
                <h3>Teknologi</h3><p>${d.tech}</p>
                <h3>Hasil</h3><p>${d.res}</p>
            `;
            this.modal.classList.add('active');
            document.body.classList.add('no-scroll');
        },
        close() {
            this.modal.classList.remove('active');
            document.body.classList.remove('no-scroll');
        }
    };

    // --- COUNTERS ---
    const AnimatedCounters = {
        init() {
            const counters = $$('.counter-number');
            if (counters.length === 0) return;

            const obs = new IntersectionObserver(entries => {
                entries.forEach(e => {
                    if (e.isIntersecting) {
                        const el = e.target;
                        const goal = parseInt(el.dataset.goal);
                        let start = 0;
                        const increment = Math.ceil(goal / 50); // Kecepatan animasi

                        const step = () => {
                            start += increment;
                            if (start < goal) {
                                el.textContent = start;
                                requestAnimationFrame(step);
                            } else {
                                el.textContent = goal;
                            }
                        };
                        step();
                        obs.unobserve(el);
                    }
                });
            });
            counters.forEach(c => obs.observe(c));
        }
    };

    // --- CONTACT FORM ---
    const ContactForm = {
        init() {
            const form = $('#contact-form');
            if (!form) return;

            form.addEventListener('submit', async e => {
                e.preventDefault();
                const btn = form.querySelector('button[type="submit"]');
                const status = form.querySelector('.form-status-message');
                const msgInput = $('#message');

                // Validasi Sederhana
                if (msgInput.value.trim().length < 5) {
                    status.textContent = "Pesan terlalu pendek.";
                    status.className = 'form-status-message error';
                    status.style.opacity = '1';
                    return;
                }

                btn.disabled = true;
                btn.textContent = 'Mengirim...';
                status.style.opacity = '0';

                try {
                    const res = await fetch(form.action, {
                        method: 'POST',
                        body: new FormData(form),
                        headers: { 'Accept': 'application/json' }
                    });

                    if (res.ok) {
                        form.reset();
                        status.textContent = "Pesan berhasil terkirim!";
                        status.className = 'form-status-message success';
                    } else {
                        const data = await res.json();
                        status.textContent = data.errors ? data.errors.map(e => e.message).join(', ') : "Gagal mengirim pesan.";
                        status.className = 'form-status-message error';
                    }
                } catch (err) {
                    status.textContent = "Terjadi kesalahan koneksi.";
                    status.className = 'form-status-message error';
                }

                status.style.opacity = '1';
                btn.disabled = false;
                btn.textContent = 'Kirim Pesan';

                setTimeout(() => {
                    status.style.opacity = '0';
                }, 5000);
            });
        }
    };

    // Jalankan Aplikasi
    App.init();
});