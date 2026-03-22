import { createContext, useContext, useRef } from 'react';

import { mergeRefs, useInViewport, useScrollIntoView } from '@mantine/hooks';

const useCreateTaskInputScroll = () => {
    const scrollModelBase = useScrollIntoView<HTMLDivElement, HTMLDivElement>({
        duration: 200,
        offset: -100,
    });
    const { ref, inViewport } = useInViewport<HTMLDivElement>();
    const scrollModel = useRef({
        ...scrollModelBase,
        targetRef: mergeRefs(ref, scrollModelBase.targetRef),
        scrollIntoView: () => {
            if (!inViewport) {
                scrollModelBase.scrollIntoView({ alignment: 'center' });
            }
        },
    });

    return scrollModel.current;
};

export const useCreateTaskInputsScroll = () => {
    const newComment = useCreateTaskInputScroll();
    const editingComment = useCreateTaskInputScroll();
    const description = useCreateTaskInputScroll();
    const title = useCreateTaskInputScroll();
    const estimate = useCreateTaskInputScroll();
    const newSubtask = useCreateTaskInputScroll();
    const taskDetails = useCreateTaskInputScroll();

    const scrollableRef = mergeRefs(
        newComment.scrollableRef,
        editingComment.scrollableRef,
        description.scrollableRef,
        title.scrollableRef,
        estimate.scrollableRef,
        newSubtask.scrollableRef,
        taskDetails.scrollableRef,
    );

    return {
        newComment,
        editingComment,
        description,
        title,
        estimate,
        newSubtask,
        taskDetails,
        scrollableRef,
    };
};

type TaskInputsScroll = ReturnType<typeof useCreateTaskInputsScroll>;
type InjectableTaskInputsScroll = {
    [key in keyof Omit<TaskInputsScroll, 'scrollableRef'>]: Omit<
        TaskInputsScroll[key],
        'scrollableRef'
    >;
};

export const TaskInputsScrollContext = createContext<InjectableTaskInputsScroll | null>(null);

export const useTaskInputScroll = (modelKey: keyof InjectableTaskInputsScroll) => {
    const model = useContext(TaskInputsScrollContext);

    if (model === null) return null;

    return model[modelKey];
};
