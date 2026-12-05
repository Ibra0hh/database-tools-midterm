import { copy } from './study-copy.mjs?v=32ffb8b8d413';
import { englishTopics, translateExamIndex } from './english-index.mjs?v=3799df9107ab';

const arabicTopics = {
    run: ['الاستعلامات الأساسية', 'SELECT وFROM وتسمية الأعمدة وقراءة ناتج الاستعلام.', 'SELECT · FROM'],
    functions: ['أنواع البيانات والدوال', 'أنواع البيانات في Oracle ودوال النص والتاريخ والتحويل.', 'NUMBER · VARCHAR2 · DATE'],
    schema: ['الجداول والمفاتيح', 'إنشاء الجداول وتعديلها، والمفاتيح والعلاقات والقيود.', 'PRIMARY KEY · FOREIGN KEY'],
    data: ['تعديل البيانات والمعاملات', 'إدخال الصفوف وتعديلها وحذفها، وحفظ التغييرات أو التراجع عنها.', 'INSERT · UPDATE · DELETE'],
    queries: ['الفلاتر والربط', 'اختيار الصفوف وترتيبها وربط بيانات الموظفين والأقسام.', 'WHERE · ORDER BY · JOIN'],
    aggregate: ['تجميع البيانات', 'عدّ الصفوف وجمع القيم وتصفية المجموعات.', 'COUNT · GROUP BY · HAVING'],
    blocks: ['كتلة PL/SQL والشروط والحلقات', 'المتغيّرات والطباعة وتتبع مسار التنفيذ.', 'DECLARE · IF · LOOP'],
    lookup: ['جلب صف واحد والاستثناءات', 'تتبّع حالات الصف الواحد والصف الغائب وتعدّد الصفوف.', 'SELECT INTO · EXCEPTION'],
    cursor: ['المؤشّرات', 'تتبّع عدة صفوف، والمؤشرات الصريحة والحلقات المتداخلة.', 'Cursor FOR LOOP'],
    objects: ['الـ Views والإجراءات المخزّنة', 'احفظ استعلامًا كـ View وتعرّف على إنشاء إجراء وتشغيله.', 'CREATE VIEW · PROCEDURE'],
    bank: ['تمرين البنك الختامي', 'طبّق المفاتيح والربط والتجميع والمؤشّرات على ورقة العمل.', 'CUSTOMER · ACCOUNT · DEPOSITOR'],
};

const language = new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : 'ar';
const strings = copy[language];
const catalog = language === 'en' ? englishTopics : arabicTopics;
const statuses = Object.fromEntries(['pending', 'current', 'review', 'done'].map((id) => [id, strings[id]]));
const iconPaths = {
    arrow: '<path d="m5 8 5 5 5-5"/>',
    pending: '<circle cx="10" cy="10" r="7.5"/>',
    current: '<circle cx="10" cy="10" r="7.5"/><path d="M10 6v4h3"/>',
    review: '<circle cx="10" cy="10" r="7.5"/><path d="M10 6.2v4.2m0 2.7v.2"/>',
    done: '<circle cx="10" cy="10" r="7.5"/><path d="m6.8 10 2.2 2.2 4.2-4.5"/>',
};
const number = new Intl.NumberFormat(language === 'en' ? 'en' : 'ar-JO-u-nu-arab');
const topicList = new Intl.ListFormat(language, { style: 'short', type: 'conjunction' });
const topics = document.querySelector('#topics');
const filters = document.querySelector('#filters');
const feedback = document.querySelector('#feedback');
const currentLink = document.querySelector('#current-link');
const languageSwitch = document.querySelector('#language-switch');
const rows = new Map();
const online = document.documentElement.dataset.hosted === 'pages';
const hostedProgress = online ? await import('./pages-progress.mjs?v=6c3a1666e862') : null;
let activeFilter = 'all';
let state;
let patching = false;
let notification;

function updateLanguageLink() {
    const target = language === 'en' ? 'ar' : 'en';
    const url = new URL(location.href);
    url.searchParams.set('lang', target);
    languageSwitch.href = url.href;
    languageSwitch.lang = target;
    languageSwitch.hreflang = target;
    languageSwitch.textContent = target === 'en' ? 'English' : 'العربية';
}

