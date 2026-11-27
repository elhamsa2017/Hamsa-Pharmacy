const I18n = {
  key: 'hamsa_language',
  language: localStorage.getItem('hamsa_language') || 'ar',
  translations: {
    ar: {
      topbarMessage: 'توصيل سريع وخدمة موثوقة من صيدليات الهمسة',
      topbarContact: 'يسعدنا تواصلك معنا',
      searchHint: 'ابحثي عن منتج أو دواء',
      home: 'الرئيسية',
      heroEyebrow: 'رعايتك الصحية تبدأ من هنا',
      shopNow: 'تسوقي الآن',
      serviceCareTitle: 'رعاية تثقين بها',
      serviceCareText: 'اختيارات لراحتك وصحتك',
      serviceDeliveryTitle: 'توصيل سريع',
      serviceDeliveryText: 'لخدمتك أينما كنتِ',
      serviceSupportTitle: 'دعم ومساعدة',
      serviceSupportText: 'فريقنا هنا لمساعدتك',
      serviceVarietyTitle: 'كل احتياجاتك',
      serviceVarietyText: 'في مكان واحد',
      categoriesKicker: 'اختاري ما يناسبك',
      categoriesHeading: 'تصفحي أقسامنا',
      insurancePromoTitle: 'احتياجاتك الصحية، بكل سهولة',
      insurancePromoText: 'تعرّفي على خدمات التأمين الصحي المتاحة لدينا.',
      learnMore: 'اعرفي المزيد',
      footerMessage: 'صحتك وراحتك أولويتنا. نحن هنا لخدمتك.',
      copyright: 'صيدليات الهمسة - جميع الحقوق محفوظة',
      language: 'اللغة',
      arabic: 'العربية',
      english: 'English',
      search: 'البحث',
      cart: 'السلة',
      account: 'حسابي',
      insurance: 'التأمين',
      contact: 'تواصل معنا',
      categoryProductsIntro: 'منتجات هذا التصنيف',
      backToStore: 'العودة إلى المتجر',
      searchPlaceholder: 'ابحث عن اسم المنتج أو الكود...',
      searchingProducts: 'جاري تحميل الأصناف للبحث...',
      searchProductsError: 'تعذر تحميل الأصناف. يرجى المحاولة لاحقًا.',
      noSearchResults: 'لا توجد أصناف مطابقة',
      searchMoreResults: 'اكتبي المزيد لتصفية النتائج ({shown} من {total})',
      productDetails: 'تفاصيل الصنف',
      closeProductDetails: 'إغلاق تفاصيل الصنف',
      productCode: 'كود الصنف',
      category: 'التصنيف',
      availability: 'التوفر',
      product: 'الصنف',
      noProductDescription: 'لا توجد تفاصيل إضافية لهذا الصنف.',
      welcome: 'أهلًا بكم في صيدليات الهمسة',
      priority: 'صحتك وراحتك أولويتنا',
      categories: 'التصنيفات',
      products: 'المنتجات',
      loadingCategories: 'جاري تحميل التصنيفات...',
      loadingProducts: 'جاري تحميل المنتجات...',
      noCategories: 'لا توجد تصنيفات حاليًا',
      noProducts: 'لا توجد منتجات حاليًا',
      databaseUnavailable: 'تعذر الاتصال بقاعدة البيانات',
      categoriesError: 'حدث خطأ أثناء تحميل التصنيفات',
      productsError: 'حدث خطأ أثناء تحميل المنتجات',
      unavailable: 'غير متوفر',
      available: 'متوفر',
      availableQuantity: 'الكمية المتوفرة: {stock}',
      adjustQuantity: 'تعديل كمية المنتج',
      decrease: 'تقليل الكمية',
      increase: 'زيادة الكمية',
      offer: 'عرض',
      remove: 'حذف',
      currency: 'ج.م',
      addToCart: 'إضافة للسلة',
      cartTitle: 'سلة المشتريات',
      closeCart: 'إغلاق السلة',
      totalItems: 'إجمالي الأصناف',
      productCount: 'عدد المنتجات',
      promoDiscount: 'خصم الكود',
      pointsDiscount: 'خصم النقاط',
      delivery: 'التوصيل',
      grandTotal: 'الإجمالي النهائي',
      continueOrder: 'متابعة الطلب',
      emptyCart: 'السلة فارغة حاليًا',
      emptyCartHint: 'أضيفي المنتجات التي تريدين شراءها',
      loadingProducts: 'جاري تحميل المنتجات، برجاء المحاولة مرة أخرى',
      outOfStock: 'هذا المنتج غير متوفر حاليًا',
      maxProduct: 'لا يمكن إضافة أكثر من {stock} قطعة من هذا المنتج',
      maxQuantity: 'لا يمكن إضافة أكثر من {stock} قطعة',
      cartEmptyAlert: 'السلة فارغة'
    },
    en: {
      topbarMessage: 'Fast delivery and trusted care from Hamsa Pharmacy',
      topbarContact: 'We are happy to hear from you',
      searchHint: 'Search for a product or medicine',
      home: 'Home',
      heroEyebrow: 'Your healthcare starts here',
      shopNow: 'Shop now',
      serviceCareTitle: 'Care you can trust',
      serviceCareText: 'Thoughtful choices for your wellbeing',
      serviceDeliveryTitle: 'Fast delivery',
      serviceDeliveryText: 'Here to serve you wherever you are',
      serviceSupportTitle: 'Help and support',
      serviceSupportText: 'Our team is here for you',
      serviceVarietyTitle: 'Everything you need',
      serviceVarietyText: 'All in one place',
      categoriesKicker: 'Find what suits you',
      categoriesHeading: 'Browse our categories',
      insurancePromoTitle: 'Your healthcare, made easier',
      insurancePromoText: 'Discover the health insurance services available to you.',
      learnMore: 'Learn more',
      footerMessage: 'Your health and comfort are our priority. We are here to help.',
      copyright: 'Hamsa Pharmacy - All rights reserved',
      language: 'Language',
      arabic: 'العربية',
      english: 'English',
      search: 'Search',
      cart: 'Cart',
      account: 'Account',
      insurance: 'Insurance',
      contact: 'Contact us',
      categoryProductsIntro: 'Products in this category',
      backToStore: 'Back to store',
      searchPlaceholder: 'Search by product name or code...',
      searchingProducts: 'Loading products for search...',
      searchProductsError: 'Could not load products. Please try again later.',
      noSearchResults: 'No matching products found',
      searchMoreResults: 'Type more to narrow results ({shown} of {total})',
      productDetails: 'Product details',
      closeProductDetails: 'Close product details',
      productCode: 'Product code',
      category: 'Category',
      availability: 'Availability',
      product: 'Product',
      noProductDescription: 'No additional details are available for this product.',
      welcome: 'Welcome to Hamsa Pharmacies',
      priority: 'Your health and comfort are our priority',
      categories: 'Categories',
      products: 'Products',
      loadingCategories: 'Loading categories...',
      loadingProducts: 'Loading products...',
      noCategories: 'No categories available',
      unavailable: 'Unavailable',
      available: 'Available',
      availableQuantity: 'Available quantity: {stock}',
      adjustQuantity: 'Adjust product quantity',
      addToCart: 'Add to cart',
      cartTitle: 'Shopping cart',
      closeCart: 'Close cart',
      totalItems: 'Subtotal',
      productCount: 'Items',
      promoDiscount: 'Promo discount',
      pointsDiscount: 'Points discount',
      delivery: 'Delivery',
      grandTotal: 'Grand total',
      continueOrder: 'Continue to checkout',
      emptyCart: 'Your cart is empty',
      emptyCartHint: 'Add products you would like to buy',
      loadingProducts: 'Products are loading, please try again',
      outOfStock: 'This product is currently unavailable',
      maxProduct: 'You cannot add more than {stock} units of this product',
      maxQuantity: 'You cannot add more than {stock} units',
      noProducts: 'No products available',
      databaseUnavailable: 'Unable to connect to the database',
      categoriesError: 'An error occurred while loading categories',
      productsError: 'An error occurred while loading products',
      decrease: 'Decrease quantity',
      increase: 'Increase quantity',
      offer: 'Offer',
      remove: 'Remove',
      currency: 'EGP',
      cartEmptyAlert: 'Your cart is empty'
    }
  },

  t(key) {
    return this.translations[this.language]?.[key]
      || this.translations.ar[key]
      || key;
  },

  apply() {
    document.documentElement.lang = this.language;
    document.documentElement.dir = this.language === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = this.t(element.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      element.placeholder = this.t(element.dataset.i18nPlaceholder);
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
      element.setAttribute('aria-label', this.t(element.dataset.i18nAriaLabel));
    });

    const selector = document.getElementById('language-select');
    if (selector) selector.value = this.language;
  },

  init() {
    const selector = document.getElementById('language-select');
    selector?.addEventListener('change', event => {
      this.language = event.target.value === 'en' ? 'en' : 'ar';
      localStorage.setItem(this.key, this.language);
      this.apply();
      window.dispatchEvent(new CustomEvent('hamsaLanguageChanged'));
    });

    this.apply();
  }
};

document.addEventListener('DOMContentLoaded', () => I18n.init());
