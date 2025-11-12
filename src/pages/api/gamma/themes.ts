import type { APIRoute } from 'astro';

/**
 * API endpoint to fetch available Gamma themes
 * GET /api/gamma/themes
 */
export const GET: APIRoute = async ({ request }) => {
    const apiKey = import.meta.env.GAMMA_API_KEY;

    if (!apiKey) {
        return new Response(
            JSON.stringify({ error: 'Gamma API key not configured' }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }

    try {
        const response = await fetch('https://public-api.gamma.app/v1.0/themes', {
            method: 'GET',
            headers: {
                'X-API-KEY': apiKey,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Gamma API error:', errorText);
            return new Response(
                JSON.stringify({
                    error: 'Failed to fetch themes from Gamma',
                    details: errorText
                }),
                {
                    status: response.status,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }

        const themes = await response.json();

        return new Response(
            JSON.stringify(themes),
            {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    } catch (error) {
        console.error('Error fetching Gamma themes:', error);
        return new Response(
            JSON.stringify({
                error: 'Failed to fetch themes',
                details: error instanceof Error ? error.message : 'Unknown error'
            }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
};
