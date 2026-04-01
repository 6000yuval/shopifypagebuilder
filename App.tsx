import React, { useState, useRef } from 'react';
import { generatePageConfig } from './services/geminiService';
import { PageConfig, SectionType } from './types';
import { RenderSection } from './components/preview/RenderSection';
import { ShopifyConnectModal } from './components/ShopifyConnectModal';
import { ShopifyProduct } from './services/shopifyService';
import { 
  Sparkles, 
  Monitor, 
  Smartphone, 
  Loader2, 
  ArrowUp,
  History,
  Download,
  Link as LinkIcon,
  Image as ImageIcon,
  X,
  Plus,
  ShoppingBag
} from 'lucide-react';

const INITIAL_CONFIG: PageConfig = {
  theme: {
    primaryColor: '#000000',
    accentColor: '#3b82f6',
    backgroundColor: '#FFFFFF',
    textColor: '#1f2937',
    fontStyle: 'modern',
    borderRadius: 'small'
  },
  globalImages: [],
  sections: [
    {
      id: 'hero-default',
      type: SectionType.HERO_PRODUCT,
      content: { 
        headline: 'עצב את החנות שלך בשניות',
        subheadline: 'הדבק קישור מאליאקספרס, תאר את המוצר שלך, או חבר את חנות השופיפיי שלך כדי לייצר דף מוצר ממיר ומקצועי באופן מיידי.',
        productName: 'בונה דפים AI',
        price: '₪0.00',
        buttonText: 'התחל לבנות',
        imageKeyword: 'futuristic workspace',
        benefits: ['ללא צורך בקידוד', 'תצוגה מקדימה בזמן אמת', 'קופירייטינג מיידי']
      }
    }
  ]
};

