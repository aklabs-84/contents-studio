
import { X, Check, AlertCircle, Loader2, Key } from 'lucide-react';
import type { AIKeys, ValidationResult } from '../../services/MultiAIClient';
import { cn } from '../../utils/cn';

interface ApiKeyModalProps {
    isOpen: boolean;
    onClose: () => void;
    keys: AIKeys;
    updateKey: (provider: keyof AIKeys, key: string) => void;
    validateKey: (provider: keyof AIKeys) => Promise<ValidationResult>;
    validation: Record<keyof AIKeys, ValidationResult | null>;
}

export default function ApiKeyModal({ isOpen, onClose, keys, updateKey, validateKey, validation }: ApiKeyModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                            <span className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                                <Key size={20} className="text-slate-600" />
                            </span>
                            AI 설정
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {(Object.keys(keys) as Array<keyof AIKeys>).map((provider) => {
                            const result = validation[provider];

                            return (
                                <div key={provider} className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider block">
                                        {provider} API 키
                                    </label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-grow">
                                            <input
                                                type="password"
                                                value={keys[provider]}
                                                onChange={(e) => updateKey(provider, e.target.value)}
                                                placeholder={`sk-...`}
                                                className={cn(
                                                    "w-full px-4 py-3 bg-slate-50 border-2 rounded-xl outline-none transition-all font-mono text-sm",
                                                    result?.valid ? "border-emerald-200 focus:border-emerald-500 bg-emerald-50/30" :
                                                        result?.valid === false && result.message !== 'Validating...' ? "border-red-200 focus:border-red-500 bg-red-50/30" :
                                                            "border-slate-200 focus:border-primary focus:bg-white"
                                                )}
                                            />
                                        </div>
                                        <button
                                            onClick={() => validateKey(provider)}
                                            disabled={!keys[provider] || (result?.message === 'Validating...')}
                                            className="px-4 py-2 bg-slate-900 text-white rounded-xl font-medium text-sm hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all min-w-[80px]"
                                        >
                                            {result?.message === 'Validating...' ? (
                                                <Loader2 size={18} className="animate-spin mx-auto" />
                                            ) : (
                                                '확인'
                                            )}
                                        </button>
                                    </div>

                                    {result && (
                                        <div className={cn(
                                            "text-xs font-bold flex items-center gap-1.5 animate-in slide-in-from-top-1",
                                            result.valid ? "text-emerald-600" : "text-red-500"
                                        )}>
                                            {result.valid ? <Check size={14} /> : <AlertCircle size={14} />}
                                            {result.message}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200"
                        >
                            완료
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
