import { createProjectViewer } from './projectModels.js';

const PROJECT_ORDER = ['safeguard', 'school', 'legal', 'phishing'];

const PROJECT_DETAILS = {
    safeguard: {
        eyebrow: '01 // MOBILE APPLICATION',
        title: 'SafeGuard Ride’n',
        summary: 'A safety-focused ride assistance application designed to improve passenger security and provide a safer, more reliable transportation experience.',
        highlights: [
            'Passenger-first safety flow with rapid emergency access and check-in prompts.',
            'Structured ride status visibility designed to keep trusted contacts informed.',
            'Clean, high-contrast mobile interface engineered for quick interaction on the move.'
        ],
        chips: ['Mobile App', 'Software Development', 'Passenger Safety']
    },
    school: {
        eyebrow: '02 // WEB PLATFORM & DATABASE',
        title: 'School Management System',
        summary: 'A digital school management solution designed to simplify student information management, academic administration, and daily school operations.',
        highlights: [
            'Centralized student records, enrollment details, and academic tracking.',
            'Streamlined administrative workflows to reduce manual paperwork.',
            'Structured relational database backend for fast, consistent record lookup.'
        ],
        chips: ['Web Development', 'Database', 'Administration']
    },
    legal: {
        eyebrow: '03 // ARTIFICIAL INTELLIGENCE',
        title: 'AI Powered Legal Advisor',
        summary: 'An AI-powered legal assistance platform built to help users understand legal information and receive clear preliminary legal guidance.',
        highlights: [
            'Natural-language query flow that translates complex legal concepts into plain terms.',
            'Python-powered AI processing pipeline for structured preliminary guidance.',
            'Accessible web interface tailored for fast, readable legal exploration.'
        ],
        chips: ['Python', 'Artificial Intelligence', 'Web Development']
    },
    phishing: {
        eyebrow: '04 // CYBERSECURITY & ML',
        title: 'AI Phishing URL Detector',
        summary: 'A machine learning-based cybersecurity application that inspects website URLs and flags potentially malicious or phishing links before users interact with them.',
        highlights: [
            'Extracts lexical and structural URL signals commonly found in phishing domains.',
            'Trained machine learning classifier to distinguish legitimate vs. malicious URLs.',
            'Fast verdict presentation aimed at improving everyday browsing security.'
        ],
        chips: ['Python', 'Machine Learning', 'Cybersecurity']
    }
};

export function initProjectsModal({ onOpen, onClose } = {}) {
    const modal = document.getElementById('project-modal');
    if (!modal) return;

    const eyebrowEl = document.getElementById('modal-eyebrow');
    const titleEl = document.getElementById('modal-title');
    const summaryEl = document.getElementById('modal-summary');
    const highlightsEl = document.getElementById('modal-highlights');
    const chipsEl = document.getElementById('modal-chips');
    const closeBtn = document.getElementById('modal-close');
    const prevBtn = document.getElementById('modal-prev');
    const nextBtn = document.getElementById('modal-next');
    const stageContainer = document.getElementById('modal-3d');
    const viewer = createProjectViewer(stageContainer);
    const cards = document.querySelectorAll('.project-card[data-project]');

    let currentIndex = 0;
    let openerEl = null;
    let closeTimer = null;

    function renderProject(key) {
        const data = PROJECT_DETAILS[key];
        if (!data) return;

        currentIndex = Math.max(PROJECT_ORDER.indexOf(key), 0);
        if (eyebrowEl) eyebrowEl.textContent = data.eyebrow;
        if (titleEl) titleEl.textContent = data.title;
        if (summaryEl) summaryEl.textContent = data.summary;

        if (highlightsEl) {
            highlightsEl.replaceChildren(
                ...data.highlights.map((item) => {
                    const li = document.createElement('li');
                    li.textContent = item;
                    return li;
                })
            );
        }

        if (chipsEl) {
            chipsEl.replaceChildren(
                ...data.chips.map((chip) => {
                    const b = document.createElement('b');
                    b.textContent = chip;
                    return b;
                })
            );
        }

        viewer?.show(key);
    }

    function openModal(key, trigger) {
        if (!PROJECT_DETAILS[key]) return;
        clearTimeout(closeTimer);
        openerEl = trigger || null;
        renderProject(key);
        modal.hidden = false;
        document.body.classList.add('modal-open');
        viewer?.start();
        requestAnimationFrame(() => {
            modal.classList.add('open');
            closeBtn?.focus();
        });
        onOpen?.();
    }

    function closeModal() {
        if (modal.hidden) return;
        modal.classList.remove('open');
        document.body.classList.remove('modal-open');
        viewer?.stop();
        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => {
            modal.hidden = true;
            openerEl?.focus();
            openerEl = null;
        }, 250);
        onClose?.();
    }

    cards.forEach((card) => {
        card.addEventListener('click', () => openModal(card.dataset.project, card));
    });

    modal.querySelectorAll('[data-modal-close]').forEach((el) => {
        el.addEventListener('click', closeModal);
    });
    closeBtn?.addEventListener('click', closeModal);

    prevBtn?.addEventListener('click', () => {
        const nextIdx = (currentIndex - 1 + PROJECT_ORDER.length) % PROJECT_ORDER.length;
        renderProject(PROJECT_ORDER[nextIdx]);
    });

    nextBtn?.addEventListener('click', () => {
        const nextIdx = (currentIndex + 1) % PROJECT_ORDER.length;
        renderProject(PROJECT_ORDER[nextIdx]);
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) {
            closeModal();
            return;
        }

        if (e.key === 'Tab' && !modal.hidden) {
            const focusable = modal.querySelectorAll(
                'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
            );
            if (!focusable.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });
}
