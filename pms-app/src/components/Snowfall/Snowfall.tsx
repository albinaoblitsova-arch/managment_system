import type { FC } from 'react';

import styles from './Snowfall.module.scss';

const snowflakes = ['❄', '❅', '❆', '✵', '✶', '✷', '✸', '✹'];
const colors = ['#ffffff', '#e6f2ff', '#d9e6ff', '#ccdbff', '#b3c6ff', '#99b3ff'];

export const Snowfall: FC = () => (
    <div className={styles.container}>
        {Array.from({ length: 50 }, (_, index) => {
            const animationDuration = `${Math.random() * (20 - 5) + 5}s`;
            const animationDelay = `${Math.random() * 5}s`;

            return (
                <div
                    key={index}
                    className={styles.snowflake}
                    style={{
                        color: colors[Math.floor(Math.random() * colors.length)],
                        fontSize: `${Math.random() * (20 - 10) + 10}px`,
                        left: `${Math.random() * 100}%`,
                        animationDuration: `${animationDuration}, 3s`,
                        animationDelay: `${animationDelay}, ${animationDelay}`,
                        opacity: '0.7',
                        willChange: 'transform',
                    }}
                >
                    {snowflakes[Math.floor(Math.random() * snowflakes.length)]}
                </div>
            );
        })}
    </div>
);
