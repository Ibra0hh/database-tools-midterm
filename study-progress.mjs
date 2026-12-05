export const validStatuses = new Set(['pending', 'current', 'review', 'done']);

export function nextTopic(topicIds, statuses, after = '') {
    const position = topicIds.indexOf(after);
    const remaining = topicIds.slice(position + 1).concat(topicIds.slice(0, position + 1));
    const nextLesson = remaining.find((id) => id !== 'bank' && statuses[id] !== 'done');
    return nextLesson || remaining.find((id) => statuses[id] !== 'done') || null;
}

export function viewProgress(topicIds, progress) {
    const current = topicIds.find((id) => progress.statuses[id] === 'current') || null;
    return { ...progress, current, next: current || nextTopic(topicIds, progress.statuses), app: 'database-tools-midterm' };
}

export function changeStatus(topicIds, previousStatuses, id, status) {
    const statuses = { ...previousStatuses };
    if (status === 'current') {
        const previous = topicIds.find((topic) => statuses[topic] === 'current' && topic !== id);
        if (previous) statuses[previous] = 'review';
    }
    statuses[id] = status;
    if (previousStatuses[id] === 'current' && status === 'done') {
        const next = nextTopic(topicIds, statuses, id);
        if (next) statuses[next] = 'current';
    }
    return statuses;
}
