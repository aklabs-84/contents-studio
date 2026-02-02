
import { useState } from 'react';
import { UploadCloud, Link as LinkIcon, ExternalLink, ArrowRight } from 'lucide-react';

interface DriveUploadProps {
    onComplete: (link: string) => void;
}

export default function DriveUpload({ onComplete }: DriveUploadProps) {
    const [inputLink, setInputLink] = useState('');
    const [error, setError] = useState('');

    const PROMPT_FOLDER = "https://drive.google.com/drive/folders/1U5Pn_fJ6EdAHsnhGdR_nqsBgeVM64vkl";
    const THUMBNAIL_FOLDER = "https://drive.google.com/drive/folders/1bw9OH-uQ1fSXUMgIw7j8Z9lNUwyupZo3";

    const handleComplete = () => {
        if (!inputLink.trim()) {
            setError('업로드된 파일의 공유 링크를 입력해주세요.');
            return;
        }
        setError('');
        onComplete(inputLink);
    };

    return (
        <div className="w-full max-w-3xl mx-auto space-y-10">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-slate-900">드라이브 업로드</h2>
                <p className="text-slate-500">생성된 WebP 이미지를 업로드하고 링크를 가져오세요.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <a
                    href={PROMPT_FOLDER}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block bg-blue-50 border-2 border-blue-100 p-8 rounded-3xl hover:bg-blue-100 hover:border-blue-200 transition-all text-left"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-200/50 rounded-xl text-blue-700">
                            <UploadCloud size={32} />
                        </div>
                        <ExternalLink size={20} className="text-blue-400 group-hover:text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-blue-900 mb-2">프롬프트 이미지 폴더</h3>
                    <p className="text-blue-700/80 text-sm font-medium">링크 1: 여기에 프롬프트 이미지 업로드</p>
                </a>

                <a
                    href={THUMBNAIL_FOLDER}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block bg-indigo-50 border-2 border-indigo-100 p-8 rounded-3xl hover:bg-indigo-100 hover:border-indigo-200 transition-all text-left"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-indigo-200/50 rounded-xl text-indigo-700">
                            <ImageIconIcon size={32} />
                        </div>
                        <ExternalLink size={20} className="text-indigo-400 group-hover:text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-bold text-indigo-900 mb-2">썸네일 폴더</h3>
                    <p className="text-indigo-700/80 text-sm font-medium">링크 2: 여기에 썸네일 업로드</p>
                </a>
            </div>

            <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100 space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                        구글 드라이브 공유 링크 붙여넣기
                    </label>
                    <div className="relative">
                        <input
                            type="text"
                            value={inputLink}
                            onChange={(e) => setInputLink(e.target.value)}
                            placeholder="https://drive.google.com/file/d/..."
                            className="w-full pl-6 pr-14 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none focus:border-emerald-500 focus:bg-white transition-all font-medium"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                            <LinkIcon size={20} />
                        </div>
                    </div>
                    {error && <p className="text-red-500 text-sm font-bold animate-in slide-in-from-left-1">{error}</p>}
                </div>

                <button
                    onClick={handleComplete}
                    className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-lg hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                    마크다운 생성 <ArrowRight size={20} />
                </button>
            </div>

        </div>
    );
}

function ImageIconIcon({ size, className }: { size?: number, className?: string }) {
    // Simple SVG for image icon if not importing Lucide's Image due to name conflict possibility/laziness
    // Actually I can import Image as ImageIcon from lucide-react in the file.
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
    );
}
