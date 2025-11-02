document.addEventListener('DOMContentLoaded', () => {
    AOS.init({
        duration: 600,
        once: true,
        offset: 50,
    });

    const typewriterTextElement = document.getElementById('typewriter-text');
    const typewriterCursorElement = document.getElementById('typewriter-cursor');
    const textsToType = [
        "Hello, I'm foxdevtime",
        "Full-stack Developer",
        "Let's build something amazing!",
        "Problem Solver & Code Crafter"
    ];
    let currentTextIndex = 0;
    let charIndex = 0;

    function typeWriter() {
        if (!typewriterTextElement || !typewriterCursorElement) return;
        const currentText = textsToType[currentTextIndex];
        if (charIndex < currentText.length) {
            typewriterTextElement.textContent += currentText.charAt(charIndex);
            charIndex++;
            setTimeout(typeWriter, 90);
        } else {
            typewriterCursorElement.style.animation = 'blink 1s step-end infinite';
            setTimeout(eraseWriter, 3000);
        }
    }

    function eraseWriter() {
        if (!typewriterTextElement || !typewriterCursorElement) return;
        const currentText = textsToType[currentTextIndex];
        if (charIndex > 0) {
            typewriterTextElement.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
            typewriterCursorElement.style.animation = 'none';
            typewriterCursorElement.style.opacity = '1';
            setTimeout(eraseWriter, 60);
        } else {
            currentTextIndex = (currentTextIndex + 1) % textsToType.length;
            typewriterCursorElement.style.animation = 'none';
            typewriterCursorElement.style.opacity = '1';
            setTimeout(typeWriter, 500);
        }
    }

    if (typewriterTextElement && typewriterCursorElement) {
        typewriterCursorElement.style.animation = 'none';
        typewriterCursorElement.style.opacity = '1';
        typeWriter();
    }

    const themeSwitcherButton = document.getElementById('theme-switcher');
    const themes = ['orange', 'green', 'amber'];
    let currentThemeIndexGlobal = 0;
    const savedTheme = localStorage.getItem('foxdevtime-theme');
    if (savedTheme && themes.includes(savedTheme)) {
        document.body.dataset.theme = savedTheme;
        currentThemeIndexGlobal = themes.indexOf(savedTheme);
    } else {
        currentThemeIndexGlobal = themes.indexOf(document.body.dataset.theme || 'orange');
    }
    if (themeSwitcherButton) {
        themeSwitcherButton.addEventListener('click', () => {
            currentThemeIndexGlobal = (currentThemeIndexGlobal + 1) % themes.length;
            const newTheme = themes[currentThemeIndexGlobal];
            document.body.dataset.theme = newTheme;
            localStorage.setItem('foxdevtime-theme', newTheme);
        });
    }

    const reviewsContainer = document.getElementById('reviews-container');
    const moreReviewsButton = document.getElementById('more-reviews-button');
    let allReviews = [];
    let displayedReviewsCount = 0;
    const reviewsPerLoad = 3;

    async function loadAllReviews() {
        try {
            const response = await fetch('reviews_data.json');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            allReviews = await response.json();
        } catch (error) {
            console.error("Could not load reviews data:", error);
            if (reviewsContainer) reviewsContainer.innerHTML = '<p class="terminal-output error">Error loading reviews data.</p>';
        }
    }

    function displayReviews() {
        if (!reviewsContainer) return;

        if (displayedReviewsCount === 0) {
            reviewsContainer.innerHTML = '';
        }

        const reviewsToDisplay = allReviews.slice(displayedReviewsCount, displayedReviewsCount + reviewsPerLoad);

        if (reviewsToDisplay.length === 0 && displayedReviewsCount === 0) {
            reviewsContainer.innerHTML = '<p class="terminal-output">No reviews found yet.</p>';
            if (moreReviewsButton) moreReviewsButton.style.display = 'none';
            return;
        }

        reviewsToDisplay.forEach((review, i) => {
            const reviewElement = document.createElement('div');
            reviewElement.classList.add('review-card-terminal');
            reviewElement.setAttribute('data-aos', 'fade-up');
            reviewElement.setAttribute('data-aos-delay', i * 100);
            const starsHTML = '★'.repeat(review.stars) + '☆'.repeat(5 - review.stars);
            reviewElement.innerHTML = `
                <div class="user">$ user: ${escapeHTML(review.nickname)}</div>
                <div class="stars">$ rating: ${starsHTML}</div>
                <div class="comment">$ comment: "${escapeHTML(review.text)}"</div>
            `;
            reviewsContainer.appendChild(reviewElement);
        });

        displayedReviewsCount += reviewsToDisplay.length;

        if (displayedReviewsCount >= allReviews.length) {
            if (moreReviewsButton) moreReviewsButton.style.display = 'none';
        } else {
            if (moreReviewsButton) moreReviewsButton.style.display = 'inline-block';
        }

        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }

    if (moreReviewsButton) {
        moreReviewsButton.addEventListener('click', displayReviews);
    }

    let projectsData = [];
    const projectModal = document.getElementById('project-modal');
    let previouslyFocusedElement = null;

    async function loadAndRenderProjects() {
        const portfolioGrid = document.getElementById('portfolio-grid-container');
        if (!portfolioGrid) return;

        try {
            const response = await fetch('projects_data.json');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            projectsData = await response.json();

            portfolioGrid.innerHTML = '';
            projectsData.forEach((project, i) => {
                const card = document.createElement('div');
                card.className = 'project-card';
                card.setAttribute('data-aos', 'fade-up');
                card.setAttribute('data-aos-delay', (i + 1) * 100);

                const techTagsHTML = project.technologies.map(tag => `<span class="tag">${escapeHTML(tag)}</span>`).join('');

                card.innerHTML = `
                    <div class="project-header">
                        <span class="file-icon">${project.icon || '📄'}</span> ${escapeHTML(project.filename)}
                    </div>
                    <div class="project-content">
                        <h3>${escapeHTML(project.name)}</h3>
                        <p>${escapeHTML(project.short_description)}</p> 
                        <div class="tech-tags">${techTagsHTML}</div>
                    </div>
                    <div class="project-footer">
                        <button class="link-button open-project-modal" data-project-id="${project.id}">> view_details</button>
                    </div>
                `;
                portfolioGrid.appendChild(card);
            });

            document.querySelectorAll('.open-project-modal').forEach(button => {
                button.addEventListener('click', (e) => {
                    openProjectModal(e.currentTarget.dataset.projectId);
                });
            });

        } catch (error) {
            console.error("Could not load projects data:", error);
            portfolioGrid.innerHTML = '<p class="terminal-output error">Error loading projects.</p>';
        }
    }

    function openProjectModal(projectId) {
        const project = projectsData.find(p => p.id === projectId);
        if (!project || !projectModal) return;

        previouslyFocusedElement = document.activeElement;

        document.getElementById('modal-project-name').textContent = `> ${project.name}`;
        document.getElementById('modal-project-image').src = project.image || 'https://via.placeholder.com/600x400?text=No+Image';
        document.getElementById('modal-project-image').alt = project.name + " Screenshot";
        document.getElementById('modal-project-description').textContent = project.description;

        const techContainer = document.getElementById('modal-project-tech');
        techContainer.innerHTML = project.technologies.map(tech => `<span class="tag">${escapeHTML(tech)}</span>`).join('');

        const liveUrlEl = document.getElementById('modal-project-live-url');
        if (project.liveUrl && project.liveUrl !== "#") {
            liveUrlEl.href = project.liveUrl;
            liveUrlEl.style.display = 'inline-block';
        } else {
            liveUrlEl.style.display = 'none';
        }

        const repoUrlEl = document.getElementById('modal-project-repo-url');
        if (project.repoUrl && project.repoUrl !== "#") {
            repoUrlEl.href = project.repoUrl;
            repoUrlEl.style.display = 'inline-block';
        } else {
            repoUrlEl.style.display = 'none';
        }

        projectModal.setAttribute('aria-hidden', 'false');
        projectModal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        const closeButton = projectModal.querySelector('.modal-close-button');
        if (closeButton) closeButton.focus();
    }

    function closeModal(modalElement) {
        if (!modalElement) return;
        modalElement.setAttribute('aria-hidden', 'true');
        modalElement.style.display = 'none';

        const anyModalOpen = document.querySelector('.modal[aria-hidden="false"]');
        if (!anyModalOpen) {
            document.body.style.overflow = 'auto';
        }

        if (previouslyFocusedElement) {
            previouslyFocusedElement.focus();
            previouslyFocusedElement = null;
        }
    }

    document.querySelectorAll('.modal-close-button').forEach(button => {
        button.addEventListener('click', (e) => closeModal(e.target.closest('.modal')));
    });

    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target);
        }
    });
    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            const openModal = document.querySelector('.modal[aria-hidden="false"]');
            if (openModal) closeModal(openModal);
        }
    });

    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mainNav = document.getElementById('main-nav');
    if (mobileMenuToggle && mainNav) {
        mobileMenuToggle.addEventListener('click', () => {
            const isExpanded = mainNav.classList.toggle('open');
            mobileMenuToggle.classList.toggle('open');
            mobileMenuToggle.setAttribute('aria-expanded', isExpanded);
            document.body.style.overflowY = isExpanded ? 'hidden' : 'auto';
        });
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (mainNav.classList.contains('open')) {
                    mainNav.classList.remove('open');
                    mobileMenuToggle.classList.remove('open');
                    mobileMenuToggle.setAttribute('aria-expanded', 'false');
                    document.body.style.overflowY = 'auto';
                }
            });
        });
    }

    function escapeHTML(str) {
        if (str === null || str === undefined) return '';
        return str.toString()
            .replace(/&/g, "&")
            .replace(/</g, "<")
            .replace(/>/g, ">")
            .replace(/"/g, '"')
            .replace(/'/g, "'");
    }

    const yearSpanFooter = document.getElementById('current-year-footer');
    if (yearSpanFooter) yearSpanFooter.textContent = new Date().getFullYear();

    const siteUptimeElement = document.getElementById('site-uptime');
    if (siteUptimeElement) {
        const startTime = Date.now();
        function updateUptime() {
            const uptimeMillis = Date.now() - startTime;
            let seconds = Math.floor((uptimeMillis / 1000) % 60);
            let minutes = Math.floor((uptimeMillis / (1000 * 60)) % 60);
            let hours = Math.floor((uptimeMillis / (1000 * 60 * 60)) % 24);
            siteUptimeElement.textContent = `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
        }
        setInterval(updateUptime, 1000);
        updateUptime();
    }

    const lastCommitDateElement = document.getElementById('last-commit-date');
    async function fetchLastCommitDate() {
        if (!lastCommitDateElement) return;

        const GITHUB_REPO = 'foxdevtime/foxdevtime.github.io';

        try {
            const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/commits?per_page=1`);
            if (!response.ok) {
                if (response.status === 404) {
                    lastCommitDateElement.textContent = 'Repo not found';
                } else {
                    lastCommitDateElement.textContent = 'API limit exceeded';
                }
                throw new Error(`GitHub API error! status: ${response.status}`);
            }
            const commits = await response.json();
            if (commits && commits.length > 0) {
                const lastCommit = commits[0];
                const commitDate = new Date(lastCommit.commit.committer.date);
                lastCommitDateElement.textContent = commitDate.toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            } else {
                lastCommitDateElement.textContent = 'No commits found.';
            }
        } catch (error) {
            console.error("Error fetching last commit date:", error);
        }
    }
    fetchLastCommitDate();

    const navLinks = document.querySelectorAll('nav#main-nav a');
    const sections = document.querySelectorAll('main .section');
    function activateNavLink() {
        let currentSectionId = 'hero';
        const headerHeight = document.getElementById('header') ? document.getElementById('header').offsetHeight : 70;
        sections.forEach(section => {
            const sectionTop = section.offsetTop - headerHeight - 50;
            const sectionBottom = section.offsetTop + section.offsetHeight - headerHeight - 50;
            if (pageYOffset >= sectionTop && pageYOffset < sectionBottom) {
                currentSectionId = section.id;
            }
        });
        if ((window.innerHeight + window.pageYOffset) >= document.body.offsetHeight - 50) {
            const lastSection = sections[sections.length - 1];
            if (lastSection) currentSectionId = lastSection.id;
        }
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    }
    window.addEventListener('scroll', activateNavLink);
    window.addEventListener('resize', activateNavLink);

    async function initializePage() {
        await loadAndRenderProjects();
        await loadAllReviews();
        displayReviews();
        activateNavLink();
    }

    initializePage();

    console.log(
        "%c🦊 foxdevtime_terminal :: Welcome, fellow developer! Type 'foxdevtime.secret()' in console for a surprise... %c(or not, it's just a console log)",
        "color: var(--prompt-color, #FFA726); font-family: 'Roboto Mono', monospace; font-size: 14px; padding: 5px;",
        "color: var(--secondary-text-color, #b0a097); font-family: 'Roboto Mono', monospace; font-size: 12px;"
    );
    window.foxdevtime = {
        secret: function() {
            console.log("%c                        ,.-\"\"\"\"-.\n                      .'          `.\n                     /   O      O   \\\n                    :                :\n                    |                |\n                    :    .------.    :\n                     \\  '        '  /\n                      '.          .'\n                        '-......-' \n          You found the foxy secret! Keep exploring!", "color: var(--link-color, #FFCA28); font-family: monospace;");
            return "🦊wink();";
        }
    };
});