export interface AIKeys {
    openai: string;
    anthropic: string;
    google: string;
}

export interface ValidationResult {
    valid: boolean;
    message: string;
}

export interface TextGenOptions {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    systemPrompt?: string;
    maxTokens?: number;
    temperature?: number;
}

export interface ImageGenOptions {
    size?: string; // '1024x1024'
    quality?: string; // 'standard' | 'hd'
    aspectRatio?: string; // '1:1' | '16:9' | '4:3'
}

export class MultiAIClient {
    private keys: AIKeys = { openai: '', anthropic: '', google: '' };
    private GOOGLE_BASE_URL = import.meta.env.DEV ? '/api/google' : 'https://generativelanguage.googleapis.com';
    private OPENAI_BASE_URL = import.meta.env.DEV ? '/api/openai' : 'https://api.openai.com';
    private ANTHROPIC_BASE_URL = import.meta.env.DEV ? '/api/anthropic' : 'https://api.anthropic.com';

    constructor(initialKeys?: Partial<AIKeys>) {
        if (initialKeys) {
            this.keys = { ...this.keys, ...initialKeys };
        }
    }

    setKey(provider: keyof AIKeys, key: string) {
        this.keys[provider] = key;
    }

    getKey(provider: keyof AIKeys) {
        return this.keys[provider];
    }

    private parseModel(value: string) {
        const [provider, model] = value.split(':');
        return { provider: provider as keyof AIKeys, model };
    }

    // ==================== API KEY VALIDATION ====================

    async validateKey(provider: keyof AIKeys): Promise<ValidationResult> {
        const key = this.keys[provider];
        if (!key) return { valid: false, message: '키 필요' };

        try {
            switch (provider) {
                case 'openai': return await this._validateOpenAI(key);
                case 'anthropic': return await this._validateAnthropic(key);
                case 'google': return await this._validateGoogle(key);
                default: return { valid: false, message: '알 수 없는 제공자' };
            }
        } catch (e: any) {
            return { valid: false, message: e.message || '검증 실패' };
        }
    }

    private async _validateOpenAI(key: string): Promise<ValidationResult> {
        const res = await fetch(`${this.OPENAI_BASE_URL}/v1/models`, {
            headers: { 'Authorization': `Bearer ${key}` }
        });
        if (res.ok) return { valid: true, message: '유효함' };
        if (res.status === 401) return { valid: false, message: '잘못된 키' };
        return { valid: false, message: `오류: ${res.status}` };
    }

