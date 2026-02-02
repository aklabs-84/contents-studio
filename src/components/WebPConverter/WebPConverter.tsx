
import { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Download, Eraser, ImageIcon, ArrowRight, CheckCircle2, Loader2, Save } from 'lucide-react';
import JSZip from 'jszip';
import { convertFileToWebP, formatBytes } from '../../services/imageService';
import { cn } from '../../utils/cn';

interface WebPConverterProps {
    thumbnailUrl: string | null;
    onComplete: () => void;
}

interface ConvertedImage {
    id: string;
    originalName: string;
    originalSize: number;
    webpBlob: Blob;
    webpUrl: string;
    webpSize: number;
    width: number;
    height: number;
    status: 'processing' | 'completed' | 'error';
}

export default function WebPConverter({ thumbnailUrl, onComplete }: WebPConverterProps) {
    const [images, setImages] = useState<ConvertedImage[]>([]);
    const [quality, setQuality] = useState(0.8);
    const [isProcessing, setIsProcessing] = useState(false);

    // Auto-convert thumbnail if present
    useEffect(() => {
        if (thumbnailUrl && images.length === 0) {
            const processThumbnail = async () => {
                setIsProcessing(true);
                try {
                    const res = await fetch(thumbnailUrl);
                    const blob = await res.blob();
                    const file = new File([blob], "generated-thumbnail.png", { type: "image/png" });

                    const result = await convertFileToWebP(file, { quality });

                    setImages([{
                        id: 'thumb-gen',
                        originalName: 'generated-thumbnail.png',
                        originalSize: file.size,
                        webpBlob: result.blob,
                        webpUrl: URL.createObjectURL(result.blob),
                        webpSize: result.blob.size,
                        width: result.width,
                        height: result.height,
                        status: 'completed'
                    }]);
                } catch (e) {
                    console.error("Auto-convert failed", e);
                } finally {
                    setIsProcessing(false);
                }
            };
            processThumbnail();
        }
    }, [thumbnailUrl]); // Run once when thumbnailUrl changes (if empty list)

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        setIsProcessing(true);

        // Add placeholders
        const newImgs = acceptedFiles.map(file => ({
            id: Math.random().toString(36).substr(2, 9),
            originalName: file.name,
            originalSize: file.size,
            webpBlob: new Blob(),
            webpUrl: '',
            webpSize: 0,
            width: 0,
            height: 0,
            status: 'processing' as const
        }));

        setImages(prev => [...prev, ...newImgs]);

        // Process
        for (let i = 0; i < acceptedFiles.length; i++) {
            const file = acceptedFiles[i];
            const placeholder = newImgs[i];
            try {
                const res = await convertFileToWebP(file, { quality });
                setImages(prev => prev.map(img => img.id === placeholder.id ? {
                    ...img,
                    webpBlob: res.blob,
                    webpUrl: URL.createObjectURL(res.blob),
                    webpSize: res.blob.size,
                    width: res.width,
                    height: res.height,
                    status: 'completed'
                } : img));
            } catch (e) {
                setImages(prev => prev.map(img => img.id === placeholder.id ? { ...img, status: 'error' } : img));
            }
        }
        setIsProcessing(false);
    }, [quality]);


    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        disabled: isProcessing
    });

    const downloadAll = async () => {
        if (images.length === 0) return;
        const zip = new JSZip();
        images.forEach(img => {
            if (img.status === 'completed') {
                const name = img.originalName.replace(/\.[^/.]+$/, "") + ".webp";
                zip.file(name, img.webpBlob);
            }
        });
        const content = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = `converted_images_${Date.now()}.zip`;
        link.click();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-slate-900">WebP 변환</h2>
                <p className="text-slate-500">업로드 전 이미지를 웹용으로 최적화하세요.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div {...getRootProps()} className={cn(
                        "border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[300px]",
                        isDragActive ? "border-primary bg-blue-50/50 scale-[1.02]" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    )}>
                        <input {...getInputProps()} />
                        <div className="w-16 h-16 bg-blue-100 text-primary rounded-full flex items-center justify-center mb-4">
                            <ImageIcon size={32} />
                        </div>
                        <p className="font-bold text-lg text-slate-700">이미지를 여기에 드롭하세요</p>
                        <p className="text-slate-400 text-sm mt-2">또는 클릭하여 찾아보기</p>
                    </div>
                </div>

                <div className="md:col-span-1 space-y-6">
                    {/* Settings */}
                    <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
                        <h3 className="font-bold mb-4 flex items-center gap-2"><Save size={18} /> 설정</h3>
                        <label className="text-xs uppercase tracking-wider text-slate-400 mb-2 block">품질: {Math.round(quality * 100)}%</label>
                        <input type="range" min="0.1" max="1" step="0.05" value={quality} onChange={e => setQuality(parseFloat(e.target.value))} className="w-full accent-primary h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer" />

                        <div className="mt-8 space-y-3">
                            <button onClick={downloadAll} disabled={images.length === 0} className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold text-sm disabled:opacity-50 hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                                <Download size={16} /> ZIP 다운로드
                            </button>
                            <button onClick={() => setImages([])} disabled={images.length === 0} className="w-full py-3 bg-slate-800 text-slate-300 rounded-xl font-bold text-sm disabled:opacity-50 hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                                <Eraser size={16} /> 모두 지우기
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {images.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {images.map(img => (
                        <div key={img.id} className="bg-white border p-3 rounded-2xl flex items-center gap-3 relative overflow-hidden group">
                            <div className="w-16 h-16 bg-slate-100 rounded-xl flex-shrink-0 overflow-hidden">
                                {img.webpUrl && <img src={img.webpUrl} className="w-full h-full object-cover" />}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="font-bold text-sm truncate">{img.originalName}</p>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <span>{formatBytes(img.originalSize)}</span>
                                    <ArrowRight size={10} />
                                    <span className="text-emerald-600 font-bold">{formatBytes(img.webpSize)}</span>
                                </div>
                            </div>
                            {img.status === 'completed' && <CheckCircle2 size={16} className="text-emerald-500 mr-2" />}
                            {img.status === 'processing' && <Loader2 size={16} className="animate-spin text-primary mr-2" />}
                        </div>
                    ))}
                </div>
            )}

            {images.some(i => i.status === 'completed') && (
                <div className="flex justify-center pt-8">
                    <button
                        onClick={onComplete}
                        className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/30 flex items-center gap-2 transition-all active:scale-95 text-lg"
                    >
                        업로드로 이동 <ArrowRight size={20} />
                    </button>
                </div>
            )}
        </div>
    );
}
