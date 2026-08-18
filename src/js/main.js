import { ApiService } from './api/mealdb.js';
import { StorageService } from './state/appState.js';
import { UIController } from './ui/components.js';

class NutriPlanApp {
  constructor() {
    this.currentMeal = null;
    this.currentServings = 1;
    this.baseNutrition = { calories: 538, protein: 28, carbs: 50, fat: 33 };

    this.initSidebar();
    this.initRouter();
    this.initRecipeEvents();
    this.initViewToggle();
    this.initProductEvents();
    this.initLogEvents();
    this.initModalEvents();

    UIController.hideLoadingOverlay();
    this.loadInitialData();
  }

  initRouter() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }

  handleRoute() {
    const hash = window.location.hash.replace('#', '') || 'meals';
    this.switchTab(hash);
  }

  switchTab(tabName) {
    const sections = ['search-filters-section', 'meal-categories-section', 'all-recipes-section', 'meal-details', 'products-section', 'foodlog-section'];
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    if (tabName === 'meals') {
      document.getElementById('search-filters-section').style.display = 'block';
      document.getElementById('meal-categories-section').style.display = 'block';
      document.getElementById('all-recipes-section').style.display = 'block';
    } else if (tabName === 'product-scanner' || tabName === 'products') {
      document.getElementById('products-section').style.display = 'block';
    } else if (tabName === 'foodlog') {
      document.getElementById('foodlog-section').style.display = 'block';
      UIController.renderFoodLog();
    } else if (tabName.startsWith('meal-')) {
      document.getElementById('meal-details').style.display = 'block';
    }

    this.updateActiveNavUI(tabName);
  }

  updateActiveNavUI(tabName) {
    const navLinks = document.querySelectorAll('#sidebar nav a');
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if ((tabName === 'meals' && href?.includes('meals')) ||
          (tabName === 'foodlog' && href?.includes('foodlog')) ||
          (tabName.includes('product') && href?.includes('product'))) {
        link.className = 'nav-link flex items-center gap-3 px-3 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl transition-all font-semibold text-sm';
      } else {
        link.className = 'nav-link flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-xl transition-all font-medium text-sm';
      }
    });
  }

  async loadInitialData() {
    UIController.showLoading();
    const [categories, meals] = await Promise.all([
      ApiService.getCategories(),
      ApiService.getRecipes()
    ]);
    UIController.renderCategories(categories);
    UIController.renderRecipes(meals);
  }

  initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const menuBtn = document.getElementById('header-menu-btn');
    const closeBtn = document.getElementById('sidebar-close-btn');

    const toggle = (show) => {
      if (show) {
        sidebar?.classList.remove('-translate-x-full');
        overlay?.classList.remove('hidden');
      } else {
        sidebar?.classList.add('-translate-x-full');
        overlay?.classList.add('hidden');
      }
    };

    menuBtn?.addEventListener('click', () => toggle(true));
    closeBtn?.addEventListener('click', () => toggle(false));
    overlay?.addEventListener('click', () => toggle(false));

    document.querySelectorAll('#sidebar nav a').forEach((link, idx) => {
      const routes = ['#meals', '#product-scanner', '#foodlog'];
      link.setAttribute('href', routes[idx] || '#meals');
    });
  }

  initViewToggle() {
    const gridViewBtn = document.getElementById('grid-view-btn');
    const listViewBtn = document.getElementById('list-view-btn');
    const recipesGrid = document.getElementById('recipes-grid');

    if (!gridViewBtn || !listViewBtn || !recipesGrid) return;

    // Grid View
    gridViewBtn.addEventListener('click', () => {
      gridViewBtn.className = 'px-3 py-1.5 bg-white rounded-md shadow-sm';
      const gridIcon = gridViewBtn.querySelector('i');
      if (gridIcon) gridIcon.className = 'fa-solid fa-table-cells text-gray-700';

      listViewBtn.className = 'px-3 py-1.5';
      const listIcon = listViewBtn.querySelector('i');
      if (listIcon) listIcon.className = 'fa-solid fa-list text-gray-500';

      recipesGrid.className = 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5';

      const cards = recipesGrid.querySelectorAll('.recipe-card');
      cards.forEach(card => {
        card.className = 'recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-col';
        const imgContainer = card.querySelector('.relative');
        if (imgContainer) {
          imgContainer.className = 'relative h-48 w-full overflow-hidden shrink-0';
        }
      });
    });

    // List View
    listViewBtn.addEventListener('click', () => {
      listViewBtn.className = 'px-3 py-1.5 bg-white rounded-md shadow-sm';
      const listIcon = listViewBtn.querySelector('i');
      if (listIcon) listIcon.className = 'fa-solid fa-list text-gray-700';

      gridViewBtn.className = 'px-3 py-1.5';
      const gridIcon = gridViewBtn.querySelector('i');
      if (gridIcon) gridIcon.className = 'fa-solid fa-table-cells text-gray-500';

      recipesGrid.className = 'grid grid-cols-1 lg:grid-cols-2 gap-5';

      const cards = recipesGrid.querySelectorAll('.recipe-card');
      cards.forEach(card => {
        card.className = 'recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-row items-center h-40';
        const imgContainer = card.querySelector('.relative');
        if (imgContainer) {
          imgContainer.className = 'relative h-full w-44 shrink-0 overflow-hidden';
        }
      });
    });
  }

  initRecipeEvents() {
    const searchInput = document.getElementById('search-input');
    const recipesGrid = document.getElementById('recipes-grid');

    searchInput?.addEventListener('input', async (e) => {
      const query = e.target.value.trim();
      UIController.showLoading();
      const meals = await ApiService.getRecipes(query);
      UIController.renderRecipes(meals);
    });

    document.querySelectorAll('#search-filters-section button').forEach(btn => {
      btn.addEventListener('click', async () => {
        const text = btn.textContent.trim();
        UIController.showLoading();
        let meals = [];
        if (text === 'All Recipes') {
          meals = await ApiService.getRecipes();
        } else if (text === 'Egyptain' || text === 'Egyptian') {
          meals = await ApiService.getRecipesByArea('Egyptian');
        }
        UIController.renderRecipes(meals);
      });
    });

    document.addEventListener('click', async (e) => {
      const card = e.target.closest('.category-card');
      if (card) {
        const category = card.dataset.category;
        UIController.showLoading();
        const meals = await ApiService.getRecipesByCategory(category);
        UIController.renderRecipes(meals);
      }
    });

    recipesGrid?.addEventListener('click', async (e) => {
      const logBtn = e.target.closest('.log-meal-btn, [id*="log-meal"]');
      const card = e.target.closest('.recipe-card');

      if (logBtn && card) {
        e.stopPropagation();
        const id = card.dataset.mealId;
        const meal = await ApiService.getMealDetails(id);
        if (meal) {
          this.currentMeal = meal;
          this.openLogMealModal(meal);
        }
        return;
      }

      if (card) {
        const id = card.dataset.mealId;
        const meal = await ApiService.getMealDetails(id);
        if (meal) {
          this.currentMeal = meal;
          UIController.renderMealDetails(meal);
          window.location.hash = `meal-${id}`;
        }
      }
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('#back-to-meals-btn')) {
        window.location.hash = '#meals';
      }
    });
  }

  initProductEvents() {
    const searchBtn = document.getElementById('search-product-btn');
    const lookupBtn = document.getElementById('lookup-barcode-btn');
    const nameInput = document.getElementById('product-search-input');
    const codeInput = document.getElementById('barcode-input');

    const handleProductSearch = async () => {
      const q = nameInput?.value.trim();
      if (!q) return;

      if (searchBtn) searchBtn.disabled = true;

      try {
        UIController.showLoading('products-grid');
        const products = await ApiService.searchProducts(q);
        UIController.renderProducts(products);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        if (searchBtn) searchBtn.disabled = false;
      }
    };

    const handleBarcodeLookup = async () => {
      const code = codeInput?.value.trim();
      if (!code) return;

      if (lookupBtn) lookupBtn.disabled = true;

      try {
        UIController.showLoading('products-grid');
        const product = await ApiService.getProductByBarcode(code);
        UIController.renderProducts(product ? [product] : []);
      } catch (error) {
        console.error('Error fetching barcode:', error);
      } finally {
        if (lookupBtn) lookupBtn.disabled = false;
      }
    };

    searchBtn?.addEventListener('click', handleProductSearch);
    lookupBtn?.addEventListener('click', handleBarcodeLookup);

    nameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleProductSearch();
      }
    });

    codeInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleBarcodeLookup();
      }
    });
  }

  initLogEvents() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('#log-meal-btn');
      if (btn) {
        if (this.currentMeal) {
          this.openLogMealModal(this.currentMeal);
        } else {
          const item = {
            title: btn.dataset.title || 'Meal',
            cal: Number(btn.dataset.cal || 500),
            protein: Number(btn.dataset.protein || 30),
            carbs: Number(btn.dataset.carbs || 50),
            fat: Number(btn.dataset.fat || 15)
          };
          this.openLogMealModal({ strMeal: item.title, strMealThumb: '', nutrition: item });
        }
      }
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.add-product-log-btn');
      if (btn) {
        const item = {
          title: btn.dataset.title || 'Product',
          cal: Number(btn.dataset.cal || 0),
          protein: Number(btn.dataset.protein || 0),
          carbs: Number(btn.dataset.carbs || 0),
          fat: Number(btn.dataset.fat || 0)
        };
        StorageService.addLogItem(item);
        if (typeof Swal !== 'undefined') {
          Swal.fire({
            icon: 'success',
            title: 'Product Logged!',
            text: `${item.title} added to your daily log.`,
            timer: 1800,
            showConfirmButton: false
          });
        }
      }
    });

    const clearBtn = document.getElementById('clear-foodlog');
    clearBtn?.addEventListener('click', () => {
      StorageService.clearLogs();
      UIController.renderFoodLog();
    });
  }

  openLogMealModal(meal) {
    const modal = document.getElementById('log-meal-modal');
    const modalContent = document.getElementById('log-meal-modal-content');
    const modalImg = document.getElementById('modal-meal-img');
    const modalName = document.getElementById('modal-meal-name');
    const servingsInput = document.getElementById('modal-servings-input');

    if (!modal) return;

    this.currentMeal = meal;
    this.currentServings = 1;
    if (servingsInput) servingsInput.value = this.currentServings;

    if (modalImg) modalImg.src = meal.strMealThumb || '';
    if (modalName) modalName.textContent = meal.strMeal || meal.title || 'Meal';

    this.updateModalNutritionUI();

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
      modalContent?.classList.remove('scale-95', 'opacity-0');
      modalContent?.classList.add('scale-100', 'opacity-100');
    }, 10);
  }

  closeLogMealModal() {
    const modal = document.getElementById('log-meal-modal');
    const modalContent = document.getElementById('log-meal-modal-content');

    if (!modal) return;
    modalContent?.classList.remove('scale-100', 'opacity-100');
    modalContent?.classList.add('scale-95', 'opacity-0');

    setTimeout(() => {
      modal.classList.remove('flex');
      modal.classList.add('hidden');
    }, 200);
  }

  updateModalNutritionUI() {
    const calEl = document.getElementById('modal-calories');
    const proEl = document.getElementById('modal-protein');
    const carbEl = document.getElementById('modal-carbs');
    const fatEl = document.getElementById('modal-fat');

    if (calEl) calEl.textContent = this.baseNutrition.calories * this.currentServings;
    if (proEl) proEl.textContent = `${this.baseNutrition.protein * this.currentServings}g`;
    if (carbEl) carbEl.textContent = `${this.baseNutrition.carbs * this.currentServings}g`;
    if (fatEl) fatEl.textContent = `${this.baseNutrition.fat * this.currentServings}g`;
  }

  initModalEvents() {
    const plusBtn = document.getElementById('modal-plus-btn');
    const minusBtn = document.getElementById('modal-minus-btn');
    const servingsInput = document.getElementById('modal-servings-input');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const confirmLogBtn = document.getElementById('modal-confirm-log-btn');
    const modal = document.getElementById('log-meal-modal');

    plusBtn?.addEventListener('click', () => {
      this.currentServings++;
      if (servingsInput) servingsInput.value = this.currentServings;
      this.updateModalNutritionUI();
    });

    minusBtn?.addEventListener('click', () => {
      if (this.currentServings > 1) {
        this.currentServings--;
        if (servingsInput) servingsInput.value = this.currentServings;
        this.updateModalNutritionUI();
      }
    });

    servingsInput?.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      this.currentServings = isNaN(val) || val < 1 ? 1 : val;
      this.updateModalNutritionUI();
    });

    cancelBtn?.addEventListener('click', () => this.closeLogMealModal());

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) this.closeLogMealModal();
    });

    confirmLogBtn?.addEventListener('click', () => {
      if (this.currentMeal) {
        const item = {
          title: `${this.currentMeal.strMeal || 'Meal'} (${this.currentServings} serving${this.currentServings > 1 ? 's' : ''})`,
          cal: this.baseNutrition.calories * this.currentServings,
          protein: this.baseNutrition.protein * this.currentServings,
          carbs: this.baseNutrition.carbs * this.currentServings,
          fat: this.baseNutrition.fat * this.currentServings
        };

        StorageService.addLogItem(item);
        this.closeLogMealModal();

        if (typeof Swal !== 'undefined') {
          Swal.fire({
            icon: 'success',
            title: 'Added to Food Log!',
            text: `${item.title} logged successfully.`,
            timer: 1800,
            showConfirmButton: false
          });
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new NutriPlanApp();
});