    private async _validateAnthropic(key: string): Promise<ValidationResult> {
        const res = await fetch(`${this.ANTHROPIC_BASE_URL}/v1/messages`, {
            method: 'POST',
            headers: {
                'x-api-key': key,
                'anthropic-version': '2023-06-01',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'claude-3-haiku-20240307', // Using a known valid model for check
                max_tokens: 1,
                messages: [{ role: 'user', content: 'hi' }]
            })
        });
        if (res.ok) return { valid: true, message: '유효함' };
        if (res.status === 401) return { valid: false, message: '잘못된 키' };
        return { valid: true, message: '유효함 (제한됨)' }; // Other errors might be specific
    }

    private async _validateGoogle(key: string): Promise<ValidationResult> {
        const res = await fetch(
            `${this.GOOGLE_BASE_URL}/v1beta/models?key=${key}`
        );
        if (res.ok) return { valid: true, message: '유효함' };
        if (res.status === 400 || res.status === 403) return { valid: false, message: '잘못된 키' };
        return { valid: false, message: `오류: ${res.status}` };
    }

    // ==================== TEXT GENERATION ====================

    async generateText(modelValue: string, prompt: string, options: TextGenOptions = {}): Promise<string> {
        const { provider, model } = this.parseModel(modelValue);
        if (!this.keys[provider]) throw new Error(`${provider} API 키가 없습니다`);

        switch (provider) {
            case 'openai': return this._openaiText(model, prompt, options);
            case 'anthropic': return this._anthropicText(model, prompt, options);
            case 'google': return this._googleText(model, prompt, options);
            default: throw new Error(`Unknown provider: ${provider}`);
        }
    }

    private async _openaiText(model: string, prompt: string, options: TextGenOptions) {
        const { systemPrompt, maxTokens = 4096, temperature = 0.7 } = options;
        const messages: any[] = [];
        if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
        messages.push({ role: 'user', content: prompt });

        const res = await fetch(`${this.OPENAI_BASE_URL}/v1/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.keys.openai}`
            },
            body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature })
        });

        if (!res.ok) throw new Error((await res.json()).error?.message || 'OpenAI 오류');
        return (await res.json()).choices[0].message.content;
    }

    private async _anthropicText(model: string, prompt: string, options: TextGenOptions) {
        const { systemPrompt, maxTokens = 4096 } = options;
        const body: any = {
            model,
            max_tokens: maxTokens,
            messages: [{ role: 'user', content: prompt }]
        };
        if (systemPrompt) body.system = systemPrompt;

        const res = await fetch(`${this.ANTHROPIC_BASE_URL}/v1/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.keys.anthropic,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify(body)
        });

        if (!res.ok) throw new Error((await res.json()).error?.message || 'Anthropic 오류');
        return (await res.json()).content[0].text;
    }

    private async _googleText(model: string, prompt: string, options: TextGenOptions) {
        const { systemPrompt, maxTokens = 4096, temperature = 0.7 } = options;
        const body: any = {
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: maxTokens, temperature, responseMimeType: 'text/plain' }
        };
        if (systemPrompt) body.systemInstruction = { parts: [{ text: systemPrompt }] };

        const res = await fetch(
            `${this.GOOGLE_BASE_URL}/v1beta/models/${model}:generateContent?key=${this.keys.google}`,
            { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
        );

        if (!res.ok) throw new Error((await res.json()).error?.message || 'Google 오류');
        return (await res.json()).candidates[0].content.parts[0].text;
    }

    // ==================== IMAGE GENERATION ====================

    async generateImage(modelValue: string, prompt: string, options: ImageGenOptions = {}): Promise<string> {
        const { provider } = this.parseModel(modelValue);
        if (!this.keys[provider]) throw new Error(`${provider} API 키가 없습니다`);

        switch (provider) {
            case 'openai': return this._openaiImageGen(prompt, options);
            case 'google': return this._googleImageGen(this.parseModel(modelValue).model, prompt, options);
            case 'anthropic': throw new Error('Anthropic does not support image generation');
            default: throw new Error(`Unknown provider: ${provider}`);
        }
    }

    private async _openaiImageGen(prompt: string, options: ImageGenOptions) {
        const { size = '1024x1024', quality = 'standard' } = options;
        const res = await fetch(`${this.OPENAI_BASE_URL}/v1/images/generations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.keys.openai}`
            },
            body: JSON.stringify({ model: 'dall-e-3', prompt, n: 1, size, quality })
        });
        if (!res.ok) throw new Error((await res.json()).error?.message || 'OpenAI 이미지 오류');
        return (await res.json()).data[0].url;
    }

    private async _googleImageGen(model: string, prompt: string, _options: ImageGenOptions) {
        // Use the passed model (e.g. gemini-3-pro-image-preview)
        const res = await fetch(
            `${this.GOOGLE_BASE_URL}/v1beta/models/${model}:generateContent?key=${this.keys.google}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `Generate an image: ${prompt}` }] }]
                })
            }
        );

        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: { message: res.statusText } }));
            throw new Error(err.error?.message || `Google Image Error: ${res.status}`);
        }

        const data = await res.json();
        const part = data.candidates?.[0]?.content?.parts?.[0];

        if (part?.inlineData?.data) {
            // Already base64, usually needs prefix
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }

        // Fallback or error if no image
        throw new Error('No image data returned from Gemini 2.0 Flash');
    }
}
