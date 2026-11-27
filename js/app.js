// =========================================================
// Hamsa Pharmacy - Main App
// Supabase → Website
// =========================================================

const App = {

  products: [],
  productsLoaded: false,
  productsLoadError: false,
  categories: [],
  cart: [],
  imagesBySku: {},
  productSelections: {},

  async init() {
    console.log('🚀 Hamsa Pharmacy starting...');

    this.updateYear();
    this.loadCart();
    this.bindEvents();

    window.addEventListener('hamsaLanguageChanged', () => {
      this.renderCategories();
      const categoryId =
        new URLSearchParams(window.location.search).get('category_id');
      const category = this.categories.find(item =>
        String(item.id) === String(categoryId)
      );
      const products = categoryId
        ? this.getProductsForCategory(categoryId, category)
        : this.products;
      this.renderProducts(products);
      const searchInput = document.getElementById('search-input');
      if (searchInput?.value.trim()) this.searchProducts(searchInput.value);
      if (typeof Cart !== 'undefined') Cart.render();
    });

    await this.loadCategories();
    this.renderCategories();
    await this.loadProducts();
    await this.loadProductImages();

    const searchInput = document.getElementById('search-input');
    if (searchInput?.value.trim()) this.searchProducts(searchInput.value);

    if (!document.getElementById('products-container')) {
      console.log('✅ Hamsa Pharmacy ready');
      return;
    }

    const categoryId =
      new URLSearchParams(window.location.search).get('category_id');

    if (categoryId) {
      const category = this.categories.find(item =>
        String(item.id) === String(categoryId)
      );

      const categoryProducts = this.getProductsForCategory(categoryId, category);

      const title = document.getElementById('products-title');
      if (title) {
        title.textContent = category?.name || this.translate('products', 'المنتجات');
      }

      this.renderProducts(categoryProducts);
    } else {
      this.renderProducts();
    }

    console.log('✅ Hamsa Pharmacy ready');
  },


  // =======================================================
  // SUPABASE
  // =======================================================

  getSupabase() {
    if (
      typeof supabaseClient === 'undefined' ||
      !supabaseClient
    ) {
      console.error('❌ Supabase client not found');
      return null;
    }

    return supabaseClient;
  },


  // =======================================================
  // LOAD CATEGORIES
  // =======================================================

  async loadCategories() {

    const sb = this.getSupabase();

    if (!sb) {
      this.showError(
        'categories-container',
        this.translate('databaseUnavailable', 'تعذر الاتصال بقاعدة البيانات')
      );
      return;
    }

    try {

      const { data, error } = await sb
        .from('categories')
        .select('*')
        .order('sort_order', {
          ascending: true
        });

      if (error) {
        throw error;
      }

      this.categories = Array.isArray(data)
        ? data
        : [];

      console.log(
        '✅ Categories loaded:',
        this.categories.length
      );

    } catch (error) {

      console.error(
        '❌ Categories loading error:',
        error
      );

      this.showError(
        'categories-container',
        this.translate('categoriesError', 'حدث خطأ أثناء تحميل التصنيفات')
      );
    }
  },


  // =======================================================
  // LOAD PRODUCTS
  // =======================================================

  async loadProducts() {
  const sb = this.getSupabase();

  this.productsLoaded = false;
  this.productsLoadError = false;

  if (!sb) {
    this.productsLoaded = true;
    this.productsLoadError = true;
    this.showError(
      'products-container',
      this.translate('databaseUnavailable', 'تعذر الاتصال بقاعدة البيانات')
    );
    return;
  }

  try {
    const pageSize = 1000;
    let from = 0;
    let allProducts = [];

    while (true) {
      const { data, error } = await sb
        .from('products')
        .select(`
          id,
          sku,
          name,
          price,
          stock,
          points,
          split_parts,
          is_offer,
          old_price,
          description,
          image,
          category
        `)
        .order('name', {
          ascending: true
        })
        .range(from, from + pageSize - 1);

      if (error) {
        throw error;
      }

      const products = Array.isArray(data) ? data : [];

      allProducts.push(...products);

      console.log(
        `📦 Products batch loaded: ${products.length} | Total: ${allProducts.length}`
      );

      if (products.length < pageSize) {
        break;
      }

      from += pageSize;
    }

    this.products = allProducts;
    this.productsLoaded = true;

    console.log(
      '✅ All products loaded:',
      this.products.length
    );

  } catch (error) {
    this.productsLoaded = true;
    this.productsLoadError = true;

    console.error(
      '❌ Products loading error:',
      error
    );

    this.showError(
      'products-container',
      this.translate(
        'productsError',
        'حدث خطأ أثناء تحميل المنتجات'
      )
    );

    const searchInput = document.getElementById('search-input');
    if (searchInput?.value.trim()) this.searchProducts(searchInput.value);
  }
},

  async loadProductImages() {
    this.imagesBySku = {};

    const sb = this.getSupabase();
    if (!sb) return;

   try {
    const pageSize = 1000;
    let from = 0;

    while (true) {
      const { data, error } = await sb
        .from('product_images')
        .select('sku,image_url,is_primary')
        .not('sku', 'is', null)
        .range(from, from + pageSize - 1);

      if (error) throw error;

      const images = Array.isArray(data) ? data : [];

      images.forEach(image => {
        const sku = String(image.sku || '').trim();
        const imageUrl = String(image.image_url || '').trim();

        if (!sku || !imageUrl) return;

        if (!this.imagesBySku[sku]) {
          this.imagesBySku[sku] = [];
        }

        this.imagesBySku[sku].push(image);
      });

      console.log(
        `🖼️ Images batch loaded: ${images.length} | From: ${from}`
      );

      if (images.length < pageSize) {
        break;
      }

      from += pageSize;
    }

      this.products = this.products.map(product => {
        const images = this.imagesBySku[String(product.sku || '').trim()] || [];
        const primaryImage = images
          .filter(image => Boolean(image.is_primary))[0]
          || images[0];

        return {
          ...product,
          images,
          image: primaryImage?.image_url || product.image || ''
        };
      });
    } catch (error) {
      console.warn('Product images unavailable; using products.image fallback.', error);
    }
  },


  // =======================================================
  // RENDER CATEGORIES
  // =======================================================

  renderCategories() {

    const container =
      document.getElementById(
        'categories-container'
      );

    if (!container) return;

    if (this.categories.length === 0) {

      container.innerHTML = `
        <div class="empty-state">
          ${this.translate('noCategories', 'لا توجد تصنيفات حاليًا')}
        </div>
      `;

      return;
    }

    container.innerHTML =
      this.categories.map(category => {

        return `
          <a
            href="category.html?category_id=${encodeURIComponent(category.id)}"
            class="category-card"
            data-category-id="${this.escape(
              category.id
            )}"
          >

            <div class="category-icon">
              ${this.escape(
                category.icon || '📦'
              )}
            </div>

            <div class="category-name">
              ${this.escape(
                category.name || category.id
              )}
            </div>

          </a>
        `;

      }).join('');
  },


  // =======================================================
  // RENDER PRODUCTS
  // =======================================================
  getProductCartQuantity(productId) {
    const cart =
      typeof Cart !== 'undefined' && Array.isArray(Cart.cart)
        ? Cart.cart
        : this.cart;

    const item = cart.find(entry =>
      String(entry.id) === String(productId)
    );

    return Number(item?.quantity) || 0;
  },

  getRemainingProductStock(product) {
    return Math.max(
      0,
      (Number(product.stock) || 0) - this.getProductCartQuantity(product.id)
    );
  },

  getProductSelectedQuantity(product) {
    const productId = String(product.id);
    const remainingStock = this.getRemainingProductStock(product);
    const selectedQuantity = Object.prototype.hasOwnProperty.call(this.productSelections, productId)
      ? Number(this.productSelections[productId]) || 0
      : Math.min(1, remainingStock);

    this.productSelections[productId] = Math.min(remainingStock, selectedQuantity);
    return this.productSelections[productId];
  },

  renderProductActions(product) {
    const stock = Number(product.stock) || 0;
    const remainingStock = this.getRemainingProductStock(product);
    const quantity = this.getProductSelectedQuantity(product);
    const productId = this.escape(product.id);

    if (stock <= 0) {
      return `<span class="product-unavailable-label">${this.translate('unavailable', 'غير متوفر')}</span>`;
    }

    return `
      <div class="product-quantity-control" aria-label="${this.translate('adjustQuantity', 'تعديل كمية المنتج')}">
        <button type="button" class="quantity-button" data-product-quantity-decrease="${productId}" aria-label="${this.translate('decrease', 'تقليل الكمية')}" ${quantity <= 1 ? 'disabled' : ''}>−</button>
        <span class="product-quantity-value" aria-live="polite">${quantity}</span>
        <button type="button" class="quantity-button" data-product-quantity-increase="${productId}" aria-label="${this.translate('increase', 'زيادة الكمية')}" ${quantity >= remainingStock ? 'disabled' : ''}>+</button>
      </div>
      <button type="button" class="add-cart-btn" data-add-to-cart="${productId}" data-quantity="${quantity}" aria-label="${this.translate('addToCart', 'إضافة للسلة')} ${this.escape(product.name || 'المنتج')}" ${quantity <= 0 || quantity > remainingStock ? 'disabled' : ''}>
        <span aria-hidden="true">🛒</span>
        <span>${this.translate('addToCart', 'إضافة للسلة')}</span>
      </button>
    `;
  },

  openProductPreview(product, trigger) {
    let preview = document.getElementById('product-image-preview');

    if (!preview) {
      preview = document.createElement('div');
      preview.id = 'product-image-preview';
      preview.className = 'product-image-preview';
      preview.hidden = true;
      preview.innerHTML = `
        <button type="button" class="product-image-preview-backdrop" data-product-preview-close aria-label="إغلاق معاينة الصورة"></button>
        <section class="product-image-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="product-image-preview-price">
          <button type="button" class="product-image-preview-close" data-product-preview-close aria-label="إغلاق معاينة الصورة">×</button>
          <img class="product-image-preview-photo" alt="">
          <div class="product-image-preview-placeholder" hidden aria-hidden="true">💊</div>
          <p class="product-image-preview-price" id="product-image-preview-price"></p>
        </section>
      `;
      document.body.appendChild(preview);
    }

    const image = preview.querySelector('.product-image-preview-photo');
    const placeholder = preview.querySelector('.product-image-preview-placeholder');
    const hasImage = Boolean(product.image);

    image.hidden = !hasImage;
    placeholder.hidden = hasImage;

    if (hasImage) {
      image.src = product.image;
    } else {
      image.removeAttribute('src');
    }

    preview.querySelector('.product-image-preview-price').textContent =
      `${(Number(product.price) || 0).toFixed(2)} ${this.translate('currency', 'ج.م')}`;

    this.productPreviewTrigger = trigger;
    preview.hidden = false;
    document.body.classList.add('product-image-preview-open');
    preview.querySelector('.product-image-preview-close').focus();
  },

  closeProductPreview() {
    const preview = document.getElementById('product-image-preview');
    if (!preview || preview.hidden) return;

    preview.hidden = true;
    document.body.classList.remove('product-image-preview-open');

    if (this.productPreviewTrigger?.isConnected) {
      this.productPreviewTrigger.focus();
    }

    this.productPreviewTrigger = null;
  },

  openProductDetails(product) {
    const modal = document.getElementById('product-details-modal');
    if (!modal) return;

    const image = document.getElementById('product-details-image');
    const placeholder = document.getElementById('product-details-placeholder');
    const hasImage = Boolean(product.image);
    const stock = Number(product.stock) || 0;
    const category = this.categories.find(item =>
      String(item.id) === String(product.category)
      || String(item.name) === String(product.category)
    );

    image.hidden = !hasImage;
    placeholder.hidden = hasImage;
    image.alt = product.name || '';
    image.onerror = () => {
      image.hidden = true;
      placeholder.hidden = false;
    };

    if (hasImage) {
      image.src = product.image;
    } else {
      image.removeAttribute('src');
    }

    document.getElementById('product-details-name').textContent =
      product.name || this.translate('product', 'الصنف');
    document.getElementById('product-details-description').textContent =
      product.description || this.translate('noProductDescription', 'لا توجد تفاصيل إضافية لهذا الصنف.');
    document.getElementById('product-details-code').textContent =
      product.sku || product.id || '—';
    document.getElementById('product-details-category').textContent =
      category?.name || product.category || '—';
    document.getElementById('product-details-stock').textContent =
      stock > 0
        ? this.translate('availableQuantity', 'الكمية المتوفرة: {stock}', { stock })
        : this.translate('unavailable', 'غير متوفر');
    document.getElementById('product-details-price').textContent =
      `${(Number(product.price) || 0).toFixed(2)} ${this.translate('currency', 'ج.م')}`;

    const oldPrice = document.getElementById('product-details-old-price');
    const previousPrice = Number(product.old_price) || 0;
    oldPrice.hidden = !product.is_offer || previousPrice <= Number(product.price);
    oldPrice.textContent = oldPrice.hidden
      ? ''
      : `${previousPrice.toFixed(2)} ${this.translate('currency', 'ج.م')}`;

    const addCartButton = document.getElementById('product-details-add-cart');
    const remainingStock = this.getRemainingProductStock(product);
    addCartButton.dataset.addToCart = String(product.id);
    addCartButton.dataset.quantity = '1';
    addCartButton.disabled = remainingStock <= 0;
    document.getElementById('product-details-add-label').textContent =
      remainingStock > 0
        ? this.translate('addToCart', 'إضافة للسلة')
        : this.translate('unavailable', 'غير متوفر');

    modal.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
      element.setAttribute('aria-label', this.translate(element.dataset.i18nAriaLabel, 'إغلاق'));
    });

    modal.hidden = false;
    document.body.classList.add('product-details-open');
    modal.querySelector('.product-details-close').focus();
  },

  closeProductDetails() {
    const modal = document.getElementById('product-details-modal');
    if (!modal || modal.hidden) return;

    modal.hidden = true;
    document.body.classList.remove('product-details-open');

    const input = document.getElementById('search-input');
    if (input && !document.getElementById('search-section')?.hidden) {
      input.focus();
      if (input.value.trim()) this.searchProducts(input.value);
    }
  },

  refreshProductCards() {
    document.querySelectorAll('.product-card').forEach(card => {
      const product = this.products.find(item =>
        String(item.id) === String(card.dataset.productId)
      );
      const actions = card.querySelector('.product-card-actions');

      if (product && actions) {
        actions.innerHTML = this.renderProductActions(product);
      }
    });

    const addCartButton = document.getElementById('product-details-add-cart');
    if (addCartButton) {
      const product = this.products.find(item =>
        String(item.id) === String(addCartButton.dataset.addToCart)
      );

      if (product) {
        const remainingStock = this.getRemainingProductStock(product);
        addCartButton.disabled = remainingStock <= 0;
        document.getElementById('product-details-add-label').textContent =
          remainingStock > 0
            ? this.translate('addToCart', 'إضافة للسلة')
            : this.translate('unavailable', 'غير متوفر');
      }
    }
  },

