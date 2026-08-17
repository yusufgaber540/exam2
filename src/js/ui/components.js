import { StorageService } from '../state/appState.js';

export class UIController {
  static hideLoadingOverlay() {
    const overlay = document.getElementById('app-loading-overlay');
    if (overlay) {
      overlay.classList.add('opacity-0');
      setTimeout(() => (overlay.style.display = 'none'), 400);
    }
  }

  static showLoading(containerId = 'recipes-grid') {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="col-span-full flex items-center justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    `;
  }

  static renderCategories(categories) {
    const grid = document.getElementById('categories-grid');
    if (!grid || !categories.length) return;

    grid.innerHTML = categories.map(cat => `
      <div class="category-card p-3 bg-emerald-50/60 rounded-2xl cursor-pointer hover:shadow-sm transition-all flex items-center gap-3 border border-emerald-100" data-category="${cat.strCategory}">
        <div class="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
          <i class="fa-solid fa-utensils"></i>
        </div>
        <span class="font-bold text-gray-800 text-sm">${cat.strCategory}</span>
      </div>
    `).join('');
  }

  static renderRecipes(meals, containerId = 'recipes-grid') {
    const container = document.getElementById(containerId);
    const countEl = document.getElementById('recipes-count');
    if (!container) return;

    if (!meals || meals.length === 0) {
      if (countEl) countEl.textContent = `Showing 0 recipes`;
      container.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
          </div>
          <p class="text-gray-500 text-lg">No recipes found</p>
          <p class="text-gray-400 text-sm mt-2">Try searching for something else</p>
        </div>
      `;
      return;
    }

    if (countEl) countEl.textContent = `Showing ${meals.length} recipes`;

    container.innerHTML = meals.map(meal => `
      <div class="recipe-card bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col" data-meal-id="${meal.idMeal}">
        <div class="relative h-48 overflow-hidden">
          <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy" />
          <div class="absolute bottom-3 left-3 flex gap-1.5">
            ${meal.strCategory ? `<span class="px-2.5 py-1 bg-white/90 backdrop-blur-sm text-gray-800 text-[11px] font-semibold rounded-full shadow-sm">${meal.strCategory}</span>` : ''}
            ${meal.strArea ? `<span class="px-2.5 py-1 bg-emerald-500 text-white text-[11px] font-semibold rounded-full shadow-sm">${meal.strArea}</span>` : ''}
          </div>
        </div>
        <div class="p-4 flex flex-col justify-between flex-1">
          <div>
            <h3 class="text-base font-bold text-gray-900 mb-1 line-clamp-1">${meal.strMeal}</h3>
            <p class="text-xs text-gray-500 mb-4">Delicious recipe to try!</p>
          </div>
          <div class="flex items-center justify-between text-xs text-gray-500 font-medium pt-2 border-t border-gray-50">
            <span class="flex items-center gap-1.5 text-emerald-600 font-semibold">
              <i class="fa-solid fa-utensils"></i> ${meal.strCategory || 'General'}
            </span>
            <span class="flex items-center gap-1.5 text-sky-600 font-semibold">
              <i class="fa-solid fa-globe"></i> ${meal.strArea || 'Global'}
            </span>
          </div>
        </div>
      </div>
    `).join('');
  }

  static renderMealDetails(meal) {
    if (!meal) return;

    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ing && ing.trim()) {
        ingredients.push({ ingredient: ing, measure: measure || '' });
      }
    }

    let embedYoutubeUrl = '';
    if (meal.strYoutube) {
      const videoId = meal.strYoutube.split('v=')[1]?.split('&')[0];
      if (videoId) embedYoutubeUrl = `https://www.youtube.com/embed/${videoId}`;
    }

    const detailsSec = document.getElementById('meal-details');
    if (!detailsSec) return;

    const calories = 450 + (ingredients.length * 20);
    const protein = Math.round(calories * 0.25 / 4);
    const carbs = Math.round(calories * 0.50 / 4);
    const fat = Math.round(calories * 0.25 / 9);

    detailsSec.innerHTML = `
      <div class="max-w-7xl mx-auto p-4">
        <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
          <i class="fa-solid fa-arrow-left"></i><span>Back to Recipes</span>
        </button>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div class="relative h-80 md:h-96">
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
            <div class="absolute bottom-0 left-0 right-0 p-8">
              <div class="flex items-center gap-3 mb-3">
                <span class="px-3 py-1 bg-emerald-500 text-white text-xs font-semibold rounded-full">${meal.strCategory || 'Meal'}</span>
                <span class="px-3 py-1 bg-sky-500 text-white text-xs font-semibold rounded-full">${meal.strArea || 'Cuisine'}</span>
              </div>
              <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">${meal.strMeal}</h1>
              <div class="flex items-center gap-6 text-white/90 text-sm">
                <span class="flex items-center gap-2"><i class="fa-solid fa-clock"></i> 30 min</span>
                <span class="flex items-center gap-2"><i class="fa-solid fa-utensils"></i> 4 servings</span>
                <span class="flex items-center gap-2"><i class="fa-solid fa-fire"></i> ${calories} cal/serving</span>
              </div>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-3 mb-8">
          <button id="log-meal-btn" class="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all shadow-sm"
            data-title="${meal.strMeal}" data-cal="${calories}" data-protein="${protein}" data-carbs="${carbs}" data-fat="${fat}">
            <i class="fa-solid fa-clipboard-list"></i><span>Log This Meal</span>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div class="lg:col-span-2 space-y-8">
            <div class="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i class="fa-solid fa-list-check text-emerald-600"></i> Ingredients <span class="text-sm font-normal text-gray-500 ml-auto">${ingredients.length} items</span>
              </h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${ingredients.map(i => `
                  <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <input type="checkbox" class="w-4 h-4 text-emerald-600 rounded border-gray-300" />
                    <span class="text-gray-700 text-sm"><span class="font-semibold text-gray-900">${i.measure}</span> ${i.ingredient}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i class="fa-solid fa-shoe-prints text-emerald-600"></i> Instructions
              </h2>
              <div class="space-y-4">
                ${meal.strInstructions ? meal.strInstructions.split('\r\n').filter(p => p.trim()).map((step, idx) => `
                  <div class="flex gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">${idx + 1}</div>
                    <p class="text-gray-700 text-sm leading-relaxed pt-1">${step}</p>
                  </div>
                `).join('') : ''}
              </div>
            </div>

            ${embedYoutubeUrl ? `
            <div class="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-video text-red-500"></i> Video Tutorial</h2>
              <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                <iframe src="${embedYoutubeUrl}" class="absolute inset-0 w-full h-full" frameborder="0" allowfullscreen></iframe>
              </div>
            </div>` : ''}
          </div>

          <div>
            <div class="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-chart-pie text-emerald-600"></i> Nutrition Facts</h2>
              <div class="text-center py-4 mb-4 bg-emerald-50 rounded-xl">
                <p class="text-xs text-gray-500 mb-1">Calories per serving</p>
                <p class="text-3xl font-bold text-emerald-600">${calories}</p>
              </div>
              <div class="space-y-3 text-sm">
                <div class="flex items-center justify-between"><span class="text-gray-600">Protein</span><span class="font-bold text-gray-900">${protein}g</span></div>
                <div class="flex items-center justify-between"><span class="text-gray-600">Carbs</span><span class="font-bold text-gray-900">${carbs}g</span></div>
                <div class="flex items-center justify-between"><span class="text-gray-600">Fat</span><span class="font-bold text-gray-900">${fat}g</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  static renderProducts(products) {
    const grid = document.getElementById('products-grid');
    const count = document.getElementById('products-count');
    if (!grid) return;

    if (count) count.textContent = `Found ${products.length} products`;

    if (!products || products.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
          </div>
          <p class="text-gray-500 text-lg">No products found</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = products.map(prod => {
      const nutriScore = (prod.nutriscore_grade || 'c').toUpperCase();
      const name = prod.product_name || 'Unknown Product';
      const brand = prod.brands || 'Generic';
      const img = prod.image_front_small_url || prod.image_url || 'https://via.placeholder.com/150';
      const nutriments = prod.nutriments || {};

      const cal = Math.round(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || 0);
      const protein = Math.round(nutriments.proteins_100g || 0);
      const carbs = Math.round(nutriments.carbohydrates_100g || 0);
      const fat = Math.round(nutriments.fat_100g || 0);

      return `
        <div class="product-card bg-white border border-gray-100 rounded-xl overflow-hidden p-4 flex flex-col justify-between hover:shadow-md transition-all" data-grade="${nutriScore.toLowerCase()}">
          <div>
            <div class="relative h-32 bg-gray-50 flex items-center justify-center rounded-lg mb-3 overflow-hidden">
              <img class="w-full h-full object-contain p-2" src="${img}" alt="${name}" />
              <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">Score ${nutriScore}</span>
            </div>
            <p class="text-xs text-emerald-600 font-semibold mb-0.5">${brand}</p>
            <h3 class="font-bold text-gray-900 text-sm mb-1 line-clamp-1">${name}</h3>
            <p class="text-xs text-gray-500 mb-3"><i class="fa-solid fa-fire mr-1 text-amber-500"></i>${cal} kcal / 100g</p>
          </div>
          <button class="add-product-log-btn w-full py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition-all"
            data-title="${name}" data-cal="${cal}" data-protein="${protein}" data-carbs="${carbs}" data-fat="${fat}">
            <i class="fa-solid fa-plus mr-1"></i>Log Product
          </button>
        </div>
      `;
    }).join('');
  }

  static renderFoodLog() {
    const list = document.getElementById('logged-items-list');
    const clearBtn = document.getElementById('clear-foodlog');
    const logs = StorageService.getLogs();

    if (!list) return;

    if (logs.length === 0) {
      list.innerHTML = `
        <div class="text-center py-8 text-gray-500">
          <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
          <p class="font-medium">No meals logged today</p>
        </div>`;
      if (clearBtn) clearBtn.style.display = 'none';
      this.updateNutritionalGoals(0, 0, 0, 0);
      return;
    }

    if (clearBtn) clearBtn.style.display = 'inline-block';

    let cal = 0, p = 0, c = 0, f = 0;
    list.innerHTML = logs.map(item => {
      cal += Number(item.cal);
      p += Number(item.protein);
      c += Number(item.carbs);
      f += Number(item.fat);

      return `
        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
          <div class="flex items-center gap-3">
            <i class="fa-solid fa-circle-check text-emerald-600 text-lg"></i>
            <div>
              <p class="font-semibold text-gray-900 text-sm">${item.title}</p>
              <p class="text-xs text-gray-500">${item.protein}g P | ${item.carbs}g C | ${item.fat}g F</p>
            </div>
          </div>
          <span class="font-bold text-sm text-emerald-600">${item.cal} kcal</span>
        </div>
      `;
    }).join('');

    this.updateNutritionalGoals(cal, p, c, f);
  }

  static updateNutritionalGoals(cal, protein, carbs, fat) {
    const goals = { calories: 2000, protein: 50, carbs: 250, fat: 65 };
    const containers = document.querySelectorAll('#foodlog-today-section .grid > div');
    if (containers.length < 4) return;

    const calcPerc = (v, m) => Math.min(Math.round((v / m) * 100), 100);

    containers[0].querySelector('.text-gray-500').textContent = `${cal} / ${goals.calories} kcal`;
    containers[0].querySelector('.bg-emerald-500').style.width = `${calcPerc(cal, goals.calories)}%`;

    containers[1].querySelector('.text-gray-500').textContent = `${protein} / ${goals.protein} g`;
    containers[1].querySelector('.bg-blue-500').style.width = `${calcPerc(protein, goals.protein)}%`;

    containers[2].querySelector('.text-gray-500').textContent = `${carbs} / ${goals.carbs} g`;
    containers[2].querySelector('.bg-amber-500').style.width = `${calcPerc(carbs, goals.carbs)}%`;

    containers[3].querySelector('.text-gray-500').textContent = `${fat} / ${goals.fat} g`;
    containers[3].querySelector('.bg-purple-500').style.width = `${calcPerc(fat, goals.fat)}%`;
  }
}