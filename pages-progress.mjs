import { changeStatus, validStatuses, viewProgress } from './study-progress.mjs?v=c2f6079c7745';

const legacyKey = `${new URL('./', import.meta.url).pathname}midterm-progress`;
export const storageKey = `${legacyKey}-personal-v1`;
const emptyProgress = { revision: 0, statuses: {}, notes: {} };

function readSaved(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    }
    catch { return null; }
}

function validChange(topicIds, change) {
    return change && topicIds.includes(change.id) && validStatuses.has(change.status);
}

function personalProgress(topicIds) {
    const saved = readSaved(storageKey);
    if (saved && Number.isSafeInteger(saved.revision) && saved.revision >= 0 && saved.statuses) {
        const statuses = Object.fromEntries(topicIds.filter((id) => validStatuses.has(saved.statuses[id]))
            .map((id) => [id, saved.statuses[id]]));
        return { ...emptyProgress, revision: saved.revision, statuses };
    }

    // Older versions saved only the actions a visitor took. Reapply those to a fresh checklist.
    const legacy = readSaved(legacyKey);
    if (!Array.isArray(legacy)) return emptyProgress;
    const statuses = legacy.filter((change) => validChange(topicIds, change))
        .reduce((result, { id, status }) => changeStatus(topicIds, result, id, status), {});
    return { ...emptyProgress, statuses };
}

export function requestProgress(topicIds, patchBody) {
    const progress = personalProgress(topicIds);
    if (!patchBody) return viewProgress(topicIds, progress);

    const change = JSON.parse(patchBody);
    if (!validChange(topicIds, change)) throw new Error('Invalid topic update.');
    const { id, status } = change;
    const statuses = changeStatus(topicIds, progress.statuses, id, status);
    const revision = progress.revision + 1;
    localStorage.setItem(storageKey, JSON.stringify({ revision, statuses }));
    return viewProgress(topicIds, { ...emptyProgress, revision, statuses });
}