function localizeShell() {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
    if (language === 'en') {
        document.title = strings.title;
        for (const element of document.querySelectorAll('[data-copy]')) {
            element.textContent = strings[element.dataset.copy];
        }
        document.querySelector('nav').setAttribute('aria-label', strings.nav);
        document.querySelector('.overview').setAttribute('aria-label', strings.overview);
        filters.setAttribute('aria-label', strings.filters);
        if (online) document.querySelector('[data-copy="worksheet"]').textContent = 'Worksheet on Learning';
    }
    document.querySelector('#browser-progress-note').hidden = !online;
    updateLanguageLink();
}

function icon(name) {
    return `<svg class="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
}

async function requestProgress(options) {
    if (hostedProgress) {
        try { return hostedProgress.requestProgress(Object.keys(catalog), options?.body); }
        catch { throw new Error(strings.storageError); }
    }
    const response = await fetch('./api/progress', { cache: 'no-store', ...options });
    if (!response.ok) throw new Error(strings.connectionError);
    return response.json();
}

function showFeedback(message, error = false) {
    clearTimeout(notification);
    feedback.textContent = message;
    feedback.dataset.error = error;
    feedback.hidden = false;
    notification = setTimeout(() => { feedback.hidden = true; }, 4800);
}

function buildTopic(article, index) {
    const [title, description] = catalog[article.id] || [article.querySelector('h3').textContent, ''];
    const item = document.createElement('details');
    item.className = 'topic';
    item.id = article.id;
    item.innerHTML = `
        <summary class="topic-summary">
            <span class="topic-number">${number.format(index + 1)}</span>
            <span class="topic-icon"></span>
            <span class="topic-info"><strong></strong><span></span></span>
            <span class="topic-status"></span>
            <span class="topic-arrow">${icon('arrow')}</span>
        </summary>
        <div class="topic-body">
            <div class="topic-detail"></div>
            <div class="topic-progress">
                <p class="topic-note" hidden></p>
                <div class="topic-actions">
                    <label>${strings.status}
                        <select>
                            ${Object.entries(statuses).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
                        </select>
                    </label>
                    <button type="button" class="mark-done">${strings.markDone}</button>
                </div>
            </div>
        </div>`;

    const info = item.querySelector('.topic-info');
    info.querySelector('strong').textContent = title;
    info.lastElementChild.textContent = description;
    const detail = item.querySelector('.topic-detail');
    const skills = document.createElement('div');
    const references = document.createElement('div');
    skills.innerHTML = `<h3>${strings.skills}</h3>`;
    references.innerHTML = `<h3>${strings.references}</h3>`;

    for (const element of article.children) {
        if (element.matches('ul, .checkpoint')) skills.append(element.cloneNode(true));
        if (element.matches('details')) references.append(element.querySelector('ul').cloneNode(true));
    }
    detail.append(skills, references);

    const select = item.querySelector('select');
    select.setAttribute('aria-label', strings.statusOf(title));
    select.addEventListener('change', () => saveTopic(item.id, select.value));
    const button = item.querySelector('.mark-done');
    button.addEventListener('click', () => saveTopic(item.id, 'done'));
    rows.set(item.id, {
        item, select, button,
        badge: item.querySelector('.topic-status'),
        icon: item.querySelector('.topic-icon'),
        note: item.querySelector('.topic-note'),
    });
    return item;
}

function appendSourceGroup(container, section, title, id, exclude) {
    if (!section) return;
    const source = document.createElement('details');
    source.className = 'source-group';
    source.id = id;
    const heading = document.createElement('summary');
    heading.textContent = title;
    source.append(heading);
    const content = document.createElement('div');
    content.className = 'source-detail';
    for (const child of section.children) {
        if (!child.matches(exclude)) content.append(child.cloneNode(true));
    }
    source.append(content);
    container.append(source);
}

async function loadIndex() {
    const response = await fetch('./Exam%20Index.html?v=d0d3e6eb58ea');
    if (!response.ok) throw new Error(strings.loadError);
    const original = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (language === 'en') translateExamIndex(original);
    const lessons = [...original.querySelectorAll('#lessons article, #worksheet article')];
    topics.append(...lessons.map(buildTopic));

    const container = document.querySelector('#source-content');
    const sourceSection = original.querySelector('#sources');
    const scope = original.createElement('p');
    scope.className = 'source-scope';
    scope.textContent = online ? `${strings.scope} ${strings.portal}` : strings.scope;
    sourceSection.querySelector('p').after(scope);
    appendSourceGroup(container, sourceSection, strings.sourceFiles, 'source-files', 'h2');
    appendSourceGroup(container, original.querySelector('#worksheet'), strings.worksheetQuestions, 'worksheet', 'h2, article');
    appendSourceGroup(container, original.querySelector('#difference'), strings.difference, 'difference', 'h2');
}

function setFilter(filter) {
    activeFilter = filter;
    for (const button of filters.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    }
    let shown = 0;
    for (const { item } of rows.values()) {
        item.hidden = filter !== 'all' && item.dataset.status !== filter;
        if (!item.hidden) shown++;
    }
    document.querySelector('#empty').hidden = shown > 0;
    topics.hidden = shown === 0;
}

function renderProgress(progress, force = false) {
    if (!force && state && (progress.revision < state.revision || (progress.revision === state.revision &&
        Object.keys(catalog).every((id) => progress.statuses[id] === state.statuses[id])))) return;
    state = progress;
    const brief = { done: [], review: [] };
    for (const [id, row] of rows) {
        const status = state.statuses[id] || 'pending';
        brief[status]?.push(catalog[id][0]);
        row.item.dataset.status = status;
        row.badge.textContent = statuses[status];
        row.icon.innerHTML = icon(status);
        row.select.value = status;
        row.button.disabled = status === 'done';
        row.button.textContent = status === 'done' ? strings.markedDone : strings.markDone;
        row.note.textContent = (language === 'en' ? state.notesEn?.[id] : state.notes[id]) || '';
        row.note.hidden = !row.note.textContent;
    }

    const current = state.current || state.next;
    document.querySelector('#current-label').textContent = state.current ? strings.now : strings.next;
    document.querySelector('#current-title').textContent = catalog[current]?.[0] || strings.complete;
    document.querySelector('#current-subtitle').textContent = catalog[current]?.[2] || strings.allComplete;
    currentLink.href = current ? `#${current}` : '#index';
    currentLink.textContent = current ? strings.openTopic : strings.returnToIndex;
    const formattedCount = strings.count(number.format(brief.done.length), number.format(rows.size));
    document.querySelector('#progress-count').textContent = formattedCount;
    const progressBar = document.querySelector('#study-progress');
    progressBar.max = rows.size;
    progressBar.value = brief.done.length;
    progressBar.setAttribute('aria-valuetext', `${formattedCount} ${strings.completed}`);
    document.querySelector('#brief-done').textContent = brief.done.length ? topicList.format(brief.done) : strings.briefEmpty;
    document.querySelector('#brief-review-row').hidden = !brief.review.length;
    document.querySelector('#brief-review').textContent = topicList.format(brief.review);
    document.querySelector('#brief-position-label').textContent = state.current ? strings.current : strings.next;
    document.querySelector('#brief-position').textContent = catalog[current]?.[0] || strings.complete;
    setFilter(activeFilter);
}

async function saveTopic(id, status) {
    if (patching) {
        rows.get(id).select.value = state.statuses[id] || 'pending';
        return;
    }
    patching = true;
    try {
        const progress = await requestProgress({
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status }),
        });
        renderProgress(progress);
        showFeedback(online ? strings.browserSaved : strings.saved);
    } catch (error) {
        rows.get(id).select.value = state.statuses[id] || 'pending';
        showFeedback(error.message, true);
    } finally {
        patching = false;
    }
}

