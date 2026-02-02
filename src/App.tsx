
import { useState } from 'react';
import { useMultiAI } from './hooks/useMultiAI';
import { Settings, PenTool, Image as ImageIcon, UploadCloud, FileText, CheckCircle2 } from 'lucide-react';
import ApiKeyModal from './components/Shared/ApiKeyModal';
import ThumbnailMaker from './components/ThumbnailMaker/ThumbnailMaker';
import WebPConverter from './components/WebPConverter/WebPConverter';
import DriveUpload from './components/DriveUpload/DriveUpload';
import MarkdownGenerator from './components/MarkdownGenerator/MarkdownGenerator';
import { cn } from './utils/cn';

function App() {
  const { client, keys, updateKey, validateKey, validation } = useMultiAI();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  // Shared State across steps
  const [generatedThumbnail, setGeneratedThumbnail] = useState<string | null>(null); // Base64 or Blob URL
  const [generatedDescription, setGeneratedDescription] = useState<string>('');
  const [driveLink, setDriveLink] = useState<string>('');

  const steps = [
    { id: 1, name: '콘텐츠 생성', icon: PenTool },
    { id: 2, name: 'WebP 변환', icon: ImageIcon },
    { id: 3, name: '드라이브 업로드', icon: UploadCloud },
    { id: 4, name: '마크다운 생성', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col font-sans text-slate-900">

      {/* Header */}
      <header className="px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-bold text-xl">CS</span>
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
            콘텐츠 스튜디오
          </h1>
        </div>

        <button
          onClick={() => setIsSettingsOpen(true)}
          className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-all active:scale-95"
          title="AI 설정"
        >
          <Settings size={20} />
        </button>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl flex flex-col gap-8">

        {/* Progress Stepper */}
        <div className="bg-white rounded-3xl p-4 shadow-xl shadow-slate-200/50 border border-slate-100 mx-auto max-w-4xl w-full">
          <div className="flex justify-between items-center relative">
            {/* Connecting Line */}
            <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-slate-100 -z-0 rounded-full mx-10" />

            {steps.map((step) => {
              const isActive = activeStep === step.id;
              const isCompleted = activeStep > step.id;

              return (
                <button
                  key={step.id}
                  onClick={() => setActiveStep(step.id)}
                  className="relative z-10 flex flex-col items-center gap-3 group"
                >
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm border-2",
                    isActive
                      ? "bg-primary border-primary text-white scale-110 shadow-blue-500/30"
                      : isCompleted
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "bg-white border-slate-200 text-slate-400 group-hover:border-slate-300"
                  )}>
                    {isCompleted ? <CheckCircle2 size={24} /> : <step.icon size={22} />}
                  </div>
                  <span className={cn(
                    "text-xs font-bold tracking-wide transition-colors duration-300 uppercase",
                    isActive ? "text-primary" : isCompleted ? "text-emerald-500" : "text-slate-400"
                  )}>
                    {step.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Content Area */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-white min-h-[600px] overflow-hidden relative">

          <div className={cn("transition-opacity duration-300 p-8 md:p-12", activeStep === 1 ? "block" : "hidden")}>
            <ThumbnailMaker
              client={client}
              onComplete={(desc, thumb) => {
                setGeneratedDescription(desc);
                setGeneratedThumbnail(thumb);
                setActiveStep(2);
              }}
            />
          </div>

          <div className={cn("transition-opacity duration-300 p-8 md:p-12", activeStep === 2 ? "block" : "hidden")}>
            <WebPConverter
              thumbnailUrl={generatedThumbnail}
              onComplete={() => setActiveStep(3)}
            />
          </div>

          <div className={cn("transition-opacity duration-300 p-8 md:p-12", activeStep === 3 ? "block" : "hidden")}>
            <DriveUpload
              onComplete={(link) => {
                setDriveLink(link);
                setActiveStep(4);
              }}
            />
          </div>

          <div className={cn("transition-opacity duration-300 p-8 md:p-12", activeStep === 4 ? "block" : "hidden")}>
            <MarkdownGenerator
              description={generatedDescription}
              initialDriveLink={driveLink}
            />
          </div>

        </div>

      </main>

      <ApiKeyModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        keys={keys}
        updateKey={updateKey}
        validateKey={validateKey}
        validation={validation}
      />

    </div>
  );
}

export default App;
