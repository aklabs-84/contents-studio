
import React, { useState } from 'react';
import { MultiAIClient } from '../../services/MultiAIClient';
import { Loader2, ArrowRight, Wand2, ImageIcon, FileText, Copy, Upload, ExternalLink } from 'lucide-react';

interface ThumbnailMakerProps {
    client: MultiAIClient;
    onComplete: (description: string, thumbnail: string) => void;
}

export default function ThumbnailMaker({ client, onComplete }: ThumbnailMakerProps) {
    const [input, setInput] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<any>(null);
    const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyzeText = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        setIsAnalyzing(true);
        setError(null);
        setAnalysis(null);
        setThumbnailUrl(null);

        try {
            // 1. Analyze text to get structured data
            const analysisPrompt = `
        Analyze the following web app URL or description.
        Input: ${input}

        Return the analysis in a JSON structure (ONLY JSON, no code blocks):
        {
          "headline": "A single sentence describing the core benefit",
          "appName": "The name of the web app",
          "englishName": "Short English version of the name or description",
          "steps": ["Step 1", "Step 2", "Step 3"],
          "visualTheme": "Describe the visual atmosphere, recommended color palette, and key objects/metaphors related to this app's purpose",
          "imagePromptEn": "A detailed, safe, and professional English prompt for generating a high-quality 3D illustration. Describe the scene, elements, atmosphere, and style. NO TEXT, NO LOGOS. SAFE CONTENT ONLY.",
          "imagePromptKo": "The Korean translation and explanation of the image prompt."
        }
        
        Constraint: All text output must be in Korean except for 'englishName' and 'imagePromptEn'.
        Ensure 'imagePromptEn' is completely safe, avoiding any violent, sexual, or copyrighted terms.
      `;

            // Use a fast model for text analysis if possible, but user selects model generally?
            // For now, let's hardcode a model or use a generic one if client handles it.
            // The client requires model string. I'll default to Google Gemini Flash for speed/cost if available, or try to pick one.
            // Actually, I should probably expose model selection in UI or auto-select.
            // For simplicity/robustness, I'll try to use 'google:gemini-2.5-flash' as default or ask user.
            // But the generic skill says "Select AI Model". I didn't pass selected model to this component.
            // I'll assume 'google:gemini-2.5-flash' is a good default for analysis. 
            // FIXME: Ideally pass selected model from App.tsx. I'll use a hardcoded default for now that matches the skill list.

            const analysisJson = await client.generateText('google:gemini-3-pro-preview', analysisPrompt);
            const cleanJson = analysisJson.replace(/```json|```/g, '').trim();
            const parsedAnalysis = JSON.parse(cleanJson);

            setAnalysis(parsedAnalysis);
            // Image generation is now manual
        } catch (err: any) {
            console.error(err);
            const step = 'Text Analysis';
            setError(`[${step}] ${err.message || 'Failed'}`);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setThumbnailUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="w-full max-w-3xl mx-auto space-y-10">
            <div className="text-center space-y-4">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">
                    앱 아이디어 설명
                </h2>
                <p className="text-slate-500 text-lg">
                    AI가 아이디어를 분석하고 멋진 썸네일을 생성합니다.
                </p>
            </div>

            <form onSubmit={handleAnalyzeText} className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[2rem] blur opacity-25 group-focus-within:opacity-100 transition duration-1000 group-focus-within:duration-200"></div>
                <div className="relative bg-white rounded-[2rem] p-2 shadow-xl ring-1 ring-slate-900/5">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="예: 디자이너를 위한 색상 팔레트 관리 앱..."
                        className="w-full min-h-[160px] p-6 bg-transparent outline-none text-slate-700 text-xl font-medium resize-none placeholder:text-slate-300"
                    />
                    <div className="flex justify-end p-2">
                        <button
                            type="submit"
                            disabled={isAnalyzing || !input.trim()}
                            className="bg-slate-900 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl active:scale-95"
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 className="animate-spin" /> 분석 및 생성 중...
                                </>
                            ) : (
                                <>
                                    <Wand2 size={20} /> 마법 생성하기
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>

            {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center font-medium animate-in fade-in flex flex-col items-center gap-2">
                    <p>오류: {error}</p>
                </div>
            )}

            {(thumbnailUrl || analysis) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-bottom-8 duration-700">
                    {/* Analysis Card */}
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col">
                        <div className="flex items-center gap-3 mb-6 text-emerald-600">
                            <FileText size={24} />
                            <h3 className="font-bold uppercase tracking-wider text-sm">설명</h3>
                        </div>
                        {analysis ? (
                            <div className="space-y-6 flex-grow">
                                <div>
                                    <h4 className="text-2xl font-black text-slate-900 mb-2">{analysis.appName}</h4>
                                    <p className="text-slate-500 font-medium leading-relaxed">{analysis.headline}</p>
                                </div>
                                <div className="space-y-3">
                                    {analysis.steps.map((step: string, i: number) => (
                                        <div key={i} className="flex gap-3 text-sm text-slate-600 font-medium bg-slate-50 p-3 rounded-xl border border-slate-100">
                                            <span className="bg-slate-200 w-6 h-6 flex items-center justify-center rounded-full text-slate-600 text-xs font-bold">{i + 1}</span>
                                            {step}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex-grow flex items-center justify-center opacity-20">
                                <Loader2 className="animate-spin w-8 h-8" />
                            </div>
                        )}
                    </div>

                    {/* Thumbnail Card */}
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col">
                        <div className="flex items-center gap-3 mb-6 text-primary">
                            <ImageIcon size={24} />
                            <h3 className="font-bold uppercase tracking-wider text-sm">썸네일</h3>
                        </div>
                        <div className="aspect-[4/3] bg-slate-100 rounded-2xl overflow-hidden relative group">
                            {thumbnailUrl ? (
                                <img src={thumbnailUrl} alt="Generated Thumbnail" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center p-6 text-slate-300 gap-4 overflow-hidden">
                                    {analysis ? (
                                        <div className="flex flex-col items-center justify-center w-full h-full p-4 gap-4">
                                            <a
                                                href="https://gemini.google.com"
                                                target="_blank"
                                                rel="noreferrer"
                                                className="px-6 py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 z-20"
                                            >
                                                <ExternalLink size={20} /> Gemini 열기
                                            </a>

                                            <div className="w-full h-32 border-2 border-dashed border-slate-300 rounded-xl hover:border-indigo-500 hover:bg-indigo-50/50 transition-colors flex flex-col items-center justify-center relative cursor-pointer group">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleImageUpload}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                                <div className="flex flex-col items-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                                                    <Upload size={24} className="mb-2" />
                                                    <span className="text-sm font-bold">이미지 업로드</span>
                                                    <span className="text-xs">또는 여기로 드래그</span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex-1 flex items-center justify-center">
                                            <ImageIcon size={48} />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Prompts Section */}
                        {analysis && (analysis.imagePromptKo || analysis.imagePromptEn) && (
                            <div className="mt-6 space-y-4">
                                {analysis.imagePromptKo && (
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 group relative">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">한글 설명</span>
                                            <button
                                                onClick={() => navigator.clipboard.writeText(analysis.imagePromptKo)}
                                                className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
                                                title="복사"
                                            >
                                                <Copy size={14} />
                                            </button>
                                        </div>
                                        <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                            {analysis.imagePromptKo}
                                        </p>
                                    </div>
                                )}

                                {analysis.imagePromptEn && (
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 group relative">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">English Prompt</span>
                                            <button
                                                onClick={() => navigator.clipboard.writeText(analysis.imagePromptEn)}
                                                className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
                                                title="Copy"
                                            >
                                                <Copy size={14} />
                                            </button>
                                        </div>
                                        <p className="text-sm text-slate-600 leading-relaxed italic font-light">
                                            {analysis.imagePromptEn}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}


            {thumbnailUrl && analysis && (
                <div className="flex justify-center pt-6 animate-in fade-in slide-in-from-bottom-4 delay-500">
                    <button
                        onClick={() => onComplete(analysis.headline + '\n\n' + analysis.steps.join('\n'), thumbnailUrl!)}
                        className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/30 flex items-center gap-2 transition-all active:scale-95 text-lg"
                    >
                        WebP 변환으로 이동 <ArrowRight size={20} />
                    </button>
                </div>
            )}
        </div>
    );
}
