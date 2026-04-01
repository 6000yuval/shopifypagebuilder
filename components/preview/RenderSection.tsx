import React from 'react';
import { SectionData, SectionType, PageConfig } from '../../types';
import { 
  ShoppingBag, Star, Menu, ArrowRight, Check, ShieldCheck, 
  Truck, Clock, CreditCard, Plus, Minus, ChevronDown, CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';

// --- HELPER COMPONENTS ---

const StarRating: React.FC<{ rating: number; count?: number; size?: number; color?: string }> = ({ rating, count, size = 4, color = "#fbbf24" }) => (
  <div className="flex items-center gap-1">
    <div className="flex">
      {[...Array(5)].map((_, i) => (
        <Star 
          key={i} 
          className={`fill-current ${i < Math.floor(rating) ? '' : 'opacity-30'}`} 
          style={{ width: `${size * 4}px`, height: `${size * 4}px`, color }}
          strokeWidth={0}
        />
      ))}
    </div>
    {count !== undefined && <span className="text-sm opacity-60 ml-1">({count} reviews)</span>}
  </div>
);

// Helper to get image from global pool or content, or fallback
// UPDATED PRIORITY: globalImages > contentUrl > placeholder
const getProductImage = (contentUrl: string | undefined, globalImages: string[] | undefined, index: number = 0) => {
    // 1. Global Images from pool (Highest Priority)
    // This ensures that if we successfully scraped real images, we USE them everywhere.
    if (globalImages && globalImages.length > 0) {
        return globalImages[index % globalImages.length];
    }
    
    // 2. Content URL if it's a real HTTP link (and no global images exist)
    if (contentUrl && contentUrl.startsWith('http')) return contentUrl;

    // 3. Fallback to placeholder
    return `https://picsum.photos/seed/${index}/800/800`;
};

// --- SECTIONS ---

const AnnouncementBar: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
  <div className="py-2.5 px-4 text-center text-xs font-bold tracking-wider uppercase" style={{ backgroundColor: theme.primaryColor, color: '#ffffff' }}>
    {content.text || "Limited Time Offer: Free Shipping on All Orders"}
  </div>
);

const Header: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
  <header className="sticky top-0 z-50 w-full py-4 px-6 md:px-12 flex justify-between items-center bg-white/95 backdrop-blur-sm border-b border-gray-100">
    <div className="flex items-center gap-4">
        <button className="md:hidden">
            <Menu className="w-6 h-6" style={{ color: theme.textColor }} />
        </button>
        <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: theme.textColor }}>
            {content.logoText || "BrandName"}
        </h1>
    </div>
    <nav className="hidden md:flex gap-8">
      {content.navLinks?.map((link: string, i: number) => (
        <a key={i} href="#" className="text-sm font-medium hover:opacity-70 transition-opacity" style={{ color: theme.textColor }}>{link}</a>
      ))}
    </nav>
    <div className="flex items-center gap-4">
        <div className="relative cursor-pointer hover:opacity-75 transition-opacity">
            <ShoppingBag className="w-6 h-6" style={{ color: theme.textColor }} />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">1</span>
        </div>
    </div>
  </header>
);

