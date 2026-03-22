<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'google' => [
        'client_id' => env('GOOGLE_SSO_CLIENT_ID'),
        'client_secret' => env('GOOGLE_SSO_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_SSO_REDIRECT_URL'),
        'local_redirect' => env('GOOGLE_SSO_REDIRECT_LOCAL_URL'),
        'deals' => [
            'spreadsheet_id' => env('DEALS_GOOGLE_SPREADSHEET_ID'),
            'credentials_base64_json' => env('DEALS_GOOGLE_SERVICE_ACCOUNT_CREDENTIALS_BASE64_JSON'),
        ],
        'calendar_url' => env('GOOGLE_CALENDAR_URL'),
    ],
];
