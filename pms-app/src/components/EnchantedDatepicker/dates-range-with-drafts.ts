import { useCallback, useState } from 'react';

import { isAfter, isBefore } from 'date-fns';

export const useDatesRangeWithDrafts = () => {
    const [activeField, setActiveField] = useState<'start' | 'due'>('due');
    const [startDateDraft, setStartDateDraft] = useState<Date | null>(null);
    const [dueDateDraft, setDueDateDraft] = useState<Date | null>(null);
    const [parsedStartDate, setParsedStartDate] = useState<Date | null>(null);
    const [parsedDueDate, setParsedDueDate] = useState<Date | null>(null);

    const startDateDraftSubmit = useCallback(() => {
        const result = startDateDraft;

        if (result === null) {
            setStartDateDraft(null);
        }

        setParsedStartDate(result);

        if (result !== null && parsedDueDate !== null && isAfter(result, parsedDueDate)) {
            setParsedDueDate(null);
        }
    }, [startDateDraft, parsedDueDate]);

    const dueDateDraftSubmit = useCallback(() => {
        const result = dueDateDraft;

        if (result === null) {
            setDueDateDraft(null);
        }

        setParsedDueDate(result);
        if (result !== null && parsedStartDate !== null && isBefore(result, parsedStartDate)) {
            setParsedStartDate(null);
        }
    }, [dueDateDraft, parsedStartDate]);

    const submit = useCallback(() => {
        const result: [Date | null, Date | null] = [null, null];
        if (activeField === 'start') {
            result[0] = startDateDraft;
            if (result[0] !== null && parsedDueDate !== null && isAfter(result[0], parsedDueDate)) {
                result[1] = null;
            } else {
                result[1] = parsedDueDate;
            }
        } else {
            result[1] = dueDateDraft;
            if (
                result[1] !== null &&
                parsedStartDate !== null &&
                isBefore(result[1], parsedStartDate)
            ) {
                result[0] = null;
            } else {
                result[0] = parsedStartDate;
            }
        }

        return result;
    }, [activeField, startDateDraft, dueDateDraft, parsedStartDate, parsedDueDate]);

    const onSetParsedStartDate = (date: Date | null) => {
        setParsedStartDate(date);
        setStartDateDraft(date);
    };

    const onSetParsedDueDate = (date: Date | null) => {
        setParsedDueDate(date);
        setDueDateDraft(date);
    };

    return {
        startDateDraft,
        parsedStartDate,
        dueDateDraft,
        parsedDueDate,
        setDueDateDraft,
        setStartDateDraft,
        setParsedStartDate: onSetParsedStartDate,
        setParsedDueDate: onSetParsedDueDate,
        startDateDraftSubmit,
        dueDateDraftSubmit,
        activeField,
        setActiveField,
        submit,
    };
};