const HeroProduct: React.FC<{ content: any; theme: any; globalImages?: string[] }> = ({ content, theme, globalImages }) => {
  const isRounded = theme.borderRadius !== 'none';
  const mainImgUrl = getProductImage(content.imageUrl, globalImages, 0);

  return (
    <section className="py-12 md:py-24 px-6 md:px-12 max-w-7xl mx-auto" style={{ backgroundColor: theme.backgroundColor }}>
      <div className="flex flex-col md:flex-row gap-12 md:gap-20 items-start">
        {/* Product Image Gallery */}
        <div className="flex-1 w-full sticky top-24">
            <div className={`overflow-hidden relative bg-gray-50 aspect-[4/5] md:aspect-square shadow-sm ${isRounded ? 'rounded-3xl' : ''} group`}>
                <img 
                    src={mainImgUrl} 
                    alt={content.productName} 
                    className="object-cover w-full h-full" 
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${encodeURIComponent(content.productName || 'product')}/800/800`;
                    }}
                />
                {content.compareAtPrice && (
                    <div className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-md">
                        Save 50%
                    </div>
                )}
                {(!globalImages || globalImages.length === 0) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold pointer-events-none">
                        Use "Manage Images" to add photos
                    </div>
                )}
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4">
                 {[1,2,3,4].map(i => {
                     const thumbUrl = getProductImage(undefined, globalImages, i);
                     return (
                         <div key={i} className={`aspect-square bg-gray-50 cursor-pointer border-2 border-transparent hover:border-black/10 transition-all ${isRounded ? 'rounded-xl' : ''} overflow-hidden`}>
                            <img 
                              src={thumbUrl} 
                              className="w-full h-full object-cover opacity-90 hover:opacity-100" 
                              onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${encodeURIComponent(content.productName || 'product')}${i}/800/800`;
                              }}
                            />
                         </div>
                     );
                 })}
            </div>
        </div>

        {/* Product Details */}
        <div className="flex-1 flex flex-col justify-start pt-2">
            <div className="mb-6">
                 <div className="flex items-center gap-2 mb-4">
                    <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2 py-1 rounded">Best Seller</span>
                    <span className="text-green-600 text-xs font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> In Stock</span>
                 </div>
                 <h2 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4 text-gray-900 tracking-tight">
                    {content.productName || "Product Name"}
                 </h2>
                 <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
                    <StarRating rating={content.rating || 4.8} count={content.reviewCount || 450} />
                 </div>
            </div>

            <div className="mb-8">
                 <h3 className="text-xl font-bold mb-3">{content.headline || "Why you need this"}</h3>
                 <p className="text-lg leading-relaxed text-gray-600">
                    {content.subheadline || "This premium product solves your problems instantly. Built with high-grade materials and designed for efficiency."}
                 </p>
            </div>

            <div className="my-2 flex items-baseline gap-3 mb-8">
                <span className="text-4xl font-bold tracking-tight text-gray-900">{content.price || "$49.99"}</span>
                {content.compareAtPrice && (
                    <span className="text-xl text-gray-400 line-through font-medium">{content.compareAtPrice}</span>
                )}
            </div>
            
            {/* Variants */}
            {content.variants && content.variants.length > 0 && (
                <div className="mb-8 space-y-5">
                    {content.variants.map((variant: any, idx: number) => (
                        <div key={idx}>
                            <p className="text-sm font-bold mb-3 text-gray-900 uppercase tracking-wide text-[10px]">{variant.name}</p>
                            <div className="flex flex-wrap gap-3">
                                {variant.options.map((opt: string, i: number) => (
                                    <button 
                                        key={i} 
                                        className={`px-5 py-2.5 text-sm rounded-lg transition-all font-medium ${
                                            i === 0 
                                            ? `ring-2 ring-${theme.primaryColor} ring-offset-1 bg-gray-50 text-black` 
                                            : 'border border-gray-200 text-gray-600 hover:border-gray-400'
                                        }`}
                                        style={i === 0 ? { borderColor: theme.primaryColor } : {}}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-4 mb-8">
                <button 
                  className={`w-full py-4 text-lg font-bold text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-3 ${isRounded ? 'rounded-xl' : ''}`}
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  {content.buttonText || 'Add to Cart'} <ArrowRight className="w-5 h-5" />
                </button>
                <p className="text-center text-xs text-gray-500 mt-2">Free 2-day shipping on orders over $50</p>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
                {content.benefits?.map((benefit: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <span className="font-medium">{benefit}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </section>
  );
};

const FeatureGrid: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
  <section className="py-24 px-6 md:px-12 bg-gray-50">
    <div className="text-center mb-16 max-w-3xl mx-auto">
      <h2 className="text-sm font-bold tracking-widest text-blue-600 uppercase mb-3">Features</h2>
      <h3 className="text-3xl md:text-4xl font-extrabold mb-6 text-gray-900">{content.title || "Built for Performance"}</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
      {content.features?.map((f: any, i: number) => (
        <div key={i} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col items-start h-full">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
             <Star className="w-6 h-6" />
          </div>
          <h4 className="text-xl font-bold mb-3 text-gray-900">{f.title}</h4>
          <p className="text-gray-600 leading-relaxed">{f.description}</p>
        </div>
      ))}
    </div>
  </section>
);

const ImageWithText: React.FC<{ content: any; theme: any; globalImages?: string[]; id: string }> = ({ content, theme, globalImages, id }) => {
    const isRight = content.imagePosition === 'right';
    // Deterministic pseudo-random index based on ID string length
    const idx = id.length % 5;
    const imgUrl = getProductImage(content.imageUrl, globalImages, idx + 1); // +1 to avoid using hero image again

    return (
        <section className="py-24 px-6 md:px-12 overflow-hidden bg-white">
            <div className={`max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16 ${isRight ? '' : 'md:flex-row-reverse'}`}>
                <div className="flex-1 space-y-6">
                    <h3 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">{content.heading || "Deep Dive Title"}</h3>
                    <p className="text-lg text-gray-600 leading-relaxed">{content.text || "Detailed explanation of how this feature works and why it benefits the user."}</p>
                    
                    {content.bulletPoints && (
                        <ul className="space-y-3 mt-6">
                            {content.bulletPoints.map((point: string, i: number) => (
                                <li key={i} className="flex items-center gap-3 text-gray-700 font-medium">
                                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                                        <Check className="w-3.5 h-3.5" />
                                    </div>
                                    {point}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <div className="flex-1 w-full">
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-gray-100">
                        <img 
                            src={imgUrl} 
                            alt={content.heading} 
                            className="w-full h-full object-cover" 
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${encodeURIComponent(content.heading || 'feature')}${idx}/800/800`;
                            }}
                        />
                        <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-3xl"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

const SpecificationsTable: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
    <section className="py-20 px-6 md:px-12 bg-gray-50 border-y border-gray-200">
        <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold mb-8 text-center text-gray-900">{content.title || "Technical Specifications"}</h3>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {content.specs?.map((spec: any, i: number) => (
                    <div key={i} className={`flex flex-col sm:flex-row sm:items-center p-4 ${i !== content.specs.length - 1 ? 'border-b border-gray-100' : ''}`}>
                        <span className="w-full sm:w-1/3 font-semibold text-gray-500 text-sm uppercase tracking-wide mb-1 sm:mb-0">{spec.label}</span>
                        <span className="w-full sm:w-2/3 text-gray-900 font-medium">{spec.value}</span>
                    </div>
                ))}
                {!content.specs?.length && (
                    <div className="p-8 text-center text-gray-400 italic">No specifications available.</div>
                )}
            </div>
        </div>
    </section>
);

const Testimonials: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
  <section className="py-24 px-6 md:px-12 bg-white">
     <div className="text-center mb-16">
        <h3 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">{content.title || 'CUSTOMER REVIEWS'}</h3>
        <div className="flex items-center justify-center gap-2 text-yellow-500">
            <StarRating rating={4.9} size={5} /> 
            <span className="text-gray-900 font-bold ml-2">4.9/5 based on 1,200+ reviews</span>
        </div>
     </div>
     
     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto">
       {content.items?.map((t: any, i: number) => (
         <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between mb-6">
                <StarRating rating={t.rating || 5} size={4} />
                <span className="text-xs text-gray-400">{new Date().toLocaleDateString()}</span>
            </div>
            <p className="mb-8 text-gray-800 leading-relaxed font-medium">"{t.text}"</p>
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-gray-600 font-bold text-xs">
                    {t.author.charAt(0)}
                </div>
                <div>
                    <p className="font-bold text-sm text-gray-900 flex items-center gap-1">
                        {t.author} {t.verified && <CheckCircle2 className="w-3 h-3 text-blue-500" />}
                    </p>
                    <p className="text-xs text-gray-500">Verified Purchase</p>
                </div>
            </div>
         </div>
       ))}
     </div>
  </section>
);

const FAQ: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
    <section className="py-20 px-6 md:px-12 bg-white max-w-3xl mx-auto">
        <h3 className="text-3xl font-bold mb-10 text-center text-gray-900">{content.title || "FAQ"}</h3>
        <div className="space-y-4">
            {content.items?.map((item: any, i: number) => (
                <details key={i} className="group border border-gray-200 rounded-xl bg-gray-50/50 open:bg-white open:shadow-sm open:border-gray-300 transition-all duration-300">
                    <summary className="flex justify-between items-center font-bold text-lg p-6 cursor-pointer list-none text-gray-900">
                        {item.question}
                        <ChevronDown className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" />
                    </summary>
                    <div className="px-6 pb-6 text-gray-600 leading-relaxed animate-slide-up">
                        {item.answer}
                    </div>
                </details>
            ))}
        </div>
    </section>
);

const CallToAction: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
  <section className="py-32 px-6 md:px-12 text-center relative overflow-hidden" style={{ backgroundColor: theme.primaryColor }}>
    <div className="relative z-10 max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-6xl font-extrabold mb-8 text-white tracking-tight">{content.title}</h2>
        <p className="text-white/80 text-xl mb-12 max-w-2xl mx-auto">{content.subtitle}</p>
        <button className="bg-white text-black px-12 py-5 rounded-full font-bold shadow-2xl hover:bg-gray-100 hover:scale-105 transition-all text-lg">
        {content.buttonText || 'Shop Now'}
        </button>
    </div>
  </section>
);

const TrustBadges: React.FC<{ content: any; theme: any }> = ({ content, theme }) => (
    <section className="py-10 border-y border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center md:justify-between gap-8 text-center">
            {content.badges?.map((badge: any, i: number) => (
                <div key={i} className="flex items-center gap-3 opacity-80">
                    <div className="text-gray-900">
                        {i % 4 === 0 ? <Truck className="w-6 h-6" /> : 
                         i % 4 === 1 ? <ShieldCheck className="w-6 h-6" /> : 
                         i % 4 === 2 ? <Clock className="w-6 h-6" /> : <CreditCard className="w-6 h-6" />}
                    </div>
                    <span className="text-sm font-bold text-gray-900 uppercase tracking-wide">{badge.text}</span>
                </div>
            ))}
        </div>
    </section>
);

export interface RenderSectionProps {
  section: SectionData;
  theme: PageConfig['theme'];
  globalImages?: string[]; // New: Pass global images to sections
}

export const RenderSection: React.FC<RenderSectionProps> = ({ section, theme, globalImages }) => {
  switch (section.type) {
    case SectionType.ANNOUNCEMENT_BAR:
        return <AnnouncementBar content={section.content} theme={theme} />;
    case SectionType.HEADER:
      return <Header content={section.content} theme={theme} />;
    case SectionType.HERO_PRODUCT:
      return <HeroProduct content={section.content} theme={theme} globalImages={globalImages} />;
    case SectionType.TRUST_BADGES:
      return <TrustBadges content={section.content} theme={theme} />;
    case SectionType.FEATURE_GRID:
      return <FeatureGrid content={section.content} theme={theme} />;
    case SectionType.IMAGE_WITH_TEXT:
      return <ImageWithText content={section.content} theme={theme} globalImages={globalImages} id={section.id} />;
    case SectionType.SPECIFICATIONS:
        return <SpecificationsTable content={section.content} theme={theme} />;
    case SectionType.TESTIMONIALS:
      return <Testimonials content={section.content} theme={theme} />;
    case SectionType.FAQ:
      return <FAQ content={section.content} theme={theme} />;
    case SectionType.CALL_TO_ACTION:
      return <CallToAction content={section.content} theme={theme} />;
    default:
      return null;
  }
};