export interface LocalizedString {
  ar: string;
  en: string;
}

export interface BlogCategory {
  id: string;
  name: LocalizedString;
  organizationId: string;
  isActive: boolean;
}

export interface BlogPost {
  id: string;
  title: LocalizedString;
  slug: string;
  content: LocalizedString;
  postType: 'post' | 'page' | 'intro';
  blogCategoryId?: string;
  organizationId: string;
  relatedProducts: string[];
  linkedProductId?: string;
  ctaButtonText?: LocalizedString | string;
  ctaButtonLink?: string;
  ctaLinkTarget?: string;
  campaignId?: string;
  imageUrl?: string;
  isActive: boolean;
  coreKey?: string;
  seoTitle?: LocalizedString;
  seoDescription?: LocalizedString;
  seoKeywords: string[];
  isJoker: boolean;
  isFeatured: boolean;
  isMost?: boolean;
  createdAt?: string;
  introTitle?: LocalizedString;
  introDescription?: LocalizedString;
  introImageUrl?: string;
  showInFooter?: boolean;
  showInNavigation?: boolean;
}

export interface ProductPriceOption {
  quantity?: number;
  unit?: string;
  price: number;
  oldPrice?: number;
  isDefault?: boolean;
  sizeDisplay?: string | LocalizedString;
  customPrices?: Record<string, number>;
}

export interface ProductVariantOption {
  value: string | LocalizedString;
  imageUrls?: string[];
  priceModifier?: number;
}

export interface ProductVariant {
  name: string | LocalizedString;
  options: ProductVariantOption[];
}

export interface ProductAddonOption {
  addonId?: string;
  id?: string;
  name: string | LocalizedString;
  price?: number;
}

export interface ProductAddon {
  id?: string;
  addonId?: string;
  name: string | LocalizedString;
  price?: number;
  isMultiSelect?: boolean;
  isRequired?: boolean;
  options?: ProductAddonOption[];
  [key: string]: any;
}

export interface SelectedAddonItem {
  groupName?: string;
  addonId?: string;
  name: string;
  price: number;
}

export interface ProductOption {
  id?: string;
  name: string | LocalizedString;
  type?: string;
  values?: (string | LocalizedString)[];
  [key: string]: any;
}

export interface StoreCategory {
  id: string;
  name: string | LocalizedString;
  organizationId?: string;
  description?: string | LocalizedString;
  imageUrl?: string;
  isActive?: boolean;
  displayOrder?: number;
  productCount?: number;
}

export interface Product {
  id: string;
  name: string | LocalizedString;
  description?: string | LocalizedString;
  price: number;
  oldPrice?: number;
  unit?: string;
  discount?: number;
  priceOptions?: ProductPriceOption[];
  variants?: ProductVariant[];
  addons?: ProductAddon[];
  options?: ProductOption[];
  minPrice?: number;
  maxPrice?: number;
  hasMultipleSizes?: boolean;
  imageUrl?: string;
  imageUrls?: string[];
  images?: string[];
  isActive?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  isOnSale?: boolean;
  isJoker?: boolean;
  isSuperJoker?: boolean;
  categoryId?: string;
  organizationId?: string;
  additionalData?: {
    description?: string | LocalizedString;
    detailedDescription?: string | LocalizedString;
    isDetailedDescriptionHtml?: boolean | string;
    usage?: string | LocalizedString;
    benefits?: (string | LocalizedString)[];
    ingredients?: (string | LocalizedString)[];
    isInsideOffer?: boolean | string;
    selectedPriceOptionKey?: string;
    selectedSize?: string;
    selectedColor?: string;
    selectedVariants?: Record<string, string>;
    selectedAddons?: SelectedAddonItem[];
    variants?: ProductVariant[];
    addons?: ProductAddon[];
    options?: ProductOption[];
    [key: string]: any;
  };
}

export interface FooterConfig {
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  trustBadge?: string;
  copyright?: string;
  showLogo?: boolean;
  logoUrl?: string;
  logoHeight?: number;
  showTitle?: boolean;
  logoStyle?: 'solid' | 'gradient';
  feedbackTitle?: string;
}

