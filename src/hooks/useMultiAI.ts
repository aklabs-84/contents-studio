import { useState, useCallback, useEffect } from 'react';
import { MultiAIClient } from '../services/MultiAIClient';
import type { AIKeys, ValidationResult } from '../services/MultiAIClient';

export function useMultiAI() {
    const [client] = useState(() => new MultiAIClient());
    const [keys, setKeys] = useState<AIKeys>({ openai: '', anthropic: '', google: '' });
    const [validation, setValidation] = useState<Record<keyof AIKeys, ValidationResult | null>>({
        openai: null, anthropic: null, google: null
    });

    // Load keys from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem('ai_keys');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setKeys(parsed);
                Object.entries(parsed).forEach(([provider, key]) => {
                    if (key) client.setKey(provider as keyof AIKeys, key as string);
                });
            } catch (e) {
                console.error("Failed to parse stored keys", e);
            }
        }
    }, [client]);

    const updateKey = useCallback((provider: keyof AIKeys, key: string) => {
        setKeys(prev => {
            const newKeys = { ...prev, [provider]: key };
            localStorage.setItem('ai_keys', JSON.stringify(newKeys));
            return newKeys;
        });
        client.setKey(provider, key);
        setValidation(prev => ({ ...prev, [provider]: null }));
    }, [client]);

    const validateKey = useCallback(async (provider: keyof AIKeys) => {
        // Optimistic UI for validating
        setValidation(prev => ({ ...prev, [provider]: { valid: false, message: 'Validating...' } }));
        const result = await client.validateKey(provider);
        setValidation(prev => ({ ...prev, [provider]: result }));
        return result;
    }, [client]);

    return { client, keys, updateKey, validateKey, validation };
}
