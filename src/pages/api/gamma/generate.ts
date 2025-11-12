import type { APIRoute } from 'astro';

interface GenerateRequest {
    topic: string;
    themeId?: string;
    audience?: string;
    tone?: string;
}

/**
 * API endpoint to generate a Gamma presentation
 * POST /api/gamma/generate
 *
 * Body:
 * {
 *   topic: string - The presentation topic
 *   themeId?: string - Gamma theme ID (optional)
 *   audience?: string - Target audience (optional)
 *   tone?: string - Presentation tone (optional)
 * }
 */
export const POST: APIRoute = async ({ request }) => {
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
        const body: GenerateRequest = await request.json();
        const { topic, themeId, audience, tone } = body;

        if (!topic || topic.trim().length === 0) {
            return new Response(
                JSON.stringify({ error: 'Topic is required' }),
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }

        // Structure the content for a training deck
        // The prompt includes instructions for proper structure
        const structuredPrompt = `Create a comprehensive training deck about: ${topic}

Structure the presentation with:
1. A compelling title slide
2. A table of contents slide listing all main sections
3. Multiple content sections covering key concepts, broken down logically
4. Each section should include:
   - Clear explanations
   - Key takeaways
   - Practical examples or use cases
5. A conclusion/summary slide
6. A final "Thank You" or "Questions?" slide

Focus on digital marketing concepts and make it suitable for training purposes.`;

        // Prepare the Gamma API request
        const gammaRequest = {
            inputText: structuredPrompt,
            textMode: 'generate',
            format: 'presentation',
            ...(themeId && { themeId }), // Include themeId if provided
            numCards: 15, // Reasonable number for a training deck
            cardSplit: 'auto',
            additionalInstructions: 'Include a title slide at the beginning, a table of contents as the second slide, and an end slide. Break down complex topics into digestible sections. Use clear headings and bullet points.',
            textOptions: {
                amount: 'detailed',
                tone: tone || 'professional, educational, engaging',
                audience: audience || 'marketing professionals, digital marketers, trainees',
                language: 'en'
            },
            imageOptions: {
                source: 'aiGenerated',
                model: 'imagen-4-pro',
                style: 'professional'
            }
        };

        // Call Gamma API
        const response = await fetch('https://public-api.gamma.app/v1.0/generations', {
            method: 'POST',
            headers: {
                'X-API-KEY': apiKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gammaRequest)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Gamma API error:', errorText);
            return new Response(
                JSON.stringify({
                    error: 'Failed to generate presentation',
                    details: errorText,
                    status: response.status
                }),
                {
                    status: response.status,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }

        const result = await response.json();

        return new Response(
            JSON.stringify({
                success: true,
                data: result,
                message: 'Presentation generated successfully'
            }),
            {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    } catch (error) {
        console.error('Error generating presentation:', error);
        return new Response(
            JSON.stringify({
                error: 'Failed to generate presentation',
                details: error instanceof Error ? error.message : 'Unknown error'
            }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
};