export interface OrgConfig {
  id: string;
  appBranding?: {
    appTitle: string;
    defaultOrgName: string;
  };
  visual: {
    logoUrl?: string;
    faviconUrl?: string;
    fontFamily?: string;
    appTitle?: string;
  };
  themes: {
    light: Record<string, string>;
    dark: Record<string, string>;
    website?: {
      headerBackground?: string;
      footerBackground?: string;
      footerText?: string;
      heroOverlay?: string;
    };
  };
  socialMedia?: {
    facebook?: string;
    telegram?: string;
    whatsapp?: string;
    instagram?: string;
  };
  footer?: FooterConfig;
  policies?: {
    privacyHtml?: string;
    returnHtml?: string;
  };
  appVersion?: string;
  appBuildIndex?: number;
  layout?: {
    appTitle?: string;
    showCart?: boolean;
    showSearch?: boolean;
  };
  website?: WebsiteConfig;
}

export interface Offer {
  id: string;
  name: LocalizedString;
  description: LocalizedString;
  imageUrl?: string;
  targetType: 'product' | 'category';
  targetId: string;
  discountPercentage: number;
  isActive: boolean;
  isValid: boolean;
}

export type AppMode = 'blog' | 'store' | 'hybrid';

export interface CartItem {
  product: Product;
  quantity: number;
}
export type LogoStyle = 'solid' | 'gradient';
export type DisplayMode = 'horizontal_list' | 'horizontal' | 'grid' | 'slider' | 'slide' | 'list' | 'scroll';
export type IntroDisplayStyle =
  | 'apple_fullscreen'
  | 'minimal_glass'
  | 'full_split'
  | 'classic_centered';
export type BackgroundType = 'solid' | 'gradient';
export type IndicatorType = 'pills' | 'dots' | 'none';
export type IntroTextAlign = 'start' | 'center' | 'end';

export interface IntroSlideConfig {
  displayStyle?: IntroDisplayStyle;
  backgroundType?: BackgroundType;
  customBg?: string;
  textColor?: string;
  autoPlay?: boolean;
  duration?: number;
  slideAnimation?: 'fade' | 'slide' | 'zoom' | 'flip';
  indicatorType?: IndicatorType;
  /** Text block alignment: start = side by language, center, end */
  textAlign?: IntroTextAlign;
  /** Classic hero — optional chrome (defaults match legacy HeroSection / StoreHero) */
  showGlow?: boolean;
  showBadge?: boolean;
  badgeText?: string | Record<string, string>;
  badgeBg?: string;
  badgeTextColor?: string;
  /** Fallback decorative intro title & description when no slides exist */
  fallbackTitle?: string | Record<string, string>;
  fallbackDescription?: string | Record<string, string>;
  showButton?: boolean;
  buttonText?: string | Record<string, string>;
  buttonLink?: string;
  showSecondaryButton?: boolean;
  secondaryButtonText?: string | Record<string, string>;
  secondaryButtonLink?: string;
  buttonBg?: string;
  buttonBackgroundType?: 'solid' | 'gradient';
  buttonTextColor?: string;
  buttonShape?: 'rounded_rect' | 'pill' | 'soft' | 'square' | string;
  showButtonArrow?: boolean;
  useGradientTitle?: boolean;
  showHeroImage?: boolean;
  heroImageUrl?: string;
  /** Image overlay controls (0..1 or 0..100 for opacity, hex/css color, blur px) */
  overlayOpacity?: number;
  overlayColor?: string;
  overlayBlur?: number;
  showPrice?: boolean;
  price?: number;
  originalPrice?: number;
  discountLabel?: string;
  /** Content source: 'auto' (mode-based), 'intro_posts' (blog intro posts), 'joker_products' (store joker products) */
  slideSource?: 'auto' | 'intro_posts' | 'joker_products' | 'posts' | 'products' | 'joker';
  contentSource?: 'auto' | 'intro_posts' | 'joker_products' | 'posts' | 'products' | 'joker';
}

export type ThemePreset = 'dark_tech' | 'clean_minimal' | 'luxury_gold' | 'vibrant_ecom';

export type CardRadiusPreset = 'none' | 'square' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'pill' | 'full' | number | string;
export type CardShadowPreset = 'none' | 'sm' | 'subtle' | 'md' | 'medium' | 'lg' | 'high' | 'xl' | 'floating' | 'glow' | boolean | string;
export type CardElevationPreset = 'none' | 'low' | 'sm' | 'medium' | 'md' | 'high' | 'lg' | boolean | number | string;

