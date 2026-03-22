<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use Mockery;
use Tests\TestCase;

class GoogleSSORedirectQueryTest extends TestCase
{
    public function testGoogleSSORedirectQuery()
    {
        $mockSocialite = Mockery::mock('Laravel\Socialite\Contracts\Factory');
        $mockDriver = Mockery::mock('Laravel\Socialite\Contracts\Provider');
        $mockRedirect = Mockery::mock('Laravel\Socialite\Contracts\Provider');

        $mockSocialite->shouldReceive('driver')->with('app-google')->andReturn($mockDriver);
        $mockDriver->shouldReceive('with')->andReturn($mockDriver);
        $mockDriver->shouldReceive('redirect')->andReturn($mockRedirect);
        $mockRedirect->shouldReceive('getTargetUrl')->andReturn('https://accounts.google.com/o/oauth2/auth');

        $this->app->instance('Laravel\Socialite\Contracts\Factory', $mockSocialite);

        $response = $this->postJson('/graphql/guest', [
            'query' => '
                {
                    googleSSORedirect {
                        redirect_url
                    }
                }
            ',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'googleSSORedirect' => [
                        'redirect_url' => 'https://accounts.google.com/o/oauth2/auth',
                    ],
                ],
            ]);
    }
}