function openLink() {
    updateLanguageLink();
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    const sourceNav = target?.closest('#sources') || id === 'sources';
    for (const link of document.querySelectorAll('.topbar nav a[href^="#"]')) {
        if ((link.hash === '#sources') === Boolean(sourceNav)) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
    if (!target) return;
    const detail = target.closest('details');
    if (detail) {
        if (detail.classList.contains('topic') && detail.hidden) setFilter('all');
        detail.open = true;
        target.scrollIntoView({ block: 'start' });
    }
}

filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button && state) setFilter(button.dataset.filter);
});
window.addEventListener('hashchange', openLink);
document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link?.hash === location.hash) openLink();
});

try {
    localizeShell();
    const [, progress] = await Promise.all([loadIndex(), requestProgress()]);
    renderProgress(progress, true);
    openLink();
    async function refreshProgress(force = false) {
        if (document.hidden || patching) return;
        try { renderProgress(await requestProgress(), force); } catch { /* Keep the last saved snapshot visible. */ }
    }
    if (hostedProgress) {
        window.addEventListener('storage', (event) => {
            if (event.key === null || event.key === hostedProgress.storageKey) refreshProgress(true);
        });
    } else {
        setInterval(refreshProgress, 2000);
    }
    document.addEventListener('visibilitychange', () => refreshProgress(online));
} catch (error) {
    const message = document.querySelector('#load-error');
    message.textContent = error.message;
    message.hidden = false;
}