export interface CardStyleConfig {
  radius?: CardRadiusPreset;
  borderRadius?: CardRadiusPreset;
  shadow?: CardShadowPreset;
  elevation?: CardElevationPreset;
  hoverElevation?: CardElevationPreset;
  cardRadius?: CardRadiusPreset;
  cardShadow?: CardShadowPreset;
  cardElevation?: CardElevationPreset;
  borderStyle?: "gradient" | "subtle" | "solid" | "none";
  hoverEffect?: "spotlight" | "lift" | "glow" | "none";
  [key: string]: any;
}

export type SectionTitleStyle =
  | 'gradient'
  | 'solid'
  | 'glow'
  | 'accent_bar'
  | 'badge_header'
  | 'flanked_lines'
  | 'underlined';
export type SectionTitleAlign = 'start' | 'center' | 'split';
export type SectionTitleSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | (string & {});

export type SectionAnimationType =
  | 'fade_up'
  | 'fade_in'
  | 'zoom_in'
  | 'slide_left'
  | 'slide_right'
  | 'none';

export interface SectionAnimationConfig {
  type?: SectionAnimationType;
  duration?: number;
  delay?: number;
  threshold?: number;
  once?: boolean;
}

export interface SectionBackgroundConfig {
  type?: 'theme_default' | 'solid' | 'gradient_linear' | 'mesh_glow' | 'subtle_tint' | 'contrast_break' | 'radial_spotlight';
  solidColor?: string;
  gradientColors?: [string, string] | [string, string, string];
  gradientAngle?: number;
  glowColor?: string;
  glowPosition?: 'top' | 'center' | 'bottom' | 'corners';
  hasPattern?: boolean;
  pattern?: 'dots' | 'grid' | 'mesh' | 'none';
  dividerTop?: 'none' | 'glow_line' | 'gradient_fade';
  dividerBottom?: 'none' | 'glow_line' | 'gradient_fade';
}

export interface SystemShowcaseHotspot {
  x: number;
  y: number;
  title?: string | LocalizedString;
  description?: string | LocalizedString;
  targetType?: 'product' | 'post' | 'custom_url';
  productId?: string;
  postSlug?: string;
  customUrl?: string;
}

export interface SystemShowcaseItem {
  id: string;
  tabLabel?: string | LocalizedString;
  label?: string | LocalizedString;
  imageUrl: string;
  description?: string | LocalizedString;
  targetType: 'product' | 'post' | 'custom_url';
  productId?: string;
  postSlug?: string;
  customUrl?: string;
  buttonText?: string | LocalizedString;
  actionButton?: {
    show: boolean;
    text: string | LocalizedString;
  };
  floatingBadge?: {
    show: boolean;
    type: 'price_tag' | 'reading_time' | 'verified';
    text?: string;
  };
  hotspots?: SystemShowcaseHotspot[];
}

export interface NavbarAdvancedConfig {
  layoutStyle?: 'floating_pill' | 'full_width_glass' | 'solid_classic';
  scrollBehavior?: 'sticky' | 'hide_on_scroll_down' | 'static';
  showCart?: boolean;
  showSearch?: boolean;
  showAuth?: boolean;
  showThemeToggle?: boolean;
  showLanguageSwitch?: boolean;
  primaryCta?: {
    show: boolean;
    text: string | LocalizedString;
    link: string;
    variant: 'solid' | 'gradient' | 'outline';
    gradientColors?: [string, string];
  };
  directWhatsApp?: {
    show: boolean;
    phoneNumber?: string;
    label?: string | LocalizedString;
  };
  menuStyle?: 'dropdown' | 'mega_menu' | 'sidebar_drawer';
}

export interface FooterAdvancedConfig {
  layout?: '4_columns' | '3_columns' | '5_columns' | 'minimal_centered';
  showNewsletter?: boolean;
  newsletterTitle?: string | LocalizedString;
  newsletterSubtitle?: string | LocalizedString;
  showTrustBadges?: boolean;
  paymentIcons?: ('mada' | 'visa' | 'mastercard' | 'apple_pay' | 'tamara' | 'tabby' | 'vodafone_cash' | 'instapay' | 'fawry')[];
  licenseInfo?: {
    showCommercialReg?: boolean;
    commercialRegNumber?: string;
    showIndustrialLicense?: boolean;
    industrialLicenseNumber?: string;
    showTaxNumber?: boolean;
    taxNumber?: string;
    trademarkName?: string;
    foundedYear?: string;
    maroofBadgeUrl?: string;
  };
  showPolicies?: boolean;
  showSocialMedia?: boolean;
  backgroundStyle?: 'dark_mesh' | 'glass_blur' | 'solid' | 'brand_tinted';
}