renderProducts(products = this.products) {

  const container =
    document.getElementById('products-container');

  if (!container) return;

  if (!Array.isArray(products) || products.length === 0) {

    container.innerHTML = `
      <div class="empty-state">
          ${this.translate('noProducts', 'لا توجد منتجات حاليًا')}
      </div>
    `;

    return;
  }

  container.innerHTML = products.map(product => {

    const stock =
      Number(product.stock) || 0;

    const price =
      Number(product.price) || 0;

    const oldPrice =
      Number(product.old_price) || 0;

    const image =
      product.image || '';

    const description =
      String(product.description || '').trim();

    const isOffer =
      Boolean(product.is_offer) &&
      oldPrice > price;

    const discount =
      isOffer
        ? Math.round(
            ((oldPrice - price) / oldPrice) * 100
          )
        : 0;

    return `
      <article
        class="product-card"
        data-product-id="${this.escape(product.id)}"
      >

        <button
          type="button"
          class="product-image-box"
          data-product-preview="${this.escape(product.id)}"
          aria-label="${this.translate('viewProductImage', 'عرض صورة المنتج بحجم كبير')}: ${this.escape(product.name || 'منتج')}"
        >

          <span class="product-sku product-sku-top">
            id: ${this.escape(product.sku || product.id || '-')}
          </span>

          ${
            isOffer
              ? `
                <span class="product-badge">
                  -${discount}%
                </span>
              `
              : ''
          }

          ${
            image
              ? `
                <img
                  class="product-image"
                  src="${this.escape(image)}"
                  alt="${this.escape(product.name || 'منتج')}"
                  loading="lazy"
                >
              `
              : `
                <div class="product-image product-placeholder">
                  💊
                </div>
              `
          }

        </button>


        <div class="product-card-body">

          <h3 class="product-name">
            ${this.escape(product.name || 'منتج')}
          </h3>

          ${
            description
              ? `<p class="product-description">${this.escape(description)}</p>`
              : ''
          }

          <!-- السعر -->
          <div class="product-price-row">

            <span class="product-price">
              ${price.toFixed(2)}
              <small>ج.م</small>
            </span>

            ${
              isOffer
                ? `
                  <span class="product-old-price">
                    ${oldPrice.toFixed(2)} ج.م
                  </span>
                `
                : ''
            }

          </div>


          <div
            class="product-stock ${
              stock > 0
                ? 'stock-available'
                : 'stock-unavailable'
            }"
          >
            ${
              stock > 0
                ? this.translate('availableQuantity', 'الكمية المتوفرة: {stock}', { stock })
                : 'غير متوفر'
            }
          </div>


          <div class="product-card-actions">
            ${this.renderProductActions(product)}
          </div>

        </div>

      </article>
    `;

  }).join('');
},


  // =======================================================
  // EVENTS
  // =======================================================

  bindEvents() {

    document.addEventListener('click', event => {
      const closeDetailsButton = event.target.closest('[data-product-details-close]');
      if (closeDetailsButton) {
        this.closeProductDetails();
        return;
      }

      const resultButton = event.target.closest('[data-search-product-id]');
      if (resultButton) {
        const product = this.products.find(item =>
          String(item.id) === String(resultButton.dataset.searchProductId)
        );

        if (product) this.openProductDetails(product);
        this.hideSearchResults();
        return;
      }

      if (!event.target.closest('.search-box')) {
        this.hideSearchResults();
      }
    });

    document.addEventListener('click', event => {
      const closeButton = event.target.closest('[data-product-preview-close]');

      if (closeButton) {
        this.closeProductPreview();
        return;
      }

      const previewButton = event.target.closest('[data-product-preview]');
      if (!previewButton) return;

      const product = this.products.find(item =>
        String(item.id) === String(previewButton.dataset.productPreview)
      );

      if (product) {
        this.openProductPreview(product, previewButton);
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        this.closeProductPreview();
        this.closeProductDetails();
        this.hideSearchResults();
      }
    });

    document.addEventListener('click', event => {
      const quantityButton = event.target.closest(
        '[data-product-quantity-increase], [data-product-quantity-decrease]'
      );

      if (!quantityButton) return;

      const productCard = quantityButton.closest('.product-card');
      const product = this.products.find(item =>
        String(item.id) === String(productCard?.dataset.productId)
      );

      if (!product) return;

      const productId = String(product.id);
      const remainingStock = this.getRemainingProductStock(product);
      const currentQuantity = this.getProductSelectedQuantity(product);
      const nextQuantity = quantityButton.hasAttribute('data-product-quantity-increase')
        ? Math.min(remainingStock, currentQuantity + 1)
        : Math.max(1, currentQuantity - 1);

      this.productSelections[productId] = nextQuantity;
      productCard.querySelector('.product-quantity-value').textContent = nextQuantity;
      productCard.querySelector('[data-product-quantity-decrease]').disabled = nextQuantity <= 1;
      productCard.querySelector('[data-product-quantity-increase]').disabled = nextQuantity >= remainingStock;

      const addButton = productCard.querySelector('.add-cart-btn');
      addButton.dataset.quantity = nextQuantity;
      addButton.disabled = nextQuantity <= 0 || nextQuantity > remainingStock;
    });

    document.addEventListener(
      'click',
      event => {

        if (event.target.closest('[data-add-to-cart], [data-cart-increase], [data-cart-decrease], [data-product-quantity-increase], [data-product-quantity-decrease], [data-product-preview]')) {
          return;
        }

        const productCard =
          event.target.closest(
            '[data-product-id]'
          );

        if (productCard) {

          const productId =
            productCard.dataset.productId;

          console.log(
            'Product selected:',
            productId
          );

          return;
        }

      }
    );


    const searchButton =
      document.getElementById(
        'search-button'
      );

    if (searchButton) {

      searchButton.addEventListener(
        'click',
        () => {

          const section =
            document.getElementById(
              'search-section'
            );

          if (!section) return;

          section.hidden =
            !section.hidden;

          if (!section.hidden) {
            const input = document.getElementById('search-input');
            input?.focus();
            if (input?.value.trim()) this.searchProducts(input.value);
          } else {
            this.hideSearchResults();
          }
        }
      );
    }


    const searchInput =
      document.getElementById(
        'search-input'
      );

    if (searchInput) {

      searchInput.addEventListener(
        'input',
        event => {

          this.searchProducts(event.target.value);

        }
      );
    }


   document
  .getElementById('cart-button')
  ?.addEventListener(
    'click',
    () => {

      if (
        typeof Cart !== 'undefined'
      ) {

        Cart.render();
        Cart.open();

      } else {

        console.error(
          '❌ Cart system not loaded'
        );

      }

    }
  );

    document
      .getElementById('account-button')
      ?.addEventListener(
        'click',
        () => {
          if (typeof Auth !== 'undefined') {
            Auth.goToCustomerPage();
          }
        }
      );
  },


  // =======================================================
  // CATEGORY FILTER
  // =======================================================

  filterByCategory(categoryId) {

    const category =
      this.categories.find(
        item =>
          String(item.id) ===
          String(categoryId)
      );

        const products = this.getProductsForCategory(categoryId, category);

    const title =
      document.getElementById(
        'products-title'
      );

    if (title) {

      title.textContent =
        category?.name ||
        'المنتجات';
    }

    this.renderProducts(products);

    document
      .querySelector('.products-section')
      ?.scrollIntoView({
        behavior: 'smooth'
      });
  },

  getProductsForCategory(categoryId, category = null) {
    const requestedId = String(categoryId ?? '').trim().toLowerCase();
    const requestedName = String(category?.name ?? '').trim().toLowerCase();

    return this.products.filter(product => {
      const productCategory = String(product.category ?? '').trim().toLowerCase();
      return productCategory === requestedId
        || (requestedName && productCategory === requestedName)
        || (requestedName && productCategory.replace(/\s+/g, ' ') === requestedName.replace(/\s+/g, ' '));
    });
  },


  // =======================================================
  // SEARCH
  // =======================================================

  searchProducts(value) {
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    const query = this.normalizeSearchText(value);
    if (!query) {
      this.hideSearchResults();
      return;
    }

    results.hidden = false;
    input.setAttribute('aria-expanded', 'true');

    if (!this.productsLoaded) {
      results.innerHTML = `<p class="search-results-message" role="status">${this.translate('searchingProducts', 'جاري تحميل الأصناف للبحث...')}</p>`;
      return;
    }

    if (this.productsLoadError) {
      results.innerHTML = `<p class="search-results-message" role="status">${this.translate('searchProductsError', 'تعذر تحميل الأصناف. يرجى المحاولة لاحقًا.')}</p>`;
      return;
    }

    const matches = this.products.filter(product => {
      const name = this.normalizeSearchText(product.name);
      const sku = this.normalizeSearchText(product.sku);
      return name.includes(query) || sku.includes(query);
    });

    if (matches.length === 0) {
      results.innerHTML = `<p class="search-results-message" role="status">${this.translate('noSearchResults', 'لا توجد أصناف مطابقة')}</p>`;
      return;
    }

    const relevance = product => {
      const name = this.normalizeSearchText(product.name);
      const sku = this.normalizeSearchText(product.sku);
      if (name === query || sku === query) return 0;
      if (name.startsWith(query) || sku.startsWith(query)) return 1;
      return 2;
    };

    matches.sort((first, second) => relevance(first) - relevance(second));

    const visibleMatches = matches.slice(0, 8);
    results.innerHTML = visibleMatches.map(product => {
      const image = product.image
        ? `<img src="${this.escape(product.image)}" alt="" loading="lazy">`
        : '<span aria-hidden="true">💊</span>';
      const price = (Number(product.price) || 0).toFixed(2);

      return `
        <button
          type="button"
          class="search-result"
          role="option"
          data-search-product-id="${this.escape(product.id)}"
        >
          <span class="search-result-image">${image}</span>
          <span class="search-result-copy">
            <strong>${this.escape(product.name || this.translate('product', 'الصنف'))}</strong>
            <small>${this.escape(product.sku || '')}</small>
          </span>
          <span class="search-result-price">${price} ${this.translate('currency', 'ج.م')}</span>
        </button>
      `;
    }).join('') + (
      matches.length > visibleMatches.length
        ? `<p class="search-results-message">${this.translate('searchMoreResults', 'اكتبي المزيد لتصفية النتائج ({shown} من {total})', { shown: visibleMatches.length, total: matches.length })}</p>`
        : ''
    );
  },

  normalizeSearchText(value) {
    return String(value || '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/[ؤ]/g, 'و')
      .replace(/[ئىي]/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  },

  hideSearchResults() {
    const results = document.getElementById('search-results');
    const input = document.getElementById('search-input');
    if (!results || !input) return;

    results.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  },


  // =======================================================
  // CART
  // =======================================================

  loadCart() {

    try {

      const saved =
        localStorage.getItem(
          'hamsa_cart'
        );

      this.cart =
        saved
          ? JSON.parse(saved)
          : [];

      if (!Array.isArray(this.cart)) {
        this.cart = [];
      }

    } catch {

      this.cart = [];
    }

    this.updateCartCount();
  },


  updateCartCount() {

    const count =
      document.getElementById(
        'cart-count'
      );

    if (!count) return;

    count.textContent =
      this.cart.reduce(
        (total, item) =>
          total +
          Number(item.quantity || 0),
        0
      );
  },


  // =======================================================
  // HELPERS
  // =======================================================

  updateYear() {

    const year =
      document.getElementById(
        'current-year'
      );

    if (year) {
      year.textContent =
        new Date().getFullYear();
    }
  },

  translate(key, fallback, values = {}) {
    let text = typeof I18n !== 'undefined' ? I18n.t(key) : fallback;
    Object.entries(values).forEach(([name, value]) => {
      text = text.replace(`{${name}}`, value);
    });
    return text;
  },


  showError(id, message) {

    const container =
      document.getElementById(id);

    if (!container) return;

    container.innerHTML = `
      <div class="error-state">
        ${this.escape(message)}
      </div>
    `;
  },


  escape(value) {

    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};


// =========================================================
// START APP
// =========================================================

document.addEventListener(
  'DOMContentLoaded',
  () => {
    App.init();
  }
);
