
import { useState, useEffect } from 'react';
import { Copy, FileText, Download, Image as ImageIcon } from 'lucide-react';
import { marked } from 'marked';

interface MarkdownGeneratorProps {
    description: string;
    initialDriveLink: string;
}

export default function MarkdownGenerator({ description, initialDriveLink }: MarkdownGeneratorProps) {
    const [content, setContent] = useState(description);
    const [driveLink, setDriveLink] = useState(initialDriveLink);
    const [formattedLink, setFormattedLink] = useState('');
    const [previewHtml, setPreviewHtml] = useState('');

    // Update content if description prop changes differently (reset?)
    // But we want to preserve edits so maybe only on mount or if content is empty?
    useEffect(() => {
        if (description && content === '') {
            setContent(description);
        }
    }, [description]);

    useEffect(() => {
        // Logic from Google Drive Link Converter
        // /file/d/[ID]/view -> https://drive.google.com/thumbnail?id=[ID]&sz=w1000
        const extractFileId = (url: string) => {
            const regex = /(?:\/file\/d\/|\/d\/|id=)([\w-]{25,})/;
            const match = url.match(regex);
            return match ? match[1] : null;
        };

        const id = extractFileId(driveLink);
        if (id) {
            const direct = `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
            setFormattedLink(direct);
        } else {
            setFormattedLink('');
        }
    }, [driveLink]);

    const insertImage = () => {
        if (formattedLink) {
            const imageMarkdown = `\n\n![Image](${formattedLink})`;
            setContent(prev => prev + imageMarkdown);
        }
    };

    useEffect(() => {
        // Basic markdown parsing
        const parse = async () => {
            const html = await marked.parse(content);
            setPreviewHtml(html);
        };
        parse();
    }, [content]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(content);
        // Toast?
    };

    const downloadMarkdown = () => {
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'content.md';
        a.click();
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[600px]">

                {/* Editor Column */}
                <div className="flex flex-col gap-4 h-full">
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">드라이브 링크 (소스)</label>
                            <div className="flex gap-2">
                                <input
                                    value={driveLink}
                                    onChange={(e) => setDriveLink(e.target.value)}
                                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                                    placeholder="Paste Drive Link..."
                                />
                                <button
                                    onClick={insertImage}
                                    disabled={!formattedLink}
                                    className="px-3 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-bold text-xs hover:bg-emerald-200 disabled:opacity-50 transition-colors flex items-center gap-1"
                                >
                                    <ImageIcon size={14} /> 삽입
                                </button>
                            </div>
                            {formattedLink && (
                                <div className="mt-2 text-xs text-slate-400 truncate flex items-center gap-1">
                                    <CheckCircle2Icon size={12} className="text-emerald-500" /> 변환됨: {formattedLink}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col relative group">
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="flex-1 w-full p-6 resize-none outline-none font-mono text-sm leading-relaxed text-slate-700 bg-slate-50/30 focus:bg-white transition-colors"
                        />
                        <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={copyToClipboard} className="p-2 bg-white shadow-md border rounded-lg hover:bg-slate-50 text-slate-600" title="복사">
                                <Copy size={18} />
                            </button>
                            <button onClick={downloadMarkdown} className="p-2 bg-white shadow-md border rounded-lg hover:bg-slate-50 text-slate-600" title="다운로드">
                                <Download size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Preview Column */}
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <h3 className="font-bold text-slate-700 flex items-center gap-2"><FileText size={18} /> 미리보기</h3>
                    </div>
                    <div className="flex-1 p-8 overflow-y-auto prose prose-slate max-w-none">
                        <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
                    </div>
                </div>

            </div>
        </div>
    );
}

function CheckCircle2Icon({ size, className }: { size?: number, className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    )
}