export interface SelectedArticleItem {
  title: string | LocalizedString;
  imageUrl?: string;
  linkUrl: string;
  badge?: string | LocalizedString;
  description?: string | LocalizedString;
}

export type SectionConfig = NonNullable<WebsiteSection['config']> & Record<string, any>;

export interface WebsiteSection {
  id: string;
  type: string;
  displayMode?: DisplayMode | string;
  title?: string | LocalizedString;
  description?: string | LocalizedString;
  subtitle?: string | LocalizedString;
  isActive?: boolean;
  animation?: SectionAnimationConfig;
  config?: {
    // Section background rhythm engine
    background?: SectionBackgroundConfig;
    // Section Scroll Animation Engine (Unified Default + Config Override)
    animation?: SectionAnimationConfig;
    boxedLayout?: boolean;
    hasShadow?: boolean;
    // intro_slides: separate configs per appMode
    introHybrid?: IntroSlideConfig;
    introBlog?: IntroSlideConfig;
    introStore?: IntroSlideConfig;
    // products / categories
    autoPlay?: boolean;
    crossAxisCount?: 2 | 3 | 4;
    // blog posts
    limit?: number;
    cardRadius?: CardRadiusPreset;
    borderRadius?: CardRadiusPreset;
    radius?: CardRadiusPreset;
    cardShadow?: CardShadowPreset;
    shadow?: CardShadowPreset;
    cardElevation?: CardElevationPreset;
    elevation?: CardElevationPreset;
    cardStyle?: CardStyleConfig;
    // Card Action Button Styling (Text vs Material)
    cardButtonType?: 'text' | 'material' | 'outline' | 'none';
    cardButtonText?: string | LocalizedString;
    cardButtonAlign?: 'start' | 'center' | 'end' | 'full';
    showCardButton?: boolean;
    showViewAll?: boolean;
    showMoreButton?: boolean;
    // Section Header Typography & Formatting
    titleStyle?: SectionTitleStyle;
    titleAlign?: SectionTitleAlign;
    titleSize?: SectionTitleSize;
    titleColor?: string;
    subtitleColor?: string;
    badgeText?: string | LocalizedString;
    badgeColor?: string;
    badgeBg?: string;
    // banner / generic
    title?: string | LocalizedString;
    description?: string | LocalizedString;
    buttonText?: string | LocalizedString;
    buttonLink?: string;
    backgroundColor?: string;
    margin?: number | string;
    marginBottom?: number | string;
    marginTop?: number | string;
    hasMargin?: boolean;
    // Section Width & Container Sizing
    sectionWidth?: "container" | "narrow" | "full" | "custom";
    maxWidth?: number | string;
    // Horizontal Spacing & Margin
    marginX?: number | string;
    marginHorizontal?: number | string;
    marginLeft?: number | string;
    marginRight?: number | string;
    hasMarginX?: boolean;
    hasHorizontalMargin?: boolean;
    fullWidth?: boolean;
    paddingX?: number | string;
    paddingHorizontal?: number | string;
    paddingLeft?: number | string;
    paddingRight?: number | string;
    paddingY?: number | string;
    fullScreen?: boolean;
    imageCount?: number;
    imageUrl?: string;
    linkUrl?: string;
    variant?: string;
    postSlug?: string;
    imagePosition?: 'left' | 'right' | 'top' | 'bottom' | 'full';
    imageFit?: 'cover' | 'contain';
    imageMaxHeight?: number | string;
    imageFlex?: number;
    items?: any[];
    tabs?: any[];
    plans?: any[];
    screens?: SystemShowcaseItem[];
    steps?: any[];
    cards?: any[];
    industries?: any[];
    categories?: any[];
    // Ultra-Modern 2026 Visual Effects
    mobileDisplayMode?: "carousel" | "grid";
    buttonEffect?: "shimmer" | "glow" | "pulse" | "none";
    floatingMockup?: boolean;
    [key: string]: any;
  };
}

