import type { FC } from 'react';

import { styled } from 'styled-components';

import { vwSmallDown } from '~/styles/lib';

const listElements = [
    { bold: 'запросов: ', base: 'заказать справку для банка, попросить новую мышку' },
    { bold: 'предложений: ', base: 'улучшить процесс, сделать перестановку' },
    { bold: 'жалоб' },
    { bold: 'любых вопросов' },
];

const CareTaskDescriptionWrapper = styled.div`
    display: flex;
    flex-direction: column;
`;

const Base = styled.span`
    line-height: 1.13;
    font-size: 1rem;
    color: #212529;
    text-wrap: balance;

    ${vwSmallDown} {
        font-size: 0.875rem;
    }
`;

const Bold = styled(Base)`
    font-weight: 600;
`;

const Ul = styled.ul`
    padding-left: 1.5em;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-block: 16px;
    line-height: 1.13;

    ${vwSmallDown} {
        padding-block: 12px;
    }
`;

export const CareTaskDescription: FC = () => (
    <CareTaskDescriptionWrapper>
        <Base>Эта форма для:</Base>
        <Ul>
            {listElements.map(({ bold, base }) => (
                <li key={bold}>
                    <Bold>{bold}</Bold>
                    {base !== undefined ? <Base>{base}</Base> : null}
                </li>
            ))}
        </Ul>

        <Base>
            Все запросы попадают в руки руководителя отдела персонала — Ани Лисовской (либо лица из
            круга руководителей ее заменяющего)
            <br />
            <br />
            P.S. вы можете отправить форму анонимно, поставив соответствующую галочку
        </Base>
    </CareTaskDescriptionWrapper>
);
