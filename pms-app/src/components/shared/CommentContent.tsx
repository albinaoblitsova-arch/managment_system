import type { FC } from 'react';

import { Tooltip } from '@mantine/core';

// eslint-disable-next-line import-x/no-named-as-default
import DOMPurify from 'dompurify';
import { styled } from 'styled-components';

import type { TaskComment } from '~/types/task/TaskComment';

import { UserTagged } from '../TaskScreen/UserTagged';

type CommentContentProps = {
    data: TaskComment | null;
    withTooltip?: boolean;
    className?: string;
};

export const CommentContent: FC<CommentContentProps> = props => {
    const { data, withTooltip = false, className } = props;

    if (data === null || data.text.length === 0) return null;

    const { author, text } = data;

    const sanitizedContent = DOMPurify.sanitize(text, {
        ADD_ATTR: ['target', 'rel'], // Разрешаем атрибуты target и rel
    });

    // Создаем временный div для парсинга HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = sanitizedContent;

    // Находим все ссылки и добавляем им нужные атрибуты
    const links = tempDiv.getElementsByTagName('a');
    for (const link of links) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
    }

    const processedContent = tempDiv.innerHTML;
    const parts = processedContent.split(/(@[А-Яа-яA-Za-z]+ [А-Яа-яA-Za-z]+)/g);
    const content = parts.map((part: string, index: number) => {
        if (part.startsWith('@')) {
            return <UserTagged id={author.id} name={part.slice(1)} key={index} />;
        }

        return <span key={index} dangerouslySetInnerHTML={{ __html: part }} />;
    });

    if (withTooltip)
        return (
            <Tooltip position="top-start" label={<TooltipContent>{content}</TooltipContent>}>
                <div className={className}>{content}</div>
            </Tooltip>
        );

    return <span className={className}>{content}</span>;
};

const TooltipContent = styled.div`
    *:only-child {
        margin: 0;
        padding: 0;
    }
`;
