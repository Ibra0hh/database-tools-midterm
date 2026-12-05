const catalog = {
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

const statuses = { pending: 'لسه', current: 'قيد الدراسة', review: 'للمراجعة', done: 'خلصناه' };
const iconPaths = {
    arrow: '<path d="m5 8 5 5 5-5"/>',
    pending: '<circle cx="10" cy="10" r="7.5"/>',
    current: '<circle cx="10" cy="10" r="7.5"/><path d="M10 6v4h3"/>',
    review: '<circle cx="10" cy="10" r="7.5"/><path d="M10 6.2v4.2m0 2.7v.2"/>',
    done: '<circle cx="10" cy="10" r="7.5"/><path d="m6.8 10 2.2 2.2 4.2-4.5"/>',
};
const number = new Intl.NumberFormat('ar-JO-u-nu-arab');
const topics = document.querySelector('#topics');
const filters = document.querySelector('#filters');
const feedback = document.querySelector('#feedback');
const currentLink = document.querySelector('#current-link');
const rows = new Map();
const online = document.documentElement.dataset.hosted === 'pages';
const hostedProgress = online ? await import('./pages-progress.mjs') : null;
let activeFilter = 'all';
let state;
let patching = false;
let notification;

function icon(name) {
    return `<svg class="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
}

async function requestProgress(options) {
    if (hostedProgress) return hostedProgress.requestProgress(Object.keys(catalog), options?.body);
    const response = await fetch('./api/progress', { cache: 'no-store', ...options });
    if (!response.ok) throw new Error('تعذّر الاتصال بموقع الدراسة. جرّب تحديث الصفحة.');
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
                    <label>حالة الموضوع
                        <select aria-label="حالة الموضوع">
                            ${Object.entries(statuses).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
                        </select>
                    </label>
                    <button type="button" class="mark-done">خلّصت الموضوع</button>
                </div>
            </div>
        </div>`;

    const info = item.querySelector('.topic-info');
    info.querySelector('strong').textContent = title;
    info.lastElementChild.textContent = description;
    const detail = item.querySelector('.topic-detail');
    const skills = document.createElement('div');
    const references = document.createElement('div');
    skills.innerHTML = '<h3>شو مطلوب تعرف؟</h3>';
    references.innerHTML = '<h3>مراجع المحاضرات</h3>';

    for (const element of article.children) {
        if (element.matches('ul, .checkpoint')) skills.append(element.cloneNode(true));
        if (element.matches('details')) references.append(element.querySelector('ul').cloneNode(true));
    }
    detail.append(skills, references);

    const select = item.querySelector('select');
    select.setAttribute('aria-label', `حالة ${title}`);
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
    const response = await fetch('./Exam%20Index.html');
    if (!response.ok) throw new Error('ما قدرنا نحمّل فهرس المادة.');
    const original = new DOMParser().parseFromString(await response.text(), 'text/html');
    const lessons = [...original.querySelectorAll('#lessons article, #worksheet article')];
    topics.append(...lessons.map(buildTopic));

    const container = document.querySelector('#source-content');
    appendSourceGroup(container, original.querySelector('#sources'), 'ملفات المحاضرات', 'source-files', 'h2');
    appendSourceGroup(container, original.querySelector('#worksheet'), 'أسئلة ورقة العمل ومراجعها', 'worksheet', 'h2, article');
    appendSourceGroup(container, original.querySelector('#difference'), 'شو بتضيف Database Tools على مادة الداتابيس؟', 'difference', 'h2');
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
    let completed = 0;
    for (const [id, row] of rows) {
        const status = state.statuses[id] || 'pending';
        if (status === 'done') completed++;
        row.item.dataset.status = status;
        row.badge.textContent = statuses[status];
        row.icon.innerHTML = icon(status);
        row.select.value = status;
        row.button.disabled = status === 'done';
        row.button.textContent = status === 'done' ? 'تمّ إكمال الموضوع' : 'خلّصت الموضوع';
        row.note.textContent = state.notes[id] || '';
        row.note.hidden = !row.note.textContent;
    }

    const current = state.current || state.next;
    document.querySelector('#current-label').textContent = state.current ? 'وين إحنا؟' : 'الموضوع الجاي';
    document.querySelector('#current-title').textContent = catalog[current]?.[0] || 'خلّصت الفهرس';
    document.querySelector('#current-subtitle').textContent = catalog[current]?.[2] || 'كل مواضيع الميد مكتملة';
    currentLink.href = current ? `#${current}` : '#index';
    currentLink.textContent = current ? 'افتح الموضوع' : 'ارجع للفهرس';
    document.querySelector('#progress-count').textContent = `${number.format(completed)} من ${number.format(rows.size)}`;
    const progressBar = document.querySelector('#study-progress');
    progressBar.max = rows.size;
    progressBar.value = completed;
    progressBar.setAttribute('aria-valuetext', `${number.format(completed)} من ${number.format(rows.size)} موضوع مكتمل`);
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
        showFeedback(online ? 'انحفظ التقدّم بهالمتصفّح.' : 'انحفظ التقدّم.');
    } catch (error) {
        rows.get(id).select.value = state.statuses[id] || 'pending';
        showFeedback(error.message, true);
    } finally {
        patching = false;
    }
}

function openLink() {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    const sourceNav = target?.closest('#sources') || id === 'sources';
    for (const link of document.querySelectorAll('.topbar nav a')) {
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
    const [, progress] = await Promise.all([loadIndex(), requestProgress()]);
    renderProgress(progress, true);
    openLink();
    setInterval(async () => {
        if (document.hidden || patching) return;
        try { renderProgress(await requestProgress()); } catch { /* Keep the last saved snapshot visible and retry. */ }
    }, online ? 15000 : 2000);
    document.addEventListener('visibilitychange', async () => {
        if (!document.hidden && !patching) {
            try { renderProgress(await requestProgress()); } catch { /* The next scheduled refresh retries. */ }
        }
    });
} catch (error) {
    const message = document.querySelector('#load-error');
    message.textContent = error.message;
    message.hidden = false;
}
