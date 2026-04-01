export enum SectionType {
  ANNOUNCEMENT_BAR = 'ANNOUNCEMENT_BAR',
  HEADER = 'HEADER',
  HERO_PRODUCT = 'HERO_PRODUCT',
  TRUST_BADGES = 'TRUST_BADGES',
  FEATURE_GRID = 'FEATURE_GRID',
  IMAGE_WITH_TEXT = 'IMAGE_WITH_TEXT',
  SPECIFICATIONS = 'SPECIFICATIONS',
  TESTIMONIALS = 'TESTIMONIALS',
  FAQ = 'FAQ',
  CALL_TO_ACTION = 'CALL_TO_ACTION',
  FOOTER = 'FOOTER',
}

export interface SectionData {
  id: string;
  type: SectionType;
  content: any;
}

export interface PageConfig {
  theme: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontStyle: 'modern' | 'classic' | 'playful';
    borderRadius: 'none' | 'small' | 'large';
  };
  globalImages: string[]; // New: Pool of real product images
  sections: SectionData[];
}

// Content Interfaces

export interface AnnouncementBarContent {
  text: string;
  backgroundColor?: string;
  textColor?: string;
}

export interface HeaderContent {
  logoText: string;
  navLinks: string[];
  showCart: boolean;
}

export interface HeroProductContent {
  headline: string;
  subheadline: string;
  productName: string;
  price: string;
  compareAtPrice?: string;
  rating: number;
  reviewCount: number;
  buttonText: string;
  imageKeyword: string;
  imageUrl?: string; 
  benefits: string[];
  variants?: {
    name: string; 
    options: string[]; 
  }[];
}

export interface TrustBadgeItem {
  text: string;
  icon: string; // lucide icon name
}

export interface TrustBadgesContent {
  badges: TrustBadgeItem[];
}

export interface FeatureItem {
  title: string;
  description: string;
  icon: string;
}

export interface FeatureGridContent {
  title: string;
  features: FeatureItem[];
}

export interface ImageWithTextContent {
  heading: string;
  text: string;
  imageKeyword: string;
  imageUrl?: string;
  imagePosition: 'left' | 'right';
  bulletPoints?: string[];
}

export interface SpecificationItem {
  label: string;
  value: string;
}

export interface SpecificationsContent {
  title: string;
  specs: SpecificationItem[];
}

export interface TestimonialItem {
  text: string;
  author: string;
  imageKeyword?: string;
  rating: number;
  verified: boolean;
}

export interface TestimonialsContent {
  title: string;
  items: TestimonialItem[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQContent {
  title: string;
  items: FAQItem[];
}

export interface CTAContent {
  title: string;
  subtitle: string;
  buttonText: string;
}

export interface FooterContent {
  copyright: string;
  paymentMethods: boolean;
}