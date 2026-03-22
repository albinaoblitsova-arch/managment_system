import { forwardRef } from 'react';

import { Checkbox } from '@mantine/core';

import { IconBug } from '@tabler/icons-react';
import { styled } from 'styled-components';

import type { CustomFieldViewModel } from '~/types/task/CustomField';

import { EnhancedCustomFieldControl } from './CustomField/CustomFieldControl';
import { CustomFieldIcon } from './CustomField/CustomFieldIcon';
import { getEnhancedCustomFieldLabel } from './CustomField/utils';

type TaskDetailsProps = {
    customFields: CustomFieldViewModel[];
    onCustomFieldChange: (fieldName: string, value: string | null) => void;
    onCustomFieldBlur: (fieldName: string, value: string | null) => void;
    isBugOnProduction: boolean;
    onBugCheckboxChange: (checked: boolean) => void;
};

export const TaskDetails = forwardRef<HTMLDivElement, TaskDetailsProps>(
    (
        {
            customFields,
            onCustomFieldChange,
            onCustomFieldBlur,
            isBugOnProduction,
            onBugCheckboxChange,
        },
        ref,
    ) => (
        <Table ref={ref}>
            {customFields.map((field: CustomFieldViewModel) => (
                <TableRow key={field.name}>
                    <TableItemTitle>
                        <CustomFieldIcon type={field.type} />
                        {getEnhancedCustomFieldLabel(field)}
                    </TableItemTitle>
                    <TableItem>
                        <EnhancedCustomFieldControl
                            field={field}
                            onChange={onCustomFieldChange}
                            onBlur={onCustomFieldBlur}
                        />
                    </TableItem>
                </TableRow>
            ))}
            <TableRow>
                <TableItemTitle>
                    <IconBug size={16} style={{ color: '#868E96' }} />
                    Production Bug
                </TableItemTitle>
                <TableItem>
                    <BugCheckbox
                        checked={isBugOnProduction}
                        onChange={event => {
                            onBugCheckboxChange(event.currentTarget.checked);
                        }}
                    />
                </TableItem>
            </TableRow>
        </Table>
    ),
);

TaskDetails.displayName = 'TaskDetails';

const Table = styled.div`
    display: flex;
    flex-flow: column wrap;
    justify-content: flex-start;
    width: 100%;
    height: fit-content;
    margin-top: 32px;
    border-radius: 4px;
    border: 1px solid #dee2e6;
    color: #000000;
    font-size: 14px;
    font-weight: 400;
    line-height: 1;

    > :not(:last-child) {
        border-bottom: 1px solid #dee2e6;
    }
`;

const TableRow = styled.div`
    --title-cell-border: 1px solid #dee2e6;

    display: flex;
    flex-flow: column;

    > :first-child {
        padding: 12px;
    }

    @container (width > 30em) {
        --title-flex-basis: 250px;

        flex-flow: row;

        > :first-child {
            border-right: var(--title-cell-border);
        }
    }
`;

const TableItemTitle = styled.div`
    display: flex;
    flex-basis: var(--title-flex-basis);
    align-items: center;
    gap: 8px;
`;

const TableItem = styled.div`
    flex-grow: 1;
    display: flex;
    align-items: center;
`;

const BugCheckbox = styled(Checkbox)`
    margin-left: 12px;
`;
