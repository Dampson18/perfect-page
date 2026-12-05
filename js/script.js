// ========================================
// Global theme management
// ========================================
(function () {
    'use strict';

    var storageKey = 'perfect-page-theme';

    function getPreferredTheme() {
        var savedTheme = localStorage.getItem(storageKey);
        if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function applyTheme(mode, persist) {
        var isDark = mode === 'dark';
        document.body.classList.toggle('dark-mode', isDark);
        document.documentElement.classList.toggle('dark', isDark);
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

        var themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.setAttribute('content', isDark ? '#091520' : '#0A1628');

        document.querySelectorAll('.theme-toggle').forEach(function (button) {
            button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
            button.setAttribute('aria-pressed', isDark ? 'true' : 'false');
            button.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
        });

        if (persist) localStorage.setItem(storageKey, mode);
    }

    function ensureToggle(container) {
        if (container.querySelector('.theme-toggle')) return;
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'theme-toggle';
        button.innerHTML = '<i class="fas fa-moon" aria-hidden="true"></i><i class="fas fa-sun" aria-hidden="true"></i>';
        var hamburger = container.querySelector('.hamburger');
        if (hamburger) container.insertBefore(button, hamburger);
        else container.appendChild(button);
    }

    document.querySelectorAll('.nav-actions').forEach(ensureToggle);
    applyTheme(getPreferredTheme(), false);

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('.nav-actions').forEach(ensureToggle);
        applyTheme(getPreferredTheme(), false);
    });

    document.addEventListener('click', function (event) {
        var button = event.target.closest('.theme-toggle');
        if (!button) return;
        var next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        applyTheme(next, true);
    });

    window.addEventListener('storage', function (event) {
        if (event.key === storageKey) applyTheme(getPreferredTheme(), false);
    });
})();