const App: React.FC = () => {
  const [config, setConfig] = useState<PageConfig>(INITIAL_CONFIG);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [showImageManager, setShowImageManager] = useState(false);
  const [showShopifyModal, setShowShopifyModal] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (overridePrompt?: string, additionalImages?: string[]) => {
    const finalPrompt = overridePrompt || prompt;
    if (!finalPrompt.trim()) return;
    setIsGenerating(true);
    
    if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }

    try {
      const newConfig = await generatePageConfig(finalPrompt);
      
      // If we passed additional images (e.g. from Shopify), strictly use them to avoid AI hallucinations
      if (additionalImages && additionalImages.length > 0) {
          newConfig.globalImages = additionalImages.filter(url => url && url.startsWith('http'));
      } else {
          // Filter out any invalid URLs returned by AI
          newConfig.globalImages = (newConfig.globalImages || []).filter(url => url && url.startsWith('http'));
      }

      setConfig(newConfig);
      setPrompt('');
      
      // If no images found, prompt user to add them
      if (!newConfig.globalImages || newConfig.globalImages.length === 0) {
          setShowImageManager(true);
      }
    } catch (error) {
      alert("משהו השתבש. אנא בדוק את הקישור ונסה שוב.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShopifyProductSelect = (product: ShopifyProduct) => {
      setShowShopifyModal(false);
      const productPrompt = `Build a high-converting product page for this Shopify product:
Title: ${product.title}
Price: ${product.price}
Description: ${product.description}`;
      
      handleGenerate(productPrompt, product.images);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const handleAddImage = () => {
      if (newImageUrl.trim()) {
          setConfig(prev => ({
              ...prev,
              globalImages: [...(prev.globalImages || []), newImageUrl.trim()]
          }));
          setNewImageUrl('');
      }
  };

  const handleRemoveImage = (index: number) => {
      setConfig(prev => ({
          ...prev,
          globalImages: (prev.globalImages || []).filter((_, i) => i !== index)
      }));
  };

  const isLink = prompt.includes('http') || prompt.includes('www');

  return (
    <div className="relative h-screen w-full bg-white overflow-hidden flex flex-col">
      
      {/* Top Controls (Floating) */}
      <div className="absolute top-6 right-6 z-50 flex items-center gap-2">
        <button 
            onClick={() => setShowShopifyModal(true)}
            className="bg-white/80 backdrop-blur-md shadow-lg border border-gray-200 rounded-full px-4 py-2 text-sm font-bold flex items-center gap-2 hover:bg-black hover:text-white transition-all"
        >
            <ShoppingBag className="w-4 h-4" /> 
            Connect Shopify
        </button>

        <button 
            onClick={() => setShowImageManager(true)}
            className="bg-white/80 backdrop-blur-md shadow-lg border border-gray-200 rounded-full px-4 py-2 text-sm font-bold flex items-center gap-2 hover:bg-black hover:text-white transition-all"
        >
            <ImageIcon className="w-4 h-4" /> 
            Manage Images
            {config.globalImages?.length > 0 && (
                <span className="bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{config.globalImages.length}</span>
            )}
        </button>

        <div className="bg-white/80 backdrop-blur-md shadow-lg border border-gray-200 rounded-full p-1 flex items-center">
            <button 
                onClick={() => setViewMode('desktop')}
                className={`p-2 rounded-full transition-all ${viewMode === 'desktop' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:text-black'}`}
            >
                <Monitor className="w-4 h-4" />
            </button>
            <button 
                onClick={() => setViewMode('mobile')}
                className={`p-2 rounded-full transition-all ${viewMode === 'mobile' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:text-black'}`}
            >
                <Smartphone className="w-4 h-4" />
            </button>
        </div>
        
        <button className="bg-white/80 backdrop-blur-md shadow-lg border border-gray-200 rounded-full p-3 text-gray-700 hover:bg-black hover:text-white transition-colors">
            <Download className="w-4 h-4" />
        </button>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 w-full h-full relative bg-gray-50/50 flex justify-center">
        <div 
            ref={scrollContainerRef}
            className={`
                h-full w-full overflow-y-auto no-scrollbar transition-all duration-500 ease-in-out
                ${viewMode === 'mobile' ? 'max-w-[400px] my-4 rounded-[3rem] border-[8px] border-gray-900 shadow-2xl bg-white overflow-hidden ring-4 ring-gray-200' : 'max-w-full bg-white'}
            `}
        >
            {/* Mobile Notch/Status Bar Simulation */}
            {viewMode === 'mobile' && (
                <div className="h-7 w-full bg-gray-900 flex justify-center items-center sticky top-0 z-[60]">
                    <div className="w-20 h-4 bg-black rounded-b-xl"></div>
                </div>
            )}

            {/* Render Actual Page Content */}
            <div className={`min-h-full ${isGenerating ? 'opacity-50 blur-sm scale-[0.99] transition-all' : 'opacity-100 scale-100 transition-all'}`} dir="rtl">
                {config.sections.map((section) => (
                    <RenderSection 
                        key={section.id} 
                        section={section} 
                        theme={config.theme} 
                        globalImages={config.globalImages} 
                    />
                ))}
                
                {/* Footer Spacer for Command Bar */}
                <div className="h-32 w-full"></div>
            </div>

            {/* Loading Overlay */}
            {isGenerating && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-50">
                    <div className="bg-white/90 backdrop-blur-xl px-8 py-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 animate-fade-in border border-gray-100">
                        <Loader2 className="w-8 h-8 animate-spin text-black" />
                        <div className="flex flex-col items-center">
                            <span className="font-bold text-lg">Building your store...</span>
                            <span className="text-sm text-gray-500">Analyzing product details & writing copy</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Shopify Connect Modal */}
      {showShopifyModal && (
          <ShopifyConnectModal 
              onClose={() => setShowShopifyModal(false)} 
              onSelectProduct={handleShopifyProductSelect} 
          />
      )}

      {/* Image Manager Modal */}
      {showImageManager && (
          <div className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-up">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-lg">Manage Product Images</h3>
                      <button onClick={() => setShowImageManager(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                          <X className="w-5 h-5 text-gray-500" />
                      </button>
                  </div>
                  <div className="p-6">
                      <p className="text-sm text-gray-500 mb-4">
                          These images will be used across your store (Hero, Gallery, Features). 
                          Add direct URLs to real product images for best results.
                      </p>
                      
                      <div className="flex gap-2 mb-6">
                          <input 
                            type="text" 
                            value={newImageUrl}
                            onChange={(e) => setNewImageUrl(e.target.value)}
                            placeholder="Paste image URL (e.g. https://...)" 
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            onKeyDown={(e) => e.key === 'Enter' && handleAddImage()}
                          />
                          <button 
                            onClick={handleAddImage}
                            className="bg-black text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-800 flex items-center gap-2"
                          >
                              <Plus className="w-4 h-4" /> Add
                          </button>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 max-h-[300px] overflow-y-auto">
                          {config.globalImages && config.globalImages.length > 0 ? (
                              config.globalImages.map((img, idx) => (
                                  <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200">
                                      <img src={img} alt={`Product ${idx}`} className="w-full h-full object-cover" />
                                      <button 
                                        onClick={() => handleRemoveImage(idx)}
                                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                                      >
                                          <X className="w-3 h-3" />
                                      </button>
                                  </div>
                              ))
                          ) : (
                              <div className="col-span-full py-8 text-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                                  No images yet. Add some above!
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Floating Command Bar */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-[100]">
        <div className="relative group">
            {/* Input Container */}
            <div className="bg-white/80 backdrop-blur-xl shadow-2xl border border-white/50 rounded-2xl p-2 flex flex-col gap-1 ring-1 ring-black/5 transition-shadow hover:shadow-black/10">
                
                {/* Status Indicator */}
                <div className="px-3 pt-1 flex items-center justify-between text-xs font-medium text-gray-400">
                    <div className="flex items-center gap-1.5">
                        {isLink ? (
                            <>
                                <LinkIcon className="w-3 h-3 text-blue-500" />
                                <span className="text-blue-600">Product Link Detected</span>
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-3 h-3" />
                                <span>AI Designer Ready</span>
                            </>
                        )}
                    </div>
                    {config.sections.length > 1 && <span>{config.sections.length} Sections</span>}
                </div>

                {/* Text Input Area */}
                <div className="flex items-end gap-2 p-1">
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Paste AliExpress/Product link or describe your store..."
                        className="w-full bg-transparent border-none text-base text-gray-900 placeholder:text-gray-400 focus:ring-0 py-2 resize-none max-h-32 leading-relaxed"
                        rows={1}
                        style={{ minHeight: '44px' }}
                    />
                    <button 
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isGenerating}
                        className={`mb-1 p-2.5 rounded-xl flex-shrink-0 transition-all duration-200 ${
                            prompt.trim() 
                                ? 'bg-black text-white hover:scale-105 active:scale-95 shadow-lg' 
                                : 'bg-gray-100 text-gray-300'
                        }`}
                    >
                        {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUp className="w-5 h-5" />}
                    </button>
                </div>
            </div>
        </div>
        <div className="text-center mt-3 text-[10px] text-gray-400 font-medium tracking-wide uppercase">
            Powered by Gemini • Extracts Real Data
        </div>
      </div>

    </div>
  );
};

export default App;