import type { FC } from 'react';
import { useEffect, useRef } from 'react';

import { Button, UnstyledButton } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { constVoid } from 'fp-ts/function';

import { IconDotsVertical } from '@tabler/icons-react';

import { projectDescription } from '~/store/project';
import { $projectInfo } from '~/store/project/info';

import { TextPresenter } from '~/components/shared/TextPresenter';

import { UpdateProjectDescriptionModal } from './UpdateModal';

import styles from './ProjectDescription.module.scss';

const viewModel = {
    onDescriptionClick: projectDescription.updateInitiated,
};

const Empty: FC = () => {
    const { onDescriptionClick } = useUnit(viewModel);
    return (
        <Button
            className={styles.empty}
            variant="transparent"
            size="compact-xs"
            w="100%"
            onClick={onDescriptionClick}
        >
            Добавить описание
        </Button>
    );
};

const setScrollIndicatorDisplayCustomProperty = (
    targetElement: HTMLElement,
    { clientHeight, scrollHeight }: HTMLElement,
) => {
    targetElement.style.setProperty(
        '--scroll-indicator-display',
        scrollHeight > clientHeight ? 'var(--display-visible)' : 'var(--display-hidden)',
    );
};

const Description: FC<{ description: string }> = ({ description }) => {
    const { onDescriptionClick } = useUnit(viewModel);
    const rootRef = useRef<HTMLButtonElement | null>(null);
    const scrollableElementRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        const { current: root } = rootRef;
        const { current: scrollableElement } = scrollableElementRef;
        const noop = constVoid;
        if (root === null) return noop;
        if (scrollableElement === null) return noop;
        const update = () => {
            setScrollIndicatorDisplayCustomProperty(root, scrollableElement);
        };
        const observer = new ResizeObserver(() => {
            update();
        });
        observer.observe(scrollableElement);
        return () => {
            observer.unobserve(scrollableElement);
        };
    }, [/* effect dep */ description]);
    return (
        <UnstyledButton
            ref={rootRef}
            className={styles.description}
            onClick={onDescriptionClick}
            w="100%"
        >
            <TextPresenter
                ref={scrollableElementRef}
                className={styles.descriptionPresenter}
                value={description}
            />
            <div className={styles.dotsIcon}>
                <IconDotsVertical size="1em" />
            </div>
        </UnstyledButton>
    );
};

export const ProjectDescription: FC = () => {
    const description = useStoreMap({
        store: $projectInfo,
        fn: project => project.description,
        keys: [],
    });

    return (
        <>
            {description === null ? <Empty /> : <Description {...{ description }} />}
            <UpdateProjectDescriptionModal />
        </>
    );
};
