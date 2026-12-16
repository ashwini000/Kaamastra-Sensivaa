const categoryNames = ['All', 'Women', 'Men', 'Couples', 'LGBTQIA++'];
const previewCount = 4;
const productsContainer = document.querySelector('#products');
const filtersContainer = document.querySelector('.filters');
const expandButton = document.querySelector('#more');
const exploreLink = document.querySelector('#all-link');
const catalogueStatus = document.querySelector('#catalogue-status');

let products = [];
let selectedCategory = 'All';
let expanded = false;

function renderFilters() {
  filtersContainer.replaceChildren();
  for (const category of categoryNames) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = category;
    button.dataset.filter = category;
    button.classList.toggle('active', category === selectedCategory);
    button.setAttribute('aria-pressed', String(category === selectedCategory));
    filtersContainer.append(button);
  }
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'card';
  const link = document.createElement('a');
  link.className = 'product-link';
  link.href = product.url;
  link.setAttribute('aria-label', `${product.name}, SKU ${product.sku}. View on Kaamastra`);

  const artwork = document.createElement('div');
  artwork.className = 'product-art';
  const placeholder = document.createElement('span');
  placeholder.className = 'image-placeholder';
  placeholder.textContent = 'Image coming soon';
  artwork.append(placeholder);

  if (product.image) {
    const image = document.createElement('img');
    image.alt = product.name;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('load', () => { placeholder.hidden = true; });
    image.addEventListener('error', () => { image.remove(); });
    image.src = product.image;
    artwork.append(image);
  }

  const name = document.createElement('h3');
  name.textContent = product.name;
  const sku = document.createElement('p');
  sku.className = 'product-sku';
  sku.textContent = `SKU: ${product.sku}`;
  const callToAction = document.createElement('span');
  callToAction.className = 'product-cta';
  callToAction.textContent = 'View on Kaamastra ↗';
  link.append(artwork, name, sku, callToAction);
  card.append(link);
  return card;
}

function renderProducts() {
  const matchingProducts = products.filter(product =>
    selectedCategory === 'All' || product.categories.includes(selectedCategory)
  );
  const visibleProducts = expanded ? matchingProducts : matchingProducts.slice(0, previewCount);
  productsContainer.replaceChildren(...visibleProducts.map(createProductCard));
  expandButton.hidden = expanded || matchingProducts.length <= previewCount;
  expandButton.textContent = `View all ${matchingProducts.length} products ↓`;
  exploreLink.textContent = `Explore all ${matchingProducts.length} ↗`;
  catalogueStatus.textContent = `Showing ${visibleProducts.length} of ${matchingProducts.length} products`;
}

document.addEventListener('click', event => {
  const filter = event.target.closest('[data-filter], [data-nav]');
  if (filter) {
    selectedCategory = filter.dataset.filter || filter.dataset.nav;
    expanded = false;
    renderFilters();
    renderProducts();
  }
  if (event.target.closest('#more, #all-link')) {
    expanded = true;
    renderProducts();
  }
});

async function loadCatalogue() {
  try {
    const response = await fetch('products.json');
    if (!response.ok) throw new Error('Catalogue request failed');
    products = await response.json();
    products.sort((first, second) => first.order - second.order);
    renderFilters();
    renderProducts();
  } catch (error) {
    catalogueStatus.textContent = 'The collection could not load. Please refresh to try again.';
    expandButton.hidden = true;
    exploreLink.hidden = true;
  }
}

loadCatalogue();
