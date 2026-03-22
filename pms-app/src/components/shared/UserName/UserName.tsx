import type { FC, ReactNode } from 'react';

import type { User } from '~/api/user/contracts';

const getSuffixByName = (name: string): ReactNode | null => {
    switch (name) {
        case 'Sergey Semenov':
            return (
                <>
                    🥷
                    <span
                        style={{
                            fontSize: '0.7em',
                            background: 'black',
                            color: 'white',
                            border: '1px solid gray',
                            borderRadius: '2px',
                            padding: '0.2em 0.3em',
                            letterSpacing: '0.04em',
                            lineHeight: 1,
                        }}
                    >
                        Е777КХ
                    </span>
                    🗡️
                </>
            );
        default:
            return null;
    }
};

export const UserName: FC<{ user: User }> = ({ user: { name } }) => {
    const suffix = getSuffixByName(name);
    return (
        <>
            {name}
            {suffix !== null && <> {suffix}</>}
        </>
    );
};