// ========================================
// PERFECT PAGE FREIGHT - COMPLETE JAVASCRIPT
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    
    'use strict';

    if (!document.querySelector('link[rel="icon"]')) {
        const favicon = document.createElement('link');
        favicon.rel = 'icon';
        favicon.type = 'image/x-icon';
        favicon.href = 'images/perfect-page-logo.ico';
        document.head.appendChild(favicon);
    }

    const companyEmail = 'perfectpagefreightlogistics@gmail.com';
    const founderEmail = 'Bernard.dodoo@yahoo.com';
    document.querySelectorAll('a[href^="mailto:info@perfectpagefreight.com"]').forEach((link) => {
        link.href = `mailto:${companyEmail}`;
        link.textContent = companyEmail;
        const separator = document.createTextNode(' · ');
        const founderLink = document.createElement('a');
        founderLink.href = `mailto:${founderEmail}`;
        founderLink.textContent = founderEmail;
        link.after(separator, founderLink);
    });

    const hasLocalBusinessSchema = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some((schema) => {
        try {
            const data = JSON.parse(schema.textContent);
            const types = Array.isArray(data['@type']) ? data['@type'] : [data['@type']];
            return types.some((type) => type === 'LocalBusiness' || type === 'LogisticsBusiness');
        } catch (error) {
            return false;
        }
    });
    if (!hasLocalBusinessSchema) {
        const businessSchema = document.createElement('script');
        businessSchema.type = 'application/ld+json';
        businessSchema.textContent = JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LogisticsBusiness',
            name: 'Perfect Page Freight Logistics',
            url: 'https://www.perfectpagefreight.com/',
            telephone: '+233245359395',
            email: companyEmail,
            address: { '@type': 'PostalAddress', addressLocality: 'Accra', addressCountry: 'GH' },
            areaServed: [{ '@type': 'Country', name: 'Ghana' }, { '@type': 'Place', name: 'West Africa' }]
        });
        document.head.appendChild(businessSchema);
    }
    document.querySelectorAll('script[type="application/ld+json"]').forEach((schema) => {
        try {
            const data = JSON.parse(schema.textContent);
            const updateEmail = (value) => {
                if (!value || typeof value !== 'object') return;
                Object.keys(value).forEach((key) => {
                    if (key === 'email' && value[key] === 'info@perfectpagefreight.com') value[key] = companyEmail;
                    else updateEmail(value[key]);
                });
            };
            updateEmail(data);
            schema.textContent = JSON.stringify(data);
        } catch (error) {
            // Leave non-JSON-LD script content untouched.
        }
    });

    // Replace the placeholder with the real GA4 measurement ID when ready.
    const analyticsId = 'G-XXXXXXXXXX';
    if (analyticsId !== 'G-XXXXXXXXXX') {
        const analyticsScript = document.createElement('script');
        analyticsScript.async = true;
        analyticsScript.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsId}`;
        document.head.appendChild(analyticsScript);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function() { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', analyticsId);
    }

    // ========================================
    // SHIPMENT TRACKING LOOKUP
    // ========================================

    const trackingForm = document.getElementById('trackingForm');
    const trackingInput = document.getElementById('trackingReference');
    const trackingMessage = document.getElementById('trackingMessage');
    const trackingResult = document.getElementById('trackingResult');

    if (trackingForm && trackingInput && trackingResult) {
        const whatsappUrl = (reference) => `https://wa.me/233245359395?text=${encodeURIComponent(`Hi Perfect Page Freight, please confirm the latest status for reference ${reference}.`)}`;
        const milestones = ['Booked', 'In Transit', 'At Port', 'Customs Cleared', 'Delivered'];

        function lookupShipment(reference) {
            const normalizedReference = reference.trim().toUpperCase();
            if (!/^[A-Z0-9][A-Z0-9./-]{4,34}$/.test(normalizedReference)) {
                trackingResult.hidden = true;
                trackingMessage.textContent = 'Enter a valid container, Bill of Lading, Air Waybill, or booking reference (5–35 letters/numbers).';
                trackingMessage.className = 'tracking-message error';
                trackingInput.focus();
                return;
            }

            trackingInput.value = normalizedReference;
            trackingResult.hidden = false;
            trackingResult.replaceChildren();

            const heading = document.createElement('h3');
            heading.textContent = `Reference: ${normalizedReference}`;
            const notice = document.createElement('p');
            notice.textContent = 'No live carrier or company shipment database is connected to this website yet. These milestones are shown as checkpoints only; dispatch must confirm the actual shipment status.';
            const timeline = document.createElement('ol');
            timeline.className = 'tracking-timeline tracking-checkpoints';
            milestones.forEach((label) => {
                const item = document.createElement('li');
                item.className = 'tracking-milestone upcoming';
                item.textContent = `${label} — awaiting confirmation`;
                timeline.appendChild(item);
            });
            const escalation = document.createElement('a');
            escalation.className = 'btn btn-primary';
            escalation.href = whatsappUrl(normalizedReference);
            escalation.target = '_blank';
            escalation.rel = 'noopener noreferrer';
            escalation.textContent = 'Send reference to dispatch on WhatsApp';
            trackingResult.append(heading, notice, timeline, escalation);

            trackingMessage.textContent = 'Reference captured. Contact dispatch for verified milestones.';
            trackingMessage.className = 'tracking-message success';
            const url = new URL(window.location.href);
            url.searchParams.set('reference', normalizedReference);
            window.history.replaceState({}, '', url);
        }

        trackingForm.addEventListener('submit', (event) => {
            event.preventDefault();
            lookupShipment(trackingInput.value);
        });

        const initialReference = new URLSearchParams(window.location.search).get('reference');
        if (initialReference) lookupShipment(initialReference);
    }

    // ========================================
    // CBM / CHARGEABLE WEIGHT CALCULATOR
    // ========================================

    const freightCalculator = document.getElementById('freightCalculator');
    if (freightCalculator) {
        freightCalculator.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!freightCalculator.reportValidity()) return;
            const values = new FormData(freightCalculator);
            const length = Number(values.get('length'));
            const width = Number(values.get('width'));
            const height = Number(values.get('height'));
            const quantity = Number(values.get('quantity'));
            const actualWeight = Number(values.get('weight'));
            const cbm = (length * width * height * quantity) / 1000000;
            const volumetricWeight = (length * width * height * quantity) / 6000;
            const chargeableWeight = Math.max(actualWeight, volumetricWeight);
            const result = document.getElementById('calculatorResult');
            const quoteLink = document.getElementById('calculatorQuoteLink');
            result.textContent = `Estimated total volume: ${cbm.toFixed(3)} m³ · volumetric weight: ${volumetricWeight.toFixed(1)} kg · estimated chargeable weight: ${chargeableWeight.toFixed(1)} kg. Carrier rules may differ.`;
            result.hidden = false;
            const params = new URLSearchParams({
                length: String(length), width: String(width), height: String(height),
                quantity: String(quantity), weight: String(actualWeight.toFixed(1)),
                chargeableWeight: chargeableWeight.toFixed(1), cbm: cbm.toFixed(3),
                volumetricWeight: volumetricWeight.toFixed(1)
            });
            quoteLink.href = `quote.html?${params.toString()}`;
            quoteLink.hidden = false;
        });
    }

    // ========================================
    // GUIDED MULTI-STEP QUOTE FORM
    // ========================================

    const quoteSteps = Array.from(document.querySelectorAll('[data-quote-step]'));
    const quoteNext = document.getElementById('quoteNext');
    const quotePrevious = document.getElementById('quotePrevious');
    const quoteSubmit = document.getElementById('quoteSubmit');
    const quoteFormStatus = document.getElementById('quoteFormStatus');
    let activeQuoteStep = 0;

    function showQuoteStep(index) {
        activeQuoteStep = index;
        quoteSteps.forEach((step, stepIndex) => {
            const active = stepIndex === index;
            step.hidden = !active;
            step.classList.toggle('is-active', active);
        });
        document.querySelectorAll('[data-step-indicator]').forEach((indicator) => {
            const active = Number(indicator.dataset.stepIndicator) === index;
            indicator.classList.toggle('is-active', active);
            if (active) indicator.setAttribute('aria-current', 'step');
            else indicator.removeAttribute('aria-current');
        });
        if (quotePrevious) quotePrevious.hidden = index === 0;
        if (quoteNext) quoteNext.hidden = index === quoteSteps.length - 1;
        if (quoteSubmit) quoteSubmit.hidden = index !== quoteSteps.length - 1;
        if (quoteFormStatus) quoteFormStatus.textContent = `Step ${index + 1} of ${quoteSteps.length}`;
    }

    if (quoteSteps.length && quoteNext && quotePrevious) {
        quoteNext.addEventListener('click', () => {
            const fields = Array.from(quoteSteps[activeQuoteStep].querySelectorAll('input, select, textarea'));
            const invalid = fields.find((field) => !field.checkValidity());
            if (invalid) {
                invalid.reportValidity();
                return;
            }
            showQuoteStep(Math.min(activeQuoteStep + 1, quoteSteps.length - 1));
        });
        quotePrevious.addEventListener('click', () => showQuoteStep(Math.max(activeQuoteStep - 1, 0)));
        showQuoteStep(0);

        const quoteParams = new URLSearchParams(window.location.search);
        ['length', 'width', 'height', 'quantity', 'weight'].forEach((name) => {
            const field = document.getElementById(name);
            const value = quoteParams.get(name);
            if (field && value) field.value = value;
        });
        const dimensions = ['length', 'width', 'height'].map((name) => quoteParams.get(name));
        if (quoteFormStatus && dimensions.every(Boolean) && quoteParams.has('cbm')) {
            quoteFormStatus.textContent = `Calculator details loaded: ${quoteParams.get('cbm')} m³, ${quoteParams.get('volumetricWeight')} kg volumetric weight. Step 1 of ${quoteSteps.length}`;
        }
        const quoteMessage = document.getElementById('message');
        if (quoteMessage && quoteParams.has('cbm')) {
            quoteMessage.value = `Calculator estimate: ${quoteParams.get('cbm')} m³ total CBM; ${quoteParams.get('volumetricWeight')} kg volumetric weight; ${quoteParams.get('chargeableWeight')} kg estimated chargeable weight (carrier rules may differ).`;
        }
    }
    
    // ========================================
    // 1. MOBILE HAMBURGER MENU - FIXED
    // ========================================
    
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger && navMenu) {
        hamburger.setAttribute('role', 'button');
        hamburger.setAttribute('tabindex', '0');
        hamburger.setAttribute('aria-label', 'Toggle navigation menu');
        hamburger.setAttribute('aria-controls', 'navMenu');
        hamburger.setAttribute('aria-expanded', 'false');
        // Toggle menu on hamburger click
        hamburger.addEventListener('click', function(e) {
            e.stopPropagation();
            const expanded = !this.classList.contains('active');
            this.classList.toggle('active', expanded);
            navMenu.classList.toggle('active', expanded);
            this.setAttribute('aria-expanded', String(expanded));
            document.body.classList.toggle('no-scroll', expanded);
        });
        hamburger.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                this.click();
            }
        });
        
        // Close menu when a nav link is clicked
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (this.closest('.dropdown')) {
                    return;
                }
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('no-scroll');
            });
        });
    }

    if (!document.querySelector('.mobile-conversion-bar')) {
        const conversionBar = document.createElement('nav');
        conversionBar.className = 'mobile-conversion-bar';
        conversionBar.setAttribute('aria-label', 'Quick contact actions');
        conversionBar.innerHTML = '<a class="conversion-call" href="tel:+233245359395"><i class="fas fa-phone" aria-hidden="true"></i><span>Call Dispatch</span></a><a class="conversion-whatsapp" href="https://wa.me/233245359395?text=Hi%20Perfect%20Page%20Freight%2C%20I%20would%20like%20a%20freight%20quote." target="_blank" rel="noopener noreferrer"><i class="fab fa-whatsapp" aria-hidden="true"></i><span>WhatsApp Quote</span></a>';
        document.body.appendChild(conversionBar);
    }
    
    // ========================================
    // 2. MOBILE DROPDOWN TOGGLE
    // ========================================
    
    const dropdowns = document.querySelectorAll('.dropdown');
    
    dropdowns.forEach(dropdown => {
        const link = dropdown.querySelector('.nav-link');
        if (link) {
            link.addEventListener('click', function(e) {
                // Only on mobile
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    e.stopPropagation();
                    dropdown.classList.toggle('active');
                }
            });
        }
    });

    if (navMenu && !navMenu.querySelector('.resource-dropdown')) {
        const resourceItem = document.createElement('li');
        resourceItem.className = 'dropdown resource-dropdown';
        resourceItem.innerHTML = `<a href="resources.html" class="nav-link">Resources <i class="fas fa-chevron-down"></i></a>
            <ul class="dropdown-menu">
                <li><a href="resources.html"><i class="fas fa-book-open"></i> Logistics Resources</a></li>
                <li><a href="shipping-guide.html"><i class="fas fa-route"></i> Shipping Guide</a></li>
                <li><a href="faq.html"><i class="fas fa-circle-question"></i> FAQ &amp; Help</a></li>
            </ul>`;
        navMenu.insertBefore(resourceItem, navMenu.lastElementChild);
        resourceItem.querySelector('.nav-link').addEventListener('click', function(e) {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                e.stopPropagation();
                resourceItem.classList.toggle('active');
            }
        });
    }

    const serviceMenu = navMenu && navMenu.querySelector('.dropdown:not(.resource-dropdown) .dropdown-menu');
    if (serviceMenu && !serviceMenu.querySelector('a[href="customs-clearing.html"]')) {
        serviceMenu.insertAdjacentHTML('beforeend', `<li><a href="customs-clearing.html"><i class="fas fa-passport"></i> Customs Clearing</a></li>
            <li><a href="fleet-assets.html"><i class="fas fa-truck-ramp-box"></i> Fleet &amp; Assets</a></li>
            <li><a href="warehousing.html"><i class="fas fa-warehouse"></i> Warehousing</a></li>
            <li><a href="tracking.html"><i class="fas fa-location-crosshairs"></i> Shipment Tracking</a></li>`);
    }

    document.querySelectorAll('.footer').forEach(footer => {
        if (!footer.querySelector('.footer-social')) {
            const social = document.createElement('div');
            social.className = 'footer-social';
            social.innerHTML = '<a href="https://wa.me/233245359395" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i class="fab fa-whatsapp" aria-hidden="true"></i></a>';
            const firstColumn = footer.querySelector('.footer-col');
            if (firstColumn) firstColumn.appendChild(social);
        }

        footer.querySelectorAll('.footer-social a').forEach(link => {
            const label = link.getAttribute('aria-label');
            if (label === 'WhatsApp') {
                link.href = 'https://wa.me/233245359395';
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
            } else link.remove();
        });

        footer.querySelectorAll('a[href="#"]').forEach(link => {
            const label = link.textContent.trim().toLowerCase();
            if (label.includes('customs')) link.href = 'customs-clearing.html';
            if (label.includes('warehouse')) link.href = 'warehousing.html';
        });
    });

    document.querySelectorAll('.social-links-row a[href="#"], .social-links a[href="#"]').forEach(link => {
        if (link.getAttribute('aria-label') === 'WhatsApp') {
            link.href = 'https://wa.me/233245359395';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        } else link.remove();
    });
    document.querySelectorAll('.social-links-row, .social-links').forEach(container => {
        if (!container.querySelector('a')) container.remove();
    });
    
    // Close mobile menu on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('no-scroll');
        }
    });
    
    // Close mobile menu on click outside
    document.addEventListener('click', function(e) {
        if (navMenu && navMenu.classList.contains('active')) {
            const isClickInsideNav = navMenu.contains(e.target);
            const isClickOnHamburger = hamburger.contains(e.target);
            
            if (!isClickInsideNav && !isClickOnHamburger) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('no-scroll');
            }
        }
    });
    
    // ========================================
    // 3. HEADER SCROLL EFFECT
    // ========================================
    
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
        
        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // ========================================
    // 4. COUNTER ANIMATION
    // ========================================
    
    const statNumbers = document.querySelectorAll('.stat-number, .stats-row .stat .number');

    function formatStat(element, value) {
        const label = element.parentElement.querySelector('.label, .stat-label');
        const suffix = label && label.textContent.toLowerCase().includes('satisfaction') ? '%' : '+';
        return `${value.toLocaleString()}${suffix}`;
    }
    
    if ('IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const countTo = Number(target.getAttribute('data-count'));
                    if (!Number.isFinite(countTo)) return;
                    animateCounter(target, countTo);
                    counterObserver.unobserve(target);
                }
            });
        }, { threshold: 0.5 });
        
        statNumbers.forEach(stat => {
            counterObserver.observe(stat);
        });
    } else {
        statNumbers.forEach(stat => {
            const countTo = Number(stat.getAttribute('data-count'));
            if (Number.isFinite(countTo)) stat.textContent = formatStat(stat, countTo);
        });
    }
    
    function animateCounter(element, target) {
        let current = 0;
        const increment = Math.ceil(target / 60);
        const duration = 1500;
        const steps = Math.ceil(duration / 16);
        let step = 0;
        
        const timer = setInterval(() => {
            step++;
            current += increment;
            
            if (step >= steps || current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            element.textContent = formatStat(element, current);
        }, 16);
    }
    
    // ========================================
    // 5. SMOOTH SCROLL FOR ANCHOR LINKS
    // ========================================
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ========================================
    // 6. ACTIVE NAV LINK HIGHLIGHT
    // ========================================
    
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        } else if (currentPage === '' && href === 'index.html') {
            link.classList.add('active');
        }
    });
    
    // ========================================
    // 7. FORM VALIDATION & SUBMISSION
    // ========================================
    
    const quoteForm = document.getElementById('quoteForm');
    const contactForm = document.getElementById('contactForm');
    if (quoteForm && quoteSteps.length) quoteForm.dataset.wizardEnhanced = 'true';

    function submitForm(form, submitButton, successMessageId) {
        const originalText = submitButton.innerHTML;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
        submitButton.disabled = true;

        fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' }
        })
            .then((response) => {
                if (!response.ok) throw new Error('The form provider returned an unsuccessful response.');
                const contentType = response.headers.get('content-type') || '';
                if (!contentType.includes('application/json')) return;
                return response.json().then((result) => {
                    if (result.success === false) throw new Error('The form provider could not accept the submission.');
                });
            })
            .then(() => {
                form.style.display = 'none';
                const successMessage = document.getElementById(successMessageId);
                if (successMessage) successMessage.style.display = 'block';
                form.reset();
            })
            .catch(() => {
                submitButton.innerHTML = 'Could not send — please try again';
                submitButton.style.background = '#EF4444';
                submitButton.disabled = false;
                window.setTimeout(() => {
                    submitButton.innerHTML = originalText;
                    submitButton.style.background = '';
                }, 4000);
            });
    }
    
    // Function to validate form
    function validateForm(form) {
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        
        form.querySelectorAll('.error-message').forEach(el => el.remove());
        form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add('error');
                
                const errorMsg = document.createElement('span');
                errorMsg.className = 'error-message';
                errorMsg.style.color = '#EF4444';
                errorMsg.style.fontSize = '13px';
                errorMsg.style.marginTop = '4px';
                errorMsg.textContent = 'This field is required';
                field.parentElement.appendChild(errorMsg);
            }
            
            if (field.type === 'email' && field.value.trim()) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(field.value.trim())) {
                    isValid = false;
                    field.classList.add('error');
                    
                    const errorMsg = field.parentElement.querySelector('.error-message');
                    if (errorMsg) {
                        errorMsg.textContent = 'Please enter a valid email address';
                    } else {
                        const newError = document.createElement('span');
                        newError.className = 'error-message';
                        newError.style.color = '#EF4444';
                        newError.style.fontSize = '13px';
                        newError.style.marginTop = '4px';
                        newError.textContent = 'Please enter a valid email address';
                        field.parentElement.appendChild(newError);
                    }
                }
            }
            
            if (field.type === 'tel' && field.value.trim()) {
                const phoneRegex = /^[\+\d\s\-\(\)]{8,20}$/;
                if (!phoneRegex.test(field.value.trim())) {
                    isValid = false;
                    field.classList.add('error');
                    
                    const errorMsg = field.parentElement.querySelector('.error-message');
                    if (errorMsg) {
                        errorMsg.textContent = 'Please enter a valid phone number';
                    } else {
                        const newError = document.createElement('span');
                        newError.className = 'error-message';
                        newError.style.color = '#EF4444';
                        newError.style.fontSize = '13px';
                        newError.style.marginTop = '4px';
                        newError.textContent = 'Please enter a valid phone number';
                        field.parentElement.appendChild(newError);
                    }
                }
            }
        });
        
        return isValid;
    }
    
    // Quote Form Handler
    if (quoteForm) {
        quoteForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!validateForm(this)) {
                return;
            }
            
            submitForm(this, this.querySelector('.submit-btn'), 'successMessage');
        });
    }
    
    // Contact Form Handler
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!validateForm(this)) {
                return;
            }
            
            submitForm(this, this.querySelector('button[type="submit"]'), 'contactSuccessMessage');
        });
    }
    
    // ========================================
    // 8. SCROLL REVEAL ANIMATIONS
    // ========================================
    
    const revealElements = document.querySelectorAll('.service-card, .testimonial-card, .why-choose-list li, .stat-item');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-slide-up');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach(el => {
        el.style.opacity = '0';
        revealObserver.observe(el);
    });
    
    // ========================================
    // 9. WHATSAPP BUTTON TRACKING
    // ========================================
    
    const whatsappBtn = document.querySelector('.whatsapp-float');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', function() {
            console.log('WhatsApp button clicked - chat initiated');
        });
    }
    
    // ========================================
    // 10. CONSOLE BRANDING
    // ========================================
    
    console.log('%c Perfect Page Freight Logistics ', 'background: #0A1628; color: #60A5FA; font-size: 18px; font-weight: bold; padding: 10px 20px; border-radius: 4px;');
    console.log('%c Reliable Freight Forwarder | Your Success Our Priority ', 'color: #1F2937; font-size: 14px;');
    console.log('Email: Bernard.dodoo@yahoo.com | perfectpagefreightlogistics@gmail.com | Phone: +233 24 535 9395');
    
});

