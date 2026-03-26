import React, { useState, useEffect } from 'react';
import { AppState, PosterConcept } from './types';
import * as GeminiService from './services/geminiService';
import Button from './components/Button';
import ConceptCard from './components/ConceptCard';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [concept, setConcept] = useState<PosterConcept | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  
  // PWA & Notification State
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  // Initialize PWA and Notifications
  useEffect(() => {
    // 1. Listen for install prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
      setShowInstallBtn(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 2. Request Notification Permission silently on load
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        setShowInstallBtn(false);
      }
      setInstallPrompt(null);
    });
  };

  const sendNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: 'https://cdn-icons-png.flaticon.com/512/2534/2534204.png'
        });
      } catch (e) {
        console.log('Notification error', e);
      }
    }
  };

  const handleGenerateConcept = async () => {
    // Request permission explicitly if not granted yet
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }

    setAppState(AppState.GENERATING_CONCEPT);
    setErrorMsg(null);
    setConcept(null);
    setImageUrl(null);
    
    try {
      const result = await GeminiService.generatePosterConcept();
      setConcept(result);
      setAppState(AppState.REVIEW_CONCEPT);
    } catch (err: any) {
      console.error(err);
      // Display the actual error message
      setErrorMsg(err.message || "Failed to generate concept. Please check your internet connection.");
      setAppState(AppState.ERROR);
    }
  };

  const handleGenerateImage = async () => {
    if (!concept) return;
    
    setAppState(AppState.GENERATING_IMAGE);
    setErrorMsg(null);

    try {
      // Pass the entire concept object so text can be rendered
      const base64Image = await GeminiService.generatePosterImage(concept);
      setImageUrl(base64Image);
      
      // --- SAVE TO LOCALSTORAGE HISTORY ---
      try {
        const historyKey = 'gemgen_history'; // Updated Key
        const rawHistory = localStorage.getItem(historyKey);
        const history = rawHistory ? JSON.parse(rawHistory) : [];
        
        // Save minimal metadata to avoid quota limits (Title & Theme)
        const newEntry = {
          title: concept.title,
          tagline: concept.tagline,
          theme: concept.theme,
          layout: concept.layout,
          timestamp: Date.now()
        };
        
        // Keep only last 20 items to be safe
        const updatedHistory = [newEntry, ...history].slice(0, 20);
        localStorage.setItem(historyKey, JSON.stringify(updatedHistory));
      } catch (e) {
        console.warn("Failed to save history to localStorage", e);
      }
      // ------------------------------------

      setAppState(AppState.FINISHED);
      
      // Trigger Notification
      sendNotification("GemGen Poster Ready!", "Your precious stone infographic has been successfully generated.");
      
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate image. Please try again.");
      setAppState(AppState.REVIEW_CONCEPT); 
    }
  };

  const handleShare = async () => {
    if (!imageUrl || !concept) return;
    
    setIsSharing(true);
    try {
      // Convert base64 to Blob
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      // Create File object
      const file = new File([blob], `gemgen-${Date.now()}.png`, { type: 'image/png' });

      // Check if Web Share API is supported with files
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'GemGen Poster',
          text: concept.socialCaption,
        });
      } else {
        // Fallback: Copy caption and alert user
        navigator.clipboard.writeText(concept.socialCaption);
        alert('Fitur share langsung tidak didukung di browser ini. Caption telah disalin, silakan download gambar manual.');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback on error
      navigator.clipboard.writeText(concept.socialCaption);
      alert('Gagal membagikan gambar. Caption telah disalin.');
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyCaption = () => {
    if (concept?.socialCaption) {
      navigator.clipboard.writeText(concept.socialCaption);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const reset = () => {
    setAppState(AppState.IDLE);
    setConcept(null);
    setImageUrl(null);
    setErrorMsg(null);
  };

  return (
    <div className="flex flex-col items-center py-6 md:py-12 px-4 sm:px-6 lg:px-8 relative min-h-screen">
      
      {/* PWA Install Button (Floating Top Right) */}
      {showInstallBtn && (
        <button
          onClick={handleInstallClick}
          className="fixed top-4 right-4 z-50 bg-gold-600 text-onyx-900 text-xs font-bold px-4 py-2 border border-gold-400 uppercase tracking-widest shadow-lg animate-pulse hover:animate-none"
        >
          Install App
        </button>
      )}

      {/* Header - Classic Style */}
      <div className="text-center max-w-2xl mx-auto mb-8 md:mb-12 relative">
        <div className="w-16 md:w-24 h-1 bg-gold-600 mx-auto mb-4 md:mb-6"></div>
        <h1 className="text-3xl sm:text-4xl md:text-7xl font-serif font-normal text-gold-100 mb-4 tracking-tight drop-shadow-lg">
          Gem<span className="text-gold-500 italic">Gen</span>
        </h1>
        <p className="text-gold-400/80 font-serif text-xs sm:text-sm md:text-lg tracking-widest uppercase border-y border-gold-900 py-2 inline-block px-4 md:px-8">
          The Premier Gemological Artificer
        </p>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-4xl z-10">
        
        {/* Error Message */}
        {errorMsg && (
          <div className="mb-6 p-6 bg-red-950/40 border border-red-900 text-red-200 text-center font-serif">
            <div className="font-bold mb-2 uppercase tracking-widest text-red-500">System Error</div>
            {errorMsg}
            <button 
              onClick={() => setAppState(AppState.IDLE)} 
              className="block mx-auto mt-4 text-xs uppercase tracking-widest text-gold-500 hover:text-white border-b border-gold-500 pb-1"
            >
              Return Home
            </button>
          </div>
        )}

        {/* State: Idle */}
        {appState === AppState.IDLE && (
          <div className="border border-gold-900 bg-onyx-800/50 p-1">
             <div className="border border-gold-800/30 p-8 md:p-12 text-center backdrop-blur-sm">
                <div className="w-20 h-20 md:w-24 md:h-24 mx-auto mb-6 md:mb-8 border-2 border-double border-gold-700 rounded-full flex items-center justify-center bg-gold-900/20">
                  <svg className="w-8 h-8 md:w-10 md:h-10 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <h2 className="text-2xl md:text-3xl font-serif text-gold-100 mb-4">Commission a Gemstone Analysis</h2>
                <p className="text-slate-400 font-serif italic mb-8 md:mb-10 max-w-lg mx-auto leading-relaxed text-sm md:text-base">
                  "Allow our Artificial Intelligence to craft a bespoke, high-value visual analysis of precious stones for your discerning audience."
                </p>
                <Button onClick={handleGenerateConcept} className="mx-auto w-full sm:w-auto">
                  Identify Specimen
                </Button>
             </div>
          </div>
        )}

        {/* State: Loading Concept */}
        {appState === AppState.GENERATING_CONCEPT && (
          <div className="text-center py-16 md:py-24">
            <div className="w-16 h-16 border-4 border-gold-900 border-t-gold-500 rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-gold-300 font-serif italic text-lg animate-pulse">Polishing facets...</p>
          </div>
        )}

        {/* State: Review Concept */}
        {(appState === AppState.REVIEW_CONCEPT || appState === AppState.GENERATING_IMAGE) && concept && (
          <div className="space-y-8 md:space-y-12 animate-fade-in-up">
            <ConceptCard concept={concept} />
            
            <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center items-center">
              <Button 
                variant="secondary" 
                onClick={handleGenerateConcept}
                disabled={appState === AppState.GENERATING_IMAGE}
                className="w-full sm:w-auto"
              >
                Refine Cut
              </Button>
              <div className="w-px h-8 bg-gold-900 hidden sm:block"></div>
              <Button 
                onClick={handleGenerateImage}
                isLoading={appState === AppState.GENERATING_IMAGE}
                className="min-w-[240px] w-full sm:w-auto"
              >
                Render Final Crystal
              </Button>
            </div>
          </div>
        )}

        {/* State: Finished (Digital Poster Result) */}
        {appState === AppState.FINISHED && imageUrl && concept && (
          <div className="flex flex-col items-center space-y-10 animate-fade-in-up">
            
            {/* THE POSTER CONTAINER - Framed */}
            <div className="relative p-2 bg-gradient-to-br from-gold-600 via-gold-400 to-gold-700 shadow-2xl">
              <div className="bg-black p-1">
                 <img 
                  src={imageUrl} 
                  alt="Generated Professional Infographic" 
                  className="w-full h-auto max-w-md object-cover block"
                />
              </div>
            </div>

            {/* Final Action Card */}
            <div className="bg-onyx-800 border border-gold-900 p-6 md:p-8 w-full max-w-2xl text-center">
              <h3 className="text-xl md:text-2xl font-serif text-gold-100 mb-2">Acquisition Complete</h3>
              <p className="text-slate-500 font-serif italic text-sm mb-6 md:mb-8">
                 Your visual asset has been successfully rendered.
              </p>

               {/* Caption Box */}
              <div className="bg-[#050505] border border-gold-900 p-4 md:p-6 mb-6 md:mb-8 relative text-left">
                  <div className="flex justify-between items-center mb-4 border-b border-gold-900/50 pb-2">
                      <span className="text-[10px] font-bold text-gold-600 uppercase tracking-widest">Manifesto / Caption</span>
                      <button 
                        onClick={handleCopyCaption}
                        className="text-[10px] uppercase tracking-widest text-gold-400 hover:text-white transition-colors"
                      >
                         {isCopied ? "COPIED" : "COPY"}
                      </button>
                  </div>
                  <div className="max-h-48 md:max-h-none overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gold-900 scrollbar-track-transparent">
                    <p className="text-slate-300 text-xs md:text-sm font-mono whitespace-pre-wrap leading-relaxed select-all opacity-80">
                        {concept.socialCaption}
                    </p>
                  </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
                 <Button 
                  onClick={handleShare}
                  isLoading={isSharing}
                  className="!bg-[#1877F2] !border-[#1877F2] !text-white hover:!bg-[#166fe5] w-full sm:w-auto"
                >
                  Share to Facebook
                </Button>
                 <Button 
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = imageUrl;
                    link.download = `gemgen-classic-${Date.now()}.png`;
                    link.click();
                  }}
                  variant="primary"
                  className="w-full sm:w-auto"
                >
                  Download Asset
                </Button>
                <Button variant="secondary" onClick={reset} className="w-full sm:w-auto">
                  Start New
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;