import { useState, useEffect } from 'react';

interface Theme {
    id: string;
    name: string;
    description?: string;
}

interface GenerationResult {
    success: boolean;
    data?: {
        url?: string;
        id?: string;
        status?: string;
    };
    message?: string;
    error?: string;
}

export default function DeckBuilder() {
    const [topic, setTopic] = useState('');
    const [audience, setAudience] = useState('marketing professionals, digital marketers');
    const [tone, setTone] = useState('professional, educational, engaging');
    const [selectedTheme, setSelectedTheme] = useState('');
    const [themes, setThemes] = useState<Theme[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingThemes, setLoadingThemes] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState<GenerationResult | null>(null);

    // Fetch available themes on component mount
    useEffect(() => {
        fetchThemes();
    }, []);

    const fetchThemes = async () => {
        setLoadingThemes(true);
        setError('');

        try {
            const response = await fetch('/api/gamma/themes');

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to fetch themes');
            }

            const data = await response.json();

            // Handle different possible response structures
            const themeList = data.themes || data.data || data || [];
            setThemes(themeList);

            // Try to pre-select Westgate theme if it exists
            const westgateTheme = themeList.find((t: Theme) =>
                t.name.toLowerCase().includes('westgate')
            );
            if (westgateTheme) {
                setSelectedTheme(westgateTheme.id);
            }
        } catch (err) {
            console.error('Error fetching themes:', err);
            setError(err instanceof Error ? err.message : 'Failed to load themes');
        } finally {
            setLoadingThemes(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!topic.trim()) {
            setError('Please enter a topic for your presentation');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const response = await fetch('/api/gamma/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    topic: topic.trim(),
                    themeId: selectedTheme || undefined,
                    audience: audience.trim() || undefined,
                    tone: tone.trim() || undefined,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.details || 'Failed to generate presentation');
            }

            setResult(data);
        } catch (err) {
            console.error('Error generating presentation:', err);
            setError(err instanceof Error ? err.message : 'An error occurred while generating the presentation');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto">
            <div className="card bg-white/10 backdrop-blur-sm shadow-xl">
                <div className="card-body">
                    <h2 className="card-title text-2xl mb-4">Create Training Deck</h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Topic Input */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text text-white font-semibold">
                                    What should this training deck be about?
                                </span>
                            </label>
                            <textarea
                                className="textarea textarea-bordered bg-white/90 text-gray-900 h-24"
                                placeholder="Example: SEO fundamentals for digital marketing, Social media advertising strategies, Email marketing best practices..."
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                disabled={loading}
                            />
                            <label className="label">
                                <span className="label-text-alt text-white/70">
                                    Be specific about what you want to cover
                                </span>
                            </label>
                        </div>

                        {/* Theme Selection */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text text-white font-semibold">
                                    Select Theme
                                </span>
                            </label>
                            {loadingThemes ? (
                                <div className="flex items-center gap-2">
                                    <span className="loading loading-spinner loading-sm"></span>
                                    <span className="text-white/70">Loading themes...</span>
                                </div>
                            ) : themes.length > 0 ? (
                                <select
                                    className="select select-bordered bg-white/90 text-gray-900"
                                    value={selectedTheme}
                                    onChange={(e) => setSelectedTheme(e.target.value)}
                                    disabled={loading}
                                >
                                    <option value="">Default theme</option>
                                    {themes.map((theme) => (
                                        <option key={theme.id} value={theme.id}>
                                            {theme.name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="text-white/70 text-sm">
                                    No themes available or theme loading failed. Using default theme.
                                </div>
                            )}
                            <label className="label">
                                <span className="label-text-alt text-white/70">
                                    Choose your branded Westgate Resorts theme or use default
                                </span>
                            </label>
                        </div>

                        {/* Audience Input */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text text-white font-semibold">
                                    Target Audience
                                </span>
                            </label>
                            <input
                                type="text"
                                className="input input-bordered bg-white/90 text-gray-900"
                                placeholder="marketing professionals, digital marketers"
                                value={audience}
                                onChange={(e) => setAudience(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {/* Tone Input */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text text-white font-semibold">
                                    Presentation Tone
                                </span>
                            </label>
                            <input
                                type="text"
                                className="input input-bordered bg-white/90 text-gray-900"
                                placeholder="professional, educational, engaging"
                                value={tone}
                                onChange={(e) => setTone(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {/* Error Display */}
                        {error && (
                            <div className="alert alert-error">
                                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Success Display */}
                        {result && result.success && (
                            <div className="alert alert-success">
                                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{result.message || 'Presentation generated successfully!'}</span>
                                    {result.data?.url && (
                                        <a
                                            href={result.data.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="link link-hover mt-1"
                                        >
                                            View your presentation →
                                        </a>
                                    )}
                                    {result.data?.id && !result.data?.url && (
                                        <span className="text-sm mt-1">
                                            Presentation ID: {result.data.id}
                                            {result.data.status && ` - Status: ${result.data.status}`}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="form-control mt-6">
                            <button
                                type="submit"
                                className="btn btn-primary btn-lg"
                                disabled={loading || !topic.trim()}
                            >
                                {loading ? (
                                    <>
                                        <span className="loading loading-spinner"></span>
                                        Generating Presentation...
                                    </>
                                ) : (
                                    'Generate Training Deck'
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Info Box */}
                    <div className="mt-6 p-4 bg-white/5 rounded-lg">
                        <h3 className="font-semibold text-white mb-2">What you'll get:</h3>
                        <ul className="text-white/80 text-sm space-y-1 list-disc list-inside">
                            <li>Professional title slide</li>
                            <li>Table of contents</li>
                            <li>Logically structured sections covering key concepts</li>
                            <li>AI-generated professional images</li>
                            <li>Conclusion and end slide</li>
                            <li>~15 slides optimized for training</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
