export class ApiService {
  static MEALDB_BASE = 'https://www.themealdb.com/api/json/v1/1';
  static OFF_BASE = 'https://world.openfoodfacts.org';

  static async getCategories() {
    try {
      const res = await fetch(`${this.MEALDB_BASE}/categories.php`);
      const data = await res.json();
      return data.categories || [];
    } catch (err) {
      console.error('Error fetching categories:', err);
      return [];
    }
  }

  static async getRecipes(query = '') {
    try {
      const endpoint = query ? `search.php?s=${encodeURIComponent(query)}` : 'search.php?s=';
      const res = await fetch(`${this.MEALDB_BASE}/${endpoint}`);
      const data = await res.json();
      return data.meals || [];
    } catch (err) {
      console.error('Error fetching recipes:', err);
      return [];
    }
  }

  static async getRecipesByCategory(category) {
    try {
      const res = await fetch(`${this.MEALDB_BASE}/filter.php?c=${encodeURIComponent(category)}`);
      const data = await res.json();
      return data.meals || [];
    } catch (err) {
      console.error('Error fetching category meals:', err);
      return [];
    }
  }

  static async getRecipesByArea(area) {
    try {
      const res = await fetch(`${this.MEALDB_BASE}/filter.php?a=${encodeURIComponent(area)}`);
      const data = await res.json();
      return data.meals || [];
    } catch (err) {
      console.error('Error fetching area meals:', err);
      return [];
    }
  }

  static async getMealDetails(id) {
    try {
      const res = await fetch(`${this.MEALDB_BASE}/lookup.php?i=${id}`);
      const data = await res.json();
      return data.meals ? data.meals[0] : null;
    } catch (err) {
      console.error('Error fetching meal details:', err);
      return null;
    }
  }

  static async searchProducts(query) {
    try {
      const res = await fetch(
        `${this.OFF_BASE}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=12`
      );
      const data = await res.json();
      return data.products || [];
    } catch (err) {
      console.error('Error searching products:', err);
      return [];
    }
  }

  static async getProductByBarcode(barcode) {
    try {
      const res = await fetch(`${this.OFF_BASE}/api/v0/product/${barcode}.json`);
      const data = await res.json();
      return data.status === 1 ? data.product : null;
    } catch (err) {
      console.error('Error fetching barcode product:', err);
      return null;
    }
  }
}