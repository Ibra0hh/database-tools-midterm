import { changeStatus, validStatuses, viewProgress } from './study-progress.mjs?v=c2f6079c7745';

const storageKey = `${new URL('./', import.meta.url).pathname}midterm-progress`;
let published;

function browserChanges() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        return Array.isArray(saved) ? saved : [];
    }
    catch { return []; }
}

function applicableChanges(topicIds, changes) {
    const current = viewProgress(topicIds, published).current;
    return changes.filter((change) => change && topicIds.includes(change.id) && validStatuses.has(change.status) &&
        (published.statuses[change.id] || 'pending') === change.originalStatus &&
        (change.status !== 'current' || change.originalCurrent === current));
}

function browserProgress(topicIds, changes) {
    const statuses = changes.reduce((result, { id, status }) => changeStatus(topicIds, result, id, status), published.statuses);
    return viewProgress(topicIds, { ...published, statuses });
}

export async function requestProgress(topicIds, patchBody) {
    if (!patchBody || !published) {
        const url = new URL('./progress.json', import.meta.url);
        url.searchParams.set('v', Math.floor(Date.now() / 15000));
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error('تعذّر تحميل التقدّم من الموقع.');
        const remote = await response.json();
        if (!published || remote.revision >= published.revision) published = remote;
    }

    const changes = applicableChanges(topicIds, browserChanges());
    if (patchBody) {
        const { id, status } = JSON.parse(patchBody);
        changes.push({ id, status, originalStatus: published.statuses[id] || 'pending', originalCurrent: viewProgress(topicIds, published).current });
        try { localStorage.setItem(storageKey, JSON.stringify(changes)); }
        catch { throw new Error('المتصفّح ما قدر يحفظ التقدّم.'); }
    }
    return browserProgress(topicIds, changes);
}
