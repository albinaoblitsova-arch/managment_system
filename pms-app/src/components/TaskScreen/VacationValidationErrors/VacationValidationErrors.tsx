import { type FC } from 'react';

import { clsx } from 'clsx';

import styles from './VacationValidationErrors.module.scss';

type VacationValidationErrorsProps = {
    validationErrorsTitle: string;
    validationErrors: string[];
    className?: string;
};

export const VacationValidationErrors: FC<VacationValidationErrorsProps> = props => {
    const { validationErrors, validationErrorsTitle, className } = props;

    return (
        <section className={clsx(styles.validationErrors, className)}>
            <p id="errors-title" className={styles.validationErrorsTitle}>
                {validationErrorsTitle}
            </p>
            <ul aria-labelledby="errors-title" className={styles.validationErrorsList}>
                {validationErrors.map((error, index) => (
                    <li className={styles.validationError} key={index}>
                        {error}
                    </li>
                ))}
            </ul>
        </section>
    );
};
