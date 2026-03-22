export const makeMyWeekWorkLink = (userName: string) => {
    const payload = {
        dataset_query: {
            database: 2,
            type: 'query',
            query: {
                'joins': [
                    {
                        'strategy': 'left-join',
                        'alias': 'Users',
                        'condition': [
                            '=',
                            [
                                'field',
                                529,
                                {
                                    'base-type': 'type/BigInteger',
                                },
                            ],
                            [
                                'field',
                                468,
                                {
                                    'base-type': 'type/BigInteger',
                                    'join-alias': 'Users',
                                },
                            ],
                        ],
                        'source-table': 12,
                    },
                    {
                        'strategy': 'left-join',
                        'alias': 'Tasks',
                        'condition': [
                            '=',
                            [
                                'field',
                                527,
                                {
                                    'base-type': 'type/BigInteger',
                                },
                            ],
                            [
                                'field',
                                126,
                                {
                                    'base-type': 'type/BigInteger',
                                    'join-alias': 'Tasks',
                                },
                            ],
                        ],
                        'source-table': 29,
                    },
                ],
                'expression-idents': {
                    hours: '_JS5aLwK6aVGcrhE4daOa',
                },
                'filter': [
                    'and',
                    [
                        '=',
                        [
                            'field',
                            466,
                            {
                                'base-type': 'type/Text',
                                'join-alias': 'Users',
                            },
                        ],
                        userName,
                    ],
                    [
                        'time-interval',
                        [
                            'field',
                            532,
                            {
                                'base-type': 'type/Date',
                            },
                        ],
                        0,
                        'week',
                    ],
                ],
                'source-table': 58,
                'expressions': {
                    hours: [
                        '/',
                        [
                            'field',
                            530,
                            {
                                'base-type': 'type/BigInteger',
                            },
                        ],
                        3600,
                    ],
                },
                'breakout': [
                    [
                        'field',
                        105,
                        {
                            'base-type': 'type/Text',
                            'join-alias': 'Tasks',
                        },
                    ],
                    [
                        'field',
                        532,
                        {
                            'base-type': 'type/Date',
                            'temporal-unit': 'day',
                        },
                    ],
                ],
                'order-by': [
                    [
                        'asc',
                        [
                            'field',
                            532,
                            {
                                'base-type': 'type/Date',
                                'temporal-unit': 'day',
                            },
                        ],
                    ],
                ],
                'aggregation': [
                    [
                        'sum',
                        [
                            'expression',
                            'hours',
                            {
                                'base-type': 'type/Float',
                            },
                        ],
                    ],
                ],
            },
        },
        display: 'pivot',
        displayIsLocked: true,
        parameters: [],
        visualization_settings: {
            'table.pivot': true,
            'table.pivot_column': 'date',
            'table.cell_column': 'date',
            'pivot_table.column_split': {
                rows: ['name'],
                columns: ['date'],
                values: ['sum'],
            },
            'pivot_table.column_widths': {
                leftHeaderWidths: [380],
                totalLeftHeaderWidths: 380,
            },
            'pivot.show_column_totals': true,
            'column_settings': {
                '["name","date"]': {
                    'pivot_table.column_sort_order': null,
                },
            },
            'pivot.condense_duplicate_totals': true,
            'pivot.show_row_totals': true,
        },
        original_card_id: 82,
        type: 'question',
    };

    return (
        'https://metabase.feip.dev/question#' +
        btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    );
};
