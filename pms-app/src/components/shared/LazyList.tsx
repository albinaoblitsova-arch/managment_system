import type { ElementType, ReactNode } from 'react';
import { useReducer } from 'react';

import { InView } from 'react-intersection-observer';

type VisibleSetKey = string | number;
type VisibleSet = Record<VisibleSetKey, boolean>;

const useVisibleReducer = () => {
    const [state, dispatch] = useReducer(
        (s: VisibleSet, action: { type: 'set'; key: VisibleSetKey; value: boolean }) => ({
            ...s,
            [action.key]: action.value,
        }),
        {} as VisibleSet,
    );

    return {
        isVisible: (index: VisibleSetKey): boolean => state[index] ?? false,
        setVisibility: (key: VisibleSetKey, value: boolean): void => {
            dispatch({ type: 'set', key, value });
        },
    };
};

type LazyListProps<T extends { id: string }> = {
    items: T[];
    listComponent: ElementType;
    children: (f: { data: T; visible: boolean }) => ReactNode;
};

export const LazyList = <T extends { id: string }>({
    items,
    children,
    listComponent: ListComponent,
}: LazyListProps<T>) => {
    const { setVisibility, isVisible } = useVisibleReducer();

    return (
        <ListComponent>
            {items.map(item => (
                <InView
                    key={item.id}
                    onChange={inView => {
                        setVisibility(item.id, inView);
                    }}
                >
                    {children({ data: item, visible: isVisible(item.id) })}
                </InView>
            ))}
        </ListComponent>
    );
};