// ========================================
// HANDLE WINDOW RESIZE
// ========================================

let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        if (window.innerWidth > 768) {
            const dropdowns = document.querySelectorAll('.dropdown.active');
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    }, 250);
});

// ========================================
// CHATBOT - COMPLETE
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    
    // DOM Elements
    const toggle = document.getElementById('chatbotToggle');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const close = document.getElementById('chatbotClose');
    const input = document.getElementById('chatbotInput');
    const send = document.getElementById('chatbotSend');
    const messages = document.getElementById('chatbotMessages');
    const typing = document.getElementById('typingIndicator');
    
    let isOpen = false;
    let isTyping = false;
    
    // ========================================
    // KNOWLEDGE BASE
    // ========================================
    
    const responses = {
        // Greetings
        'hello': 'Hello and welcome to Perfect Page Freight Logistics. How can I help you today?',
        'hi': 'Hello. How can I assist you with your freight needs?',
        'hey': 'Welcome to Perfect Page Freight Logistics. What can I do for you?',
        'good morning': 'Good morning. How can I help you with your freight needs today?',
        'good afternoon': 'Good afternoon. How can I assist you with your logistics needs?',
        'good evening': 'Good evening. How can I help you with your freight requirements?',
        
        // Services
        'services': 'We offer three main services:\n\nSea Freight - FCL and LCL container shipping worldwide\nAir Freight - Express cargo services globally\nLand Transport - Road freight across Ghana and West Africa',
        'sea freight': 'Sea Freight Services\n\nWe offer:\n- FCL (Full Container Load)\n- LCL (Less than Container Load)\n- Door-to-door delivery\n- Customs clearance\n- Global port coverage',
        'air freight': 'Air Freight Services\n\nWe offer:\n- Express air cargo\n- Door-to-door delivery\n- Airport-to-airport\n- Real-time tracking\n- Worldwide destinations',
        'land transport': 'Land Transport Services\n\nWe offer:\n- Full Truckload (FTL)\n- Less-than-Truckload (LTL)\n- West Africa regional transport\n- GPS tracking\n- Reliable delivery',
        'customs': 'Customs Clearance\n\nWe handle:\n- Documentation preparation\n- Duty calculations\n- Compliance checks\n- Fast clearance\n\nOur experts ensure your cargo clears customs smoothly.',
        
        // Quotes
        'quote': 'To get a quote, please visit our Quote Request page or provide your cargo details and we will get back to you within 24 hours.',
        'price': 'Pricing depends on:\n\n- Type of cargo\n- Weight and volume\n- Destination\n- Service level (air, sea, or land)\n\nFor an accurate quote, please visit our Quote page.',
        'cost': 'Shipping costs vary based on several factors. For a personalized quote, please visit our Quote Request page.',
        
        // Delivery
        'delivery': 'Estimated Delivery Times\n\n- Air Freight: 2-5 days\n- Sea Freight: 2-6 weeks\n- Land Transport: 1-7 days\n\nExact times depend on the destination. Contact us for specific routes.',
        'time': 'Delivery times vary by service:\n\n- Air: 2-5 business days\n- Sea: 2-6 weeks\n- Land: 1-7 days\n\nNeed something urgent? Air freight is your best option.',
        
        // Tracking
        'track': 'Shipment Tracking\n\nUse the Shipment Tracking page to check an available reference and view its latest milestone. For live records not listed there, send your booking or container number to WhatsApp dispatch.\n\nWhatsApp: +233 24 535 9395',
        'tracking': 'Tracking Information\n\nYou can check a shipment reference on our tracking page, view its progress, and ask dispatch for a live confirmation when needed.\n\nWhatsApp: +233 24 535 9395',
        
        // Contact
        'contact': 'Contact Us\n\nEmail: Bernard.dodoo@yahoo.com | perfectpagefreightlogistics@gmail.com\nPhone: +233 24 535 9395\nWhatsApp: +233 24 535 9395\nLocation: Accra, Ghana\n\nWe are available Monday-Friday, 8am-6pm.',
        'phone': 'You can reach us at:\n\nPhone: +233 24 535 9395\nWhatsApp: +233 24 535 9395\n\nWe are available Monday-Friday, 8am-6pm.',
        'email': 'Email us at:\n\nBernard.dodoo@yahoo.com\nperfectpagefreightlogistics@gmail.com\n\nWe will respond within 24 hours.',
        'location': 'Our Location\n\nWe are based in Accra, Ghana.\n\nVisit our Contact page for the Google Maps location.',
        'whatsapp': 'Chat with us on WhatsApp:\n\n+233 24 535 9395\n\nClick the WhatsApp button on our website to start chatting.',
        
        // About
        'about': 'About Perfect Page Freight\n\n- Founded in 2015\n- 15+ years experience\n- Trusted freight forwarder in Ghana\n- Sea, Air and Land services\n- Motto: "Your Success, Our Priority"\n\nVisit our About page to learn more.',
        'company': 'Company Info\n\n- Name: Perfect Page Freight Logistics\n- Founded: 2015\n- Location: Accra, Ghana\n- Services: Sea, Air and Land Freight\n- Fully registered and licensed',
        'experience': 'Experience\n\nWe have 15+ years of combined experience in freight forwarding and logistics.',
        
        // FAQ
        'faq': 'FAQ Categories\n\n- General Questions\n- Shipping and Delivery\n- Customs and Documentation\n- Business Information\n\nVisit our FAQ page for detailed answers.',
        
        // Help
        'help': 'How can I help you? Here are some things you can ask about:\n\n- Services (sea, air, land)\n- Quotes and pricing\n- Delivery times\n- Tracking\n- Customs clearance\n- Company information\n\nType your question or choose from the quick replies.',
        'what can you do': 'I can help you with:\n\n- Service information\n- Quote requests\n- Delivery times\n- Tracking updates\n- Customs clearance\n- Company information\n\nJust ask me anything.',
        
        // Goodbye
        'bye': 'Thank you for chatting with Perfect Page Freight Logistics.\n\nEmail: Bernard.dodoo@yahoo.com | perfectpagefreightlogistics@gmail.com\nPhone: +233 24 535 9395\n\nHave a great day.',
        'goodbye': 'Goodbye. Feel free to reach out anytime for your freight needs.',
        'thank you': 'You are welcome. If you need anything else, just ask.',
        'thanks': 'You are welcome. Is there anything else I can help with?',
    };
    
    // Quick Replies
    const quickReplies = [
        { text: 'Sea Freight', value: 'sea freight' },
        { text: 'Air Freight', value: 'air freight' },
        { text: 'Land Transport', value: 'land transport' },
        { text: 'Get Quote', value: 'quote' },
        { text: 'Delivery Time', value: 'delivery' },
        { text: 'Contact Us', value: 'contact' },
    ];
    
    // ========================================
    // FUNCTIONS
    // ========================================
    
    function toggleChat() {
        isOpen = !isOpen;
        toggle.classList.toggle('active');
        chatbotWindow.classList.toggle('active');
        if (isOpen) {
            input.focus();
            setTimeout(scrollToBottom, 100);
        }
    }
    
    function closeChat() {
        if (isOpen) toggleChat();
    }
    
    function scrollToBottom() {
        messages.scrollTop = messages.scrollHeight;
    }
    
    function addMessage(text, sender) {
        const div = document.createElement('div');
        div.className = 'msg ' + sender;
        
        const time = new Date();
        const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        let content = text;
        if (sender === 'bot') {
            content = text.replace(/\n/g, '<br>');
        }
        
        div.innerHTML = content + '<span class="time">' + timeStr + '</span>';
        messages.appendChild(div);
        scrollToBottom();
    }
    
    function showTyping() {
        typing.classList.add('active');
        isTyping = true;
        scrollToBottom();
    }
    
    function hideTyping() {
        typing.classList.remove('active');
        isTyping = false;
    }
    
    function getResponse(input) {
        const lower = input.toLowerCase().trim();
        
        // Exact match
        for (const [key, value] of Object.entries(responses)) {
            if (lower === key) return value;
        }
        
        // Partial match
        for (const [key, value] of Object.entries(responses)) {
            if (lower.includes(key) || key.includes(lower)) return value;
        }
        
        // Keyword match
        const keywords = ['hello', 'hi', 'hey', 'service', 'sea', 'air', 'land', 'truck', 'ship', 'price', 'cost', 'quote', 'track', 'delivery', 'time', 'customs', 'contact', 'phone', 'email', 'location', 'about', 'company', 'experience', 'faq', 'help'];
        for (const word of keywords) {
            if (lower.includes(word)) {
                const response = responses[word];
                if (response) return response;
            }
        }
        
        return 'Thank you for your question.\n\nIf you are asking about our services, quotes, delivery times, or customs clearance, please try rephrasing.\n\nOr contact us directly:\nEmail: Bernard.dodoo@yahoo.com | perfectpagefreightlogistics@gmail.com\nPhone: +233 24 535 9395';
    }
    
    function addQuickReplies() {
        const div = document.createElement('div');
        div.className = 'quick-replies';
        
        quickReplies.forEach(reply => {
            const btn = document.createElement('button');
            btn.className = 'qr-btn';
            btn.textContent = reply.text;
            btn.addEventListener('click', function() {
                addMessage(reply.text, 'user');
                showTyping();
                setTimeout(() => {
                    hideTyping();
                    const response = getResponse(reply.value);
                    addMessage(response, 'bot');
                    
                    // Add quote link button if quote was asked
                    if (reply.value === 'quote') {
                        setTimeout(() => {
                            const linkDiv = document.createElement('div');
                            linkDiv.className = 'quick-replies';
                            const linkBtn = document.createElement('button');
                            linkBtn.className = 'qr-btn';
                            linkBtn.textContent = 'Go to Quote Page';
                            linkBtn.style.background = '#3B82F6';
                            linkBtn.style.color = '#fff';
                            linkBtn.addEventListener('click', function() {
                                window.location.href = 'quote.html';
                            });
                            linkDiv.appendChild(linkBtn);
                            messages.appendChild(linkDiv);
                            scrollToBottom();
                        }, 300);
                    }
                }, 1000);
            });
            div.appendChild(btn);
        });
        
        messages.appendChild(div);
        scrollToBottom();
    }
    
    function sendMessage() {
        const text = input.value.trim();
        if (!text || isTyping) return;
        
        addMessage(text, 'user');
        input.value = '';
        input.focus();
        
        showTyping();
        setTimeout(() => {
            hideTyping();
            const response = getResponse(text);
            addMessage(response, 'bot');
            
            // Show quick replies if user asked about services or help
            const lower = text.toLowerCase();
            if (lower.includes('service') || lower.includes('help') || lower.includes('what') || lower.includes('offer')) {
                setTimeout(addQuickReplies, 300);
            }
        }, 1000 + Math.random() * 500);
    }
    
    // ========================================
    // INITIALIZE
    // ========================================
    
    function initChatbot() {
        addMessage('Hello. Welcome to Perfect Page Freight Logistics.\n\nI am here to help you with:\n- Service information\n- Quotes and pricing\n- Delivery times\n- Customs clearance\n- Tracking updates\n\nWhat can I help you with today?', 'bot');
        addQuickReplies();
    }
    
    // ========================================
    // EVENT LISTENERS
    // ========================================
    
    toggle.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleChat();
    });
    
    close.addEventListener('click', closeChat);
    
    send.addEventListener('click', sendMessage);
    
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Chat opens only when the user clicks the toggle.
    // This preserves a clean first impression and prevents unexpected pop-ups.
    
    // Close on outside click
    document.addEventListener('click', function(e) {
        if (isOpen) {
            const isInside = chatbotWindow.contains(e.target);
            const isOnToggle = toggle.contains(e.target);
            if (!isInside && !isOnToggle) {
                closeChat();
            }
        }
    });
    
    // Initialize
    initChatbot();
    
});
// ==========================================================
// Global theme, reveal, media, and interaction enhancements
// ==========================================================
document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    const revealTargets = document.querySelectorAll(
        '.feature-card,.process-card,.compliance-card,.fleet-card,.mission-card,'+
        '.resource-card,.service-card,.service-feature,.gallery-item,.gallery-video-card,'+
        '.testimonial-card,.tracking-card,.contact-ops-card,.coverage-wrap,.operations-feature-grid'
    );

    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            });
        }, { threshold:0.12, rootMargin:'0px 0px -40px' });

        revealTargets.forEach(function (element, index) {
            element.classList.add('reveal-ready');
            element.style.transitionDelay = Math.min(index % 4, 3) * 70 + 'ms';
            revealObserver.observe(element);
        });
    }

    document.querySelectorAll('.gallery-item,.service-card,.service-feature,.resource-card,.mission-card,.fleet-card,.compliance-card').forEach(function (element) {
        element.classList.add('media-shine');
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.gallery-item img,.service-card-image,.service-feature-image,.mission-card-photo,.image-card-photo').forEach(function (image) {
            image.addEventListener('load', function () { image.closest('.media-shine')?.classList.add('media-loaded'); });
        });

        window.addEventListener('scroll', function () {
            const scrollTop = window.scrollY;
            document.querySelectorAll('.page-hero-banner').forEach(function (hero) {
                hero.style.backgroundPosition = 'center ' + (50 + Math.min(scrollTop * 0.02, 8)) + '%';
            });
        }, { passive:true });
    }

    document.querySelectorAll('img').forEach(function (image) {
        image.addAttribute?.('decoding', 'async');
        if (!image.hasAttribute('decoding')) image.setAttribute('decoding', 'async');
        if (!image.hasAttribute('loading') && !image.classList.contains('logo')) image.setAttribute('loading', 'lazy');
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 768) {
            document.body.classList.remove('no-scroll');
            document.querySelectorAll('.nav-menu.active').forEach(function (menu) { menu.classList.remove('active'); });
            document.querySelectorAll('.hamburger.active').forEach(function (button) { button.classList.remove('active'); });
        }
    }, { passive:true });
});