export interface OrderSettings {
  workflowSlug?: string | null;
  allowDefaultWorkflow?: boolean;
  calculationMode?: number;
  orderMode?: string;
  sendOrdersToWhatsapp?: boolean;
  whatsappOrderSource?: 'footer' | 'custom';
  whatsappOrderNumber?: string;
}

export type OtpChannel = 'whatsapp' | 'sms' | 'email';

export interface OtpCapabilities {
  enabled: boolean;
  primaryChannel: OtpChannel | 'auto';
  channels: Record<OtpChannel, boolean>;
  availableChannels: OtpChannel[];
  otpLength: number;
  expiresInMinutes: number;
}

export type DesignLanguage = 'material' | 'glass';

export interface WebsiteConfig {
  appMode?: AppMode;
  designLanguage?: DesignLanguage;
  themePreset?: ThemePreset;
  logoStyle?: LogoStyle;
  fontFamily?: 'alexandria' | 'ibm_plex' | 'readex' | 'cairo' | 'outfit';
  backgroundPattern?: 'dots' | 'grid' | 'mesh' | 'none';
  buttonEffect?: 'shimmer' | 'glow' | 'pulse' | 'none';
  showFloatingWhatsapp?: boolean;
  floatingWhatsappNumber?: string;
  navbarShowTitle?: boolean;
  showTitle?: boolean;
  appTitle?: string;
  navbarOrder?: string[];
  sections?: WebsiteSection[];
  orderSettings?: OrderSettings;
  navbarAdvanced?: NavbarAdvancedConfig;
  footerAdvanced?: FooterAdvancedConfig;
  footerLogoUrl?: string;
  footer?: FooterConfig;
  socialMedia?: {
    facebook?: string;
    telegram?: string;
    whatsapp?: string;
    instagram?: string;
  };
  excessLinksMode?: 'dropdown' | 'sidebar';
  navbarLinksStyle?: 'classic' | 'capsule' | 'glass';
  navbarLayout?: 'classic' | 'floating' | 'boxed';
  navbarTheme?: 'glass' | 'solid' | 'gradient' | 'accent' | 'custom';
  navbarSticky?: boolean;
  customNavbarBg?: string;
  navbarBg?: string;
  customNavbarTextColor?: string;
  navbarTextColor?: string;
  footerLayout?: 'classic' | 'floating' | 'boxed';
  footerTheme?: 'glass' | 'solid' | 'gradient' | 'accent' | 'custom';
  customFooterBg?: string;
  footerBg?: string;
  customFooterTextColor?: string;
  footerTextColor?: string;
  showStoreCategoriesInNavbar?: boolean;
  showBlogCategoriesInNavbar?: boolean;
  showStoreCategoriesInFooter?: boolean;
  showBlogCategoriesInFooter?: boolean;
}

export interface AuthUser {
  id: string;
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
  role?: string;
  roles?: string[];
  organizationId?: string;
  token?: string;
}

export interface AuthPayload {
  user: AuthUser;
  token: string;
}

export interface UserProfile {
  id?: string;
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
  address?: string;
  bio?: string;
  website?: string;
  socialLinks?: Record<string, string>;
  location?: {
    latitude: number;
    longitude: number;
  };
  countryId?: string;
  governorateId?: string;
  cityId?: string;
}

export interface OrganizationPolicy {
  id?: string;
  logistics?: {
    allowedUnits?: string[];
    defaultUnit?: string;
    currency?: string;
    enableVat?: boolean;
    taxPercentage?: number;
    enableStockManagement?: boolean;
  };
  shipping?: {
    defaultFee?: number;
    freeShippingEnabled?: boolean;
    feesByGovernorate?: Record<string, number>;
  };
  salesRules?: {
    autoDiscount?: boolean;
    wholesaleDiscount?: number;
    agentDiscount?: number;
    invoiceSlices?: Array<{
      minAmount: number;
      discountAmount: number;
    }>;
  };
  appLinks?: {
    links?: Array<{
      title: string;
      url: string;
      displayLocation: string;
      textColor?: string;
      fontWeight?: string;
      isUnderlined?: boolean;
      linkType?: string;
      body?: string;
    }>;
  };
}

export interface OrderItemData {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
