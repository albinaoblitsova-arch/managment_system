<?php

return [
    'columns' => [
        'log_name' => [
            'label' => 'Тип',
        ],
        'event' => [
            'label' => 'Событие',
        ],
        'subject_type' => [
            'label'        => 'Объект',
            'soft_deleted' => ' (Мягкое удаление)',
            'deleted'      => ' (Удалено)',
        ],
        'causer' => [
            'label' => 'Пользователь',
        ],
        'properties' => [
            'label' => 'Свойства',
        ],
        'created_at' => [
            'label' => 'Дата',
        ],
    ],
    'filters' => [
        'created_at' => [
            'label'                   => 'Дата',
            'created_from'            => 'С',
            'created_from_indicator'  => 'С: :created_from',
            'created_until'           => 'По',
            'created_until_indicator' => 'По: :created_until',
        ],
        'event' => [
            'label' => 'Событие',
        ],
        'log_name' => [
            'label' => 'Тип лога',
        ],
    ],
];
