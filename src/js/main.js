const baseUrl = "https://nutriplan-api.vercel.app/api";
const recipesGrid = document.getElementById("recipes-grid");
const recipesCount = document.getElementById("recipes-count");
const categoriesGrid = document.getElementById("categories-grid");
const searchInput = document.getElementById("search-input");
const productsSection = document.getElementById("products-section");
const productsGrid = document.getElementById("products-grid");
const productsCount = document.getElementById("products-count");
const productSearchInput = document.getElementById("product-search-input");
const searchProductButton = document.getElementById("search-product-btn");
const barcodeInput = document.getElementById("barcode-input");
const lookupBarcodeButton = document.getElementById("lookup-barcode-btn");
let recipes = [];
let currentView = "grid";
let products = [];
let currentProductPage = 1;
let currentProductCategory = "";
let currentNutriGrade = "";

// =====================================================
// LOG MEAL MODAL STATE
// =====================================================

let currentLogMeal = null;
let currentLogServings = 1;


async function getData(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Request failed");
  }

  return await response.json();
}

function getDescription(instructions) {
  if (!instructions) {
    return "Delicious recipe to try!";
  }

  const text = Array.isArray(instructions)
    ? instructions.join(" ")
    : instructions;

  const words = text.split(" ");

  if (words.length > 20) {
    return words.slice(0, 20).join(" ") + "...";
  }

  return text;
}

async function getRecipes(search = "chicken") {
  try {
    const data = await getData(
      `${baseUrl}/meals/search?q=${search}&page=&limit=25`,
    );

    recipes = data.results || [];

    renderRecipes(recipes);
  } catch (error) {
    showError("Unable to load recipes.");
  }
}

async function getRecipesByCategory(category) {
  try {
    const data = await getData(
      `${baseUrl}/meals/filter?category=${category}&page=&limit=25`,
    );

    recipes = data.results || [];

    renderRecipes(recipes);
  } catch (error) {
    showError("Unable to load this category.");
  }
}

async function getRecipesByCuisine(area) {
  try {
    const data = await getData(
      `${baseUrl}/meals/filter?area=${area}&page=&limit=25`,
    );

    recipes = data.results || [];

    renderRecipes(recipes);
  } catch (error) {
    showError("Unable to load this cuisine.");
  }
}

function renderRecipes(items) {
  recipesGrid.innerHTML = "";

  recipesCount.textContent = `Showing ${items.length} recipes`;

  if (!items.length) {
    recipesGrid.innerHTML = `
      <div class="col-span-full text-center py-16 text-gray-400">

        <i class="fa-solid fa-magnifying-glass text-4xl mb-3"></i>

        <p>No recipes found</p>

      </div>
    `;

    return;
  }

  items.forEach((recipe) => {
    const description = getDescription(recipe.instructions);

    // =================================
    // LIST VIEW
    // =================================

    if (currentView === "list") {
      recipesGrid.innerHTML += `
        <div 
          class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex h-44"
          data-meal-id="${recipe.id}"
        >

          <div class="relative w-48 shrink-0 overflow-hidden">

            <img 
              class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              src="${recipe.thumbnail}"
              alt="${recipe.name}"
              loading="lazy"
            />

          </div>


          <div class="p-4 flex-1 flex flex-col justify-between">

            <div>

              <h3 
                class="text-base font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors line-clamp-1"
              >
                ${recipe.name}
              </h3>


              <p 
                class="text-xs text-gray-600 line-clamp-3"
              >
                ${description}
              </p>

            </div>


            <div class="flex items-center justify-between text-xs">

              <span class="font-semibold text-gray-900">

                <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>

                ${recipe.category || "Unknown"}

              </span>


              <span class="font-semibold text-gray-500">

                <i class="fa-solid fa-globe text-blue-500 mr-1"></i>

                ${recipe.area || "International"}

              </span>

            </div>

          </div>

        </div>
      `;
    }

    // =================================
    // GRID VIEW
    // =================================
    else {
      recipesGrid.innerHTML += `
        <div 
          class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
          data-meal-id="${recipe.id}"
        >

          <div class="relative h-48 overflow-hidden">

            <img 
              class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              src="${recipe.thumbnail}"
              alt="${recipe.name}"
              loading="lazy"
            />


            <div class="absolute bottom-3 left-3 flex gap-2">

              <span 
                class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
              >

                <i class="fa-solid fa-tag text-emerald-600 mr-1"></i>

                ${recipe.category || "Unknown"}

              </span>


              <span 
                class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
              >

                <i class="fa-solid fa-globe text-blue-500 mr-1"></i>

                ${recipe.area || "International"}

              </span>

            </div>

          </div>


          <div class="p-4">

            <h3 
              class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
            >
              ${recipe.name}
            </h3>


            <p class="text-xs text-gray-600 mb-3 line-clamp-2">

              ${description}

            </p>


            <div class="flex items-center justify-between text-xs">

              <span class="font-semibold text-gray-900">

                <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>

                ${recipe.category || "Unknown"}

              </span>


              <span class="font-semibold text-gray-500">

                <i class="fa-solid fa-globe text-blue-500 mr-1"></i>

                ${recipe.area || "International"}

              </span>

            </div>

          </div>

        </div>
      `;
    }
  });
}

function setupMealCategories() {
  if (!categoriesGrid) {
    return;
  }

  const categoryCards = categoriesGrid.querySelectorAll(".category-card");

  categoryCards.forEach((card) => {
    card.addEventListener("click", () => {
      const category = card.dataset.category;

      if (!category) {
        return;
      }

      categoryCards.forEach((item) => {
        item.classList.remove(
          "border-emerald-500",
          "bg-emerald-50",
          "shadow-md",
        );
      });

      card.classList.add("border-emerald-500", "bg-emerald-50", "shadow-md");

      getRecipesByCategory(category);
    });
  });
}

async function getCuisines() {
  try {
    const data = await getData(`${baseUrl}/meals/areas`);

    if (!data) {
      return;
    }

    const areas = data.results || data.areas || data;

    setupCuisineButtons(areas);
  } catch (error) {
    showError("Unable to load cuisines.");
  }
}

function setupCuisineButtons(areas) {
  const cuisineNames = areas.map((area) => {
    if (typeof area === "string") {
      return area;
    }

    return area.name;
  });

  const allButtons = document.querySelectorAll("button");

  const cuisineButtons = [];

  allButtons.forEach((button) => {
    const buttonText = button.textContent.trim();

    if (buttonText === "All Cuisines" || cuisineNames.includes(buttonText)) {
      cuisineButtons.push(button);
    }
  });

  const originalClasses = new Map();

  cuisineButtons.forEach((button) => {
    originalClasses.set(button, button.className);
  });

  cuisineButtons.forEach((button) => {
    button.addEventListener("click", () => {
      cuisineButtons.forEach((item) => {
        item.className = originalClasses.get(item);
      });

      button.classList.add("bg-emerald-500", "text-white");

      const cuisine = button.textContent.trim();

      if (cuisine === "All Cuisines") {
        getRecipes();

        return;
      }

      getRecipesByCuisine(cuisine);
    });
  });
}

function setupSearch() {
  if (!searchInput) {
    return;
  }

  let timer;

  searchInput.addEventListener("input", () => {
    clearTimeout(timer);

    const value = searchInput.value.trim();

    timer = setTimeout(() => {
      if (value) {
        getRecipes(value);
      } else {
        getRecipes();
      }
    }, 400);
  });
}

function setupViewToggle() {
  const gridButton = document.getElementById("grid-view-btn");

  const listButton = document.getElementById("list-view-btn");

  if (gridButton) {
    gridButton.addEventListener("click", () => {
      currentView = "grid";

      recipesGrid.classList.remove("grid-cols-1", "grid-cols-2");

      recipesGrid.classList.add("grid-cols-4");

      gridButton.classList.add("bg-white", "rounded-md", "shadow-sm");

      if (listButton) {
        listButton.classList.remove("bg-white", "rounded-md", "shadow-sm");
      }

      renderRecipes(recipes);
    });
  }

  if (listButton) {
    listButton.addEventListener("click", () => {
      currentView = "list";

      recipesGrid.classList.remove("grid-cols-4", "grid-cols-1");

      recipesGrid.classList.add("grid-cols-2");

      listButton.classList.add("bg-white", "rounded-md", "shadow-sm");

      if (gridButton) {
        gridButton.classList.remove("bg-white", "rounded-md", "shadow-sm");
      }

      renderRecipes(recipes);
    });
  }
}

async function getRecipeDetails(mealId) {
  try {
    const data = await getData(`${baseUrl}/meals/${mealId}`);

    const meal = data.result || data.results?.[0] || data;

    if (!meal) {
      throw new Error("Recipe not found");
    }

    renderRecipeDetails(meal);

    showRecipeDetails();
  } catch (error) {
    console.error(error);

    showError("Unable to load recipe details.");
  }
}

function showRecipeDetails() {
  const mealSections = [
    document.getElementById("search-filters-section"),
    document.getElementById("meal-categories-section"),
    document.getElementById("all-recipes-section"),
  ];

  const mealDetails = document.getElementById("meal-details");

  mealSections.forEach((section) => {
    if (section) {
      section.style.display = "none";
    }
  });

  if (mealDetails) {
    mealDetails.style.display = "block";
  }

  const headerTitle = document.querySelector("#header h1");

  const headerText = document.querySelector("#header p");

  if (headerTitle) {
    headerTitle.textContent = "Recipe Details";
  }

  if (headerText) {
    headerText.textContent = "Learn how to prepare your meal";
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function renderRecipeDetails(meal) {
  const section = document.getElementById("meal-details");

  if (!section) {
    return;
  }

  const heroImage = section.querySelector("img");

  const heroTitle = section.querySelector("h2");

  const heroTags = section.querySelector(
    ".absolute.bottom-0 .flex.items-center.gap-6",
  );

  if (heroImage) {
    heroImage.src = meal.thumbnail;

    heroImage.alt = meal.name;
  }

  if (heroTitle) {
    heroTitle.textContent = meal.name;
  }

  if (heroTags) {
    heroTags.innerHTML = `

      <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">
        ${meal.category || "Meal"}
      </span>

      <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">
        ${meal.area || "International"}
      </span>

      ${(meal.tags || [])
        .slice(0, 1)
        .map(
          (tag) => `
          <span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">
            ${tag}
          </span>
        `,
        )
        .join("")}

    `;
  }

  const ingredientGrid = section.querySelector(
    ".lg\\:col-span-2 > div:first-child .grid",
  );

  if (ingredientGrid) {
    ingredientGrid.innerHTML = "";

    (meal.ingredients || []).forEach((item) => {
      ingredientGrid.innerHTML += `

        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">

          <input
            type="checkbox"
            class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
          />

          <span class="text-gray-700">

            <span class="font-medium text-gray-900">
              ${item.measure || ""}
            </span>

            ${item.ingredient || ""}

          </span>

        </div>

      `;
    });
  }

  const instructions = section.querySelector(
    ".lg\\:col-span-2 > div:nth-child(2) .space-y-4",
  );

  if (instructions) {
    instructions.innerHTML = "";

    (meal.instructions || []).forEach((step, index) => {
      instructions.innerHTML += `

        <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">

          <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">

            ${index + 1}

          </div>

          <p class="text-gray-700 leading-relaxed pt-2">
            ${step}
          </p>

        </div>

      `;
    });
  }

  const video = section.querySelector("iframe");

  if (video) {
    if (meal.youtube) {
      let videoId = "";

      if (meal.youtube.includes("v=")) {
        videoId = meal.youtube.split("v=")[1];
      } else if (meal.youtube.includes("youtu.be/")) {
        videoId = meal.youtube.split("youtu.be/")[1];
      }

      if (videoId) {
        videoId = videoId.split("&")[0];

        videoId = videoId.split("?")[0];

        video.src = `https://www.youtube.com/embed/${videoId}`;
      }
    } else {
      video.src = "";
    }
  }

  renderNutritionFacts(meal);
}

function renderNutritionFacts(meal) {
  const container = document.getElementById("nutrition-facts-container");

  if (!container) {
    return;
  }

  const nutrition = meal.nutrition || {};

  const calories = Number(nutrition.calories || meal.calories || 0);

  const protein = Number(nutrition.protein || meal.protein || 0);

  const carbs = Number(nutrition.carbs || meal.carbs || 0);

  const fat = Number(nutrition.fat || meal.fat || 0);

  const fiber = Number(nutrition.fiber || meal.fiber || 0);

  const sugar = Number(nutrition.sugar || meal.sugar || 0);

  const servings = Number(meal.servings || 4);

  container.innerHTML = `

    <p class="text-sm text-gray-500 mb-4">
      Per serving
    </p>


    <div class="text-center py-4 mb-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl">

      <p class="text-sm text-gray-600">
        Calories per serving
      </p>

      <p class="text-4xl font-bold text-emerald-600">
        ${calories}
      </p>

      <p class="text-xs text-gray-500 mt-1">
        Total: ${calories * servings} cal
      </p>

    </div>


    <div class="space-y-4">

      <div class="flex items-center justify-between">

        <div class="flex items-center gap-2">

          <div class="w-3 h-3 rounded-full bg-emerald-500"></div>

          <span class="text-gray-700">
            Protein
          </span>

        </div>

        <span class="font-bold text-gray-900">
          ${protein}g
        </span>

      </div>


      <div class="w-full bg-gray-100 rounded-full h-2">

        <div
          class="bg-emerald-500 h-2 rounded-full"
          style="width: ${Math.min((protein / 50) * 100, 100)}%"
        ></div>

      </div>


      <div class="flex items-center justify-between">

        <div class="flex items-center gap-2">

          <div class="w-3 h-3 rounded-full bg-blue-500"></div>

          <span class="text-gray-700">
            Carbs
          </span>

        </div>

        <span class="font-bold text-gray-900">
          ${carbs}g
        </span>

      </div>


      <div class="w-full bg-gray-100 rounded-full h-2">

        <div
          class="bg-blue-500 h-2 rounded-full"
          style="width: ${Math.min((carbs / 250) * 100, 100)}%"
        ></div>

      </div>


      <div class="flex items-center justify-between">

        <div class="flex items-center gap-2">

          <div class="w-3 h-3 rounded-full bg-purple-500"></div>

          <span class="text-gray-700">
            Fat
          </span>

        </div>

        <span class="font-bold text-gray-900">
          ${fat}g
        </span>

      </div>


      <div class="w-full bg-gray-100 rounded-full h-2">

        <div
          class="bg-purple-500 h-2 rounded-full"
          style="width: ${Math.min((fat / 65) * 100, 100)}%"
        ></div>

      </div>


      <div class="flex items-center justify-between">

        <div class="flex items-center gap-2">

          <div class="w-3 h-3 rounded-full bg-orange-500"></div>

          <span class="text-gray-700">
            Fiber
          </span>

        </div>

        <span class="font-bold text-gray-900">
          ${fiber}g
        </span>

      </div>


      <div class="w-full bg-gray-100 rounded-full h-2">

        <div
          class="bg-orange-500 h-2 rounded-full"
          style="width: ${Math.min((fiber / 28) * 100, 100)}%"
        ></div>

      </div>


      <div class="flex items-center justify-between">

        <div class="flex items-center gap-2">

          <div class="w-3 h-3 rounded-full bg-pink-500"></div>

          <span class="text-gray-700">
            Sugar
          </span>

        </div>

        <span class="font-bold text-gray-900">
          ${sugar}g
        </span>

      </div>


      <div class="w-full bg-gray-100 rounded-full h-2">

        <div
          class="bg-pink-500 h-2 rounded-full"
          style="width: ${Math.min((sugar / 50) * 100, 100)}%"
        ></div>

      </div>

    </div>


    <div class="mt-6 pt-6 border-t border-gray-100">

      <h3 class="text-sm font-semibold text-gray-900 mb-3">
        Vitamins & Minerals (% Daily Value)
      </h3>

      <div class="grid grid-cols-2 gap-3 text-sm">

        <div class="flex justify-between">
          <span class="text-gray-600">
            Vitamin A
          </span>
          <span class="font-medium">
            15%
          </span>
        </div>

        <div class="flex justify-between">
          <span class="text-gray-600">
            Vitamin C
          </span>
          <span class="font-medium">
            25%
          </span>
        </div>

        <div class="flex justify-between">
          <span class="text-gray-600">
            Calcium
          </span>
          <span class="font-medium">
            4%
          </span>
        </div>

        <div class="flex justify-between">
          <span class="text-gray-600">
            Iron
          </span>
          <span class="font-medium">
            12%
          </span>
        </div>

      </div>

    </div>

  `;
}

function setupRecipeCards() {
  recipesGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".recipe-card");

    if (!card) {
      return;
    }

    const mealId = card.dataset.mealId;

    if (!mealId) {
      return;
    }

    getRecipeDetails(mealId);
  });
}

function setupBackButton() {
  const backButton = document.getElementById("back-to-meals-btn");

  if (!backButton) {
    return;
  }

  backButton.addEventListener("click", () => {
    const mealDetails = document.getElementById("meal-details");

    const searchSection = document.getElementById("search-filters-section");

    const categoriesSection = document.getElementById(
      "meal-categories-section",
    );

    const recipesSection = document.getElementById("all-recipes-section");

    if (mealDetails) {
      mealDetails.style.display = "none";
    }

    if (searchSection) {
      searchSection.style.display = "block";
    }

    if (categoriesSection) {
      categoriesSection.style.display = "block";
    }

    if (recipesSection) {
      recipesSection.style.display = "block";
    }

    const headerTitle = document.querySelector("#header h1");

    const headerText = document.querySelector("#header p");

    if (headerTitle) {
      headerTitle.textContent = "Meals & Recipes";
    }

    if (headerText) {
      headerText.textContent =
        "Discover delicious and nutritious recipes tailored for you";
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

function showMainSection(sectionName) {
  const mealSections = [
    document.getElementById("search-filters-section"),
    document.getElementById("meal-categories-section"),
    document.getElementById("all-recipes-section"),
    document.getElementById("meal-details"),
    document.getElementById("products-section"),
    document.getElementById("foodlog-section"),
  ];

  mealSections.forEach((section) => {
    if (section) {
      section.style.display = "none";
    }
  });

  let section = null;

  if (sectionName === "meals") {
    document
      .getElementById("search-filters-section")
      ?.style.setProperty("display", "block");

    document
      .getElementById("meal-categories-section")
      ?.style.setProperty("display", "block");

    document
      .getElementById("all-recipes-section")
      ?.style.setProperty("display", "block");
  }

  if (sectionName === "products") {
    section = document.getElementById("products-section");

    // Product results should stay empty until the user searches
    // or explicitly chooses a product category / barcode lookup.
    products = [];

    if (productsGrid) {
      productsGrid.innerHTML = "";
    }

    if (productsCount) {
      productsCount.textContent = "Search for products to see results";
    }
  }

  if (sectionName === "foodlog") {
    section = document.getElementById("foodlog-section");
  }

  if (section) {
    section.style.display = "block";
  }

  updateHeader(sectionName);

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function updateHeader(sectionName) {
  const headerTitle = document.querySelector("#header h1");

  const headerText = document.querySelector("#header p");

  if (!headerTitle || !headerText) {
    return;
  }

  if (sectionName === "products") {
    headerTitle.textContent = "Product Scanner";

    headerText.textContent =
      "Search products and check their nutrition information";
  } else if (sectionName === "foodlog") {
    headerTitle.textContent = "Food Log";

    headerText.textContent = "Track and monitor your daily nutrition intake";
  } else {
    headerTitle.textContent = "Meals & Recipes";

    headerText.textContent =
      "Discover delicious and nutritious recipes tailored for you";
  }
}

async function searchProducts(search, page = 1) {
  if (!search) {
    return;
  }

  try {
    const data = await getData(
      `${baseUrl}/products/search?q=${search}&page=${page}&limit=24`,
    );

    products = data.results || data.products || [];

    renderProducts(products);
  } catch (error) {
    console.error(error);

    if (productsGrid) {
      productsGrid.innerHTML = `
        <div class="col-span-full text-center py-12 text-gray-500">
          <p>Unable to load products.</p>
        </div>
      `;
    }
  }
}

async function getProductsByCategory(category) {
  try {
    const data = await getData(`${baseUrl}/products/category/${category}`);

    products = data.results || data.products || [];

    renderProducts(products);
  } catch (error) {
    console.error(error);
  }
}

async function lookupProductBarcode(barcode) {
  if (!barcode) {
    return;
  }

  try {
    const data = await getData(`${baseUrl}/products/barcode/${barcode}`);

    const product = data.result || data.product || data.results?.[0] || data;

    if (!product) {
      throw new Error("Product not found");
    }

    products = [product];

    renderProducts(products);
  } catch (error) {
    console.error(error);

    if (productsGrid) {
      productsGrid.innerHTML = `
        <div class="col-span-full text-center py-12 text-gray-500">

          <p class="font-semibold text-gray-700">
            Product not found
          </p>

          <p class="text-sm mt-1">
            Please check the barcode and try again.
          </p>

        </div>
      `;
    }
  }
}

function getProductValue(product, keys, fallback = "") {
  for (const key of keys) {
    if (
      product &&
      product[key] !== undefined &&
      product[key] !== null &&
      product[key] !== ""
    ) {
      return product[key];
    }
  }

  return fallback;
}

function getProductImage(product) {
  return getProductValue(
    product,
    [
      "thumbnail",
      "image",
      "image_url",
      "image_front_url",
      "frontImage",
      "picture",
    ],
    "https://via.placeholder.com/400x300?text=No+Image",
  );
}

function getProductName(product) {
  return getProductValue(
    product,
    ["name", "product_name", "productName", "generic_name"],
    "Unknown Product",
  );
}

function getProductBrand(product) {
  return getProductValue(product, ["brand", "brands"], "Unknown Brand");
}

function getProductBarcode(product) {
  return getProductValue(product, ["barcode", "code", "ean", "id"], "");
}

function getNutriScore(product) {
  const nutrition = product.nutrition || {};

  return String(
    getProductValue(
      product,
      ["nutriScore", "nutri_score", "nutrition_grade", "grade"],
      getProductValue(nutrition, ["nutriScore", "nutri_score", "grade"], "N/A"),
    ),
  ).toUpperCase();
}

function getProductNutrition(product, type) {
  const nutrition = product.nutrition || {};

  const keys = {
    protein: ["protein", "proteins"],

    carbs: ["carbs", "carbohydrates"],

    fat: ["fat", "fats"],

    sugar: ["sugar", "sugars"],

    calories: ["calories", "energy"],
  };

  let value = getProductValue(product, keys[type] || [], "");

  if (value === "" && nutrition) {
    value = getProductValue(nutrition, keys[type] || [], 0);
  }

  if (value === "") {
    value = 0;
  }

  return value;
}

function renderProducts(items) {
  if (!productsGrid) {
    return;
  }

  productsGrid.innerHTML = "";

  if (productsCount) {
    productsCount.textContent = `${items.length} products found`;
  }

  if (!items.length) {
    productsGrid.innerHTML = `
      <div class="col-span-full text-center py-16 text-gray-400">

        <i class="fa-solid fa-box-open text-4xl mb-3"></i>

        <p>No products found</p>

      </div>
    `;

    return;
  }

  items.forEach((product) => {
    const name = getProductName(product);

    const brand = getProductBrand(product);

    const image = getProductImage(product);

    const barcode = getProductBarcode(product);

    const score = getNutriScore(product);

    const calories = getProductNutrition(product, "calories");

    const protein = getProductNutrition(product, "protein");

    const carbs = getProductNutrition(product, "carbs");

    const fat = getProductNutrition(product, "fat");

    const sugar = getProductNutrition(product, "sugar");

    productsGrid.innerHTML += `

      <div
        class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
        data-barcode="${barcode}"
      >

        <div
          class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden"
        >

          <img
            class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
            src="${image}"
            alt="${name}"
            loading="lazy"
          />


          <div
            class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
          >
            Nutri-Score ${score}
          </div>

        </div>


        <div class="p-4">

          <p
            class="text-xs text-emerald-600 font-semibold mb-1 truncate"
          >
            ${brand}
          </p>


          <h3
            class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors"
          >
            ${name}
          </h3>


          <div
            class="flex items-center gap-3 text-xs text-gray-500 mb-3"
          >

            <span>
              <i class="fa-solid fa-weight-scale mr-1"></i>
              ${getProductValue(product, ["quantity", "serving_size"], "N/A")}
            </span>

            <span>
              <i class="fa-solid fa-fire mr-1"></i>
              ${calories} kcal
            </span>

          </div>


          <div class="grid grid-cols-4 gap-1 text-center">

            <div class="bg-emerald-50 rounded p-1.5">

              <p class="text-xs font-bold text-emerald-700">
                ${protein}g
              </p>

              <p class="text-[10px] text-gray-500">
                Protein
              </p>

            </div>


            <div class="bg-blue-50 rounded p-1.5">

              <p class="text-xs font-bold text-blue-700">
                ${carbs}g
              </p>

              <p class="text-[10px] text-gray-500">
                Carbs
              </p>

            </div>


            <div class="bg-purple-50 rounded p-1.5">

              <p class="text-xs font-bold text-purple-700">
                ${fat}g
              </p>

              <p class="text-[10px] text-gray-500">
                Fat
              </p>

            </div>


            <div class="bg-orange-50 rounded p-1.5">

              <p class="text-xs font-bold text-orange-700">
                ${sugar}g
              </p>

              <p class="text-[10px] text-gray-500">
                Sugar
              </p>

            </div>

          </div>

        </div>

      </div>

    `;
  });
}

function setupProductSearch() {
  if (searchProductButton) {
    searchProductButton.addEventListener("click", () => {
      const value = productSearchInput?.value.trim();

      if (!value) {
        return;
      }

      searchProducts(value);
    });
  }

  if (productSearchInput) {
    productSearchInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();

        const value = productSearchInput.value.trim();

        if (value) {
          searchProducts(value);
        }
      }
    });
  }

  if (lookupBarcodeButton) {
    lookupBarcodeButton.addEventListener("click", () => {
      const barcode = barcodeInput?.value.trim();

      if (!barcode) {
        return;
      }

      lookupProductBarcode(barcode);
    });
  }

  if (barcodeInput) {
    barcodeInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();

        const barcode = barcodeInput.value.trim();

        if (barcode) {
          lookupProductBarcode(barcode);
        }
      }
    });
  }
}

function setupProductCategories() {
  const buttons = document.querySelectorAll(".product-category-btn");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const text = button.textContent.trim();

      const categoryMap = {
        Snacks: "snacks",

        Beverages: "beverages",

        Breakfast: "breakfast",

        Desserts: "desserts",

        Dairy: "dairy",
      };

      const category = categoryMap[text];

      if (!category) {
        return;
      }

      currentProductCategory = category;

      getProductsByCategory(category);
    });
  });
}

function setupNutriScoreFilters() {
  const buttons = document.querySelectorAll(".nutri-score-filter");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      currentNutriGrade = button.dataset.grade || "";

      buttons.forEach((item) => {
        item.classList.remove("bg-emerald-600", "text-white");
      });

      button.classList.add("bg-emerald-600", "text-white");

      if (!currentNutriGrade) {
        renderProducts(products);

        return;
      }

      const filtered = products.filter((product) => {
        return (
          getNutriScore(product).toLowerCase() ===
          currentNutriGrade.toLowerCase()
        );
      });

      renderProducts(filtered);
    });
  });
}

function setupProductCards() {
  if (!productsGrid) {
    return;
  }

  productsGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".product-card");

    if (!card) {
      return;
    }

    const barcode = card.dataset.barcode;

    if (!barcode) {
      return;
    }

    lookupProductBarcode(barcode);
  });
}

let foodLog = JSON.parse(localStorage.getItem("nutriplan-food-log") || "[]");

function saveFoodLog() {
  localStorage.setItem("nutriplan-food-log", JSON.stringify(foodLog));
}

function getTodayKey() {
  const date = new Date();

  return date.toISOString().split("T")[0];
}

function getTodayFoodLog() {
  const today = getTodayKey();

  return foodLog.filter((item) => {
    return item.date === today;
  });
}

function addToFoodLog(item) {
  const logItem = {
    id: Date.now(),

    date: getTodayKey(),

    type: item.type || "food",

    name: item.name || "Food",

    brand: item.brand || "",

    calories: Number(item.calories || 0),

    protein: Number(item.protein || 0),

    carbs: Number(item.carbs || 0),

    fat: Number(item.fat || 0),

    sugar: Number(item.sugar || 0),

    image: item.image || "",

    barcode: item.barcode || "",

    mealId: item.mealId || "",

    servings: Number(item.servings || 0),
  };

  foodLog.push(logItem);

  saveFoodLog();

  renderFoodLog();
}

function removeFromFoodLog(id) {
  foodLog = foodLog.filter((item) => {
    return item.id !== id;
  });

  saveFoodLog();

  renderFoodLog();
}

function clearFoodLog() {
  const today = getTodayKey();

  foodLog = foodLog.filter((item) => {
    return item.date !== today;
  });

  saveFoodLog();

  renderFoodLog();
}

function renderFoodLog() {
  const list = document.getElementById("logged-items-list");

  if (!list) {
    return;
  }

  const todayItems = getTodayFoodLog();

  updateFoodLogSummary(todayItems);

  const countElement = document.querySelector("#foodlog-today-section h4");

  if (countElement) {
    countElement.textContent = `Logged Items (${todayItems.length})`;
  }

  const clearButton = document.getElementById("clear-foodlog");

  if (clearButton) {
    clearButton.style.display = todayItems.length ? "block" : "none";
  }

  if (!todayItems.length) {
    list.innerHTML = `

      <div class="text-center py-8 text-gray-500">

        <i
          class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"
        ></i>

        <p class="font-medium">
          No meals logged today
        </p>

        <p class="text-sm">
          Add meals from the Meals page or scan products
        </p>

      </div>

    `;

    return;
  }

  list.innerHTML = "";

  todayItems.forEach((item) => {
    list.innerHTML += `

      <div
        class="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100"
      >

        ${
          item.image
            ? `
              <img
                src="${item.image}"
                alt="${item.name}"
                class="w-14 h-14 rounded-lg object-cover"
              />
            `
            : `
              <div
                class="w-14 h-14 rounded-lg bg-emerald-100 flex items-center justify-center"
              >
                <i class="fa-solid fa-utensils text-emerald-600"></i>
              </div>
            `
        }


        <div class="flex-1 min-w-0">

          <h4 class="font-semibold text-gray-900 truncate">
            ${item.name}
          </h4>

          ${
            item.brand
              ? `
                <p class="text-xs text-gray-500">
                  ${item.brand}
                </p>
              `
              : ""
          }

          <div class="flex flex-wrap gap-3 mt-1 text-xs text-gray-500">

            <span>
              ${item.calories} kcal
            </span>

            <span>
              ${item.protein}g protein
            </span>

            <span>
              ${item.carbs}g carbs
            </span>

            <span>
              ${item.fat}g fat
            </span>

          </div>

        </div>


        <button
          class="remove-food-log text-red-500 hover:text-red-600 p-2"
          data-log-id="${item.id}"
          title="Remove"
        >

          <i class="fa-solid fa-trash"></i>

        </button>

      </div>

    `;
  });
}

function updateFoodLogSummary(items) {
  const totals = {
    calories: 0,

    protein: 0,

    carbs: 0,

    fat: 0,
  };

  items.forEach((item) => {
    totals.calories += Number(item.calories || 0);

    totals.protein += Number(item.protein || 0);

    totals.carbs += Number(item.carbs || 0);

    totals.fat += Number(item.fat || 0);
  });

  const targets = {
    calories: 2000,

    protein: 50,

    carbs: 250,

    fat: 65,
  };

  const cards = document.querySelectorAll("#foodlog-today-section .grid > div");

  if (cards.length >= 4) {
    updateProgressCard(cards[0], totals.calories, targets.calories, "kcal");

    updateProgressCard(cards[1], totals.protein, targets.protein, "g");

    updateProgressCard(cards[2], totals.carbs, targets.carbs, "g");

    updateProgressCard(cards[3], totals.fat, targets.fat, "g");
  }
}

function updateProgressCard(card, value, target, unit) {
  if (!card) {
    return;
  }

  const text = card.querySelector(
    ".flex.items-center.justify-between span:last-child",
  );

  const progress = card.querySelector(".w-full.bg-gray-200 > div");

  const percentage = Math.min((value / target) * 100, 100);

  if (text) {
    text.textContent = `${Math.round(value)} / ${target} ${unit}`;
  }

  if (progress) {
    progress.style.width = `${percentage}%`;
  }
}

function setupFoodLog() {
  const clearButton = document.getElementById("clear-foodlog");

  if (clearButton) {
    clearButton.addEventListener("click", clearFoodLog);
  }

  const list = document.getElementById("logged-items-list");

  if (list) {
    list.addEventListener("click", (event) => {
      const button = event.target.closest(".remove-food-log");

      if (!button) {
        return;
      }

      const id = Number(button.dataset.logId);

      removeFromFoodLog(id);
    });
  }

  renderFoodLog();
}

function logRecipeMeal(meal, servings = 1) {
  if (!meal) {
    return 0;
  }

  const nutrition = meal.nutrition || {};
  const factor = Number(servings) || 1;

  const calories = Number(
    nutrition.calories ||
      nutrition.energy ||
      meal.calories ||
      0,
  );

  const protein = Number(
    nutrition.protein ||
      nutrition.proteins ||
      meal.protein ||
      0,
  );

  const carbs = Number(
    nutrition.carbs ||
      nutrition.carbohydrates ||
      meal.carbs ||
      0,
  );

  const fat = Number(
    nutrition.fat ||
      nutrition.fats ||
      meal.fat ||
      0,
  );

  const totalCalories = Math.round(calories * factor);

  addToFoodLog({
    type: "recipe",
    name: meal.name,
    calories: totalCalories,
    protein: Math.round(protein * factor),
    carbs: Math.round(carbs * factor),
    fat: Math.round(fat * factor),
    sugar: Number(
      nutrition.sugar ||
        nutrition.sugars ||
        meal.sugar ||
        0,
    ) * factor,
    image: meal.thumbnail || meal.image || "",
    mealId: meal.id,
    servings: factor,
  });

  return totalCalories;
}

// =====================================================
// LOG MEAL MODAL
// =====================================================

function getMealLogNutrition(meal) {
  const nutrition = meal?.nutrition || {};

  return {
    calories: Number(
      nutrition.calories ||
        nutrition.energy ||
        meal?.calories ||
        0,
    ),
    protein: Number(
      nutrition.protein ||
        nutrition.proteins ||
        meal?.protein ||
        0,
    ),
    carbs: Number(
      nutrition.carbs ||
        nutrition.carbohydrates ||
        meal?.carbs ||
        0,
    ),
    fat: Number(
      nutrition.fat ||
        nutrition.fats ||
        meal?.fat ||
        0,
    ),
  };
}

function createLogMealModal(meal) {
  const nutrition = getMealLogNutrition(meal);
  const servings = currentLogServings;
  const multiply = (value) => Math.round(Number(value || 0) * servings);

  const wrapper = document.createElement("div");

  wrapper.innerHTML = `
    <div id="log-meal-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div class="bg-white rounded-3xl w-full max-w-md shadow-2xl transform transition-all scale-100 p-6">

        <div class="flex items-center gap-4 mb-6">
          <div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm">
            <img
              src="${meal.thumbnail || meal.image || ""}"
              class="w-full h-full object-cover"
              alt="${meal.name || "Meal"}"
            >
          </div>
          <div>
            <h3 class="font-bold text-lg text-gray-900 leading-tight">
              Log This Meal
            </h3>
            <p class="text-sm text-gray-500">${meal.name || "Meal"}</p>
          </div>
        </div>

        <div class="mb-6">
          <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Number of Servings
          </label>
          <div class="flex items-center gap-3">
            <button id="decrease-servings" class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors">
              <i class="fa-solid fa-minus"></i>
            </button>

            <input
              type="text"
              id="servings-input"
              value="${servings}"
              readonly
              class="w-16 h-10 text-center font-bold text-lg bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-gray-900"
            >

            <button id="increase-servings" class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
        </div>

        <div class="bg-emerald-50 rounded-2xl p-4 mb-8">
          <p class="text-xs text-gray-500 mb-3">Estimated Nutrition Per Serving</p>

          <div class="grid grid-cols-4 gap-2 text-center">
            <div>
              <div class="text-xl font-bold text-emerald-600" id="est-cal">${multiply(nutrition.calories)}</div>
              <div class="text-[10px] font-bold text-gray-500 uppercase">Calories</div>
            </div>

            <div>
              <div class="text-xl font-bold text-blue-600" id="est-prot">${multiply(nutrition.protein)}g</div>
              <div class="text-[10px] font-bold text-gray-500 uppercase">Protein</div>
            </div>

            <div>
              <div class="text-xl font-bold text-yellow-600" id="est-carbs">${multiply(nutrition.carbs)}g</div>
              <div class="text-[10px] font-bold text-gray-500 uppercase">Carbs</div>
            </div>

            <div>
              <div class="text-xl font-bold text-purple-600" id="est-fat">${multiply(nutrition.fat)}g</div>
              <div class="text-[10px] font-bold text-gray-500 uppercase">Fat</div>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
          <button id="cancel-log" class="flex-1 py-3 text-gray-600 font-bold hover:bg-gray-50 rounded-xl transition-colors">
            Cancel
          </button>

          <button id="confirm-log" class="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2">
            <i class="fa-solid fa-clipboard-check"></i>
            Log Meal
          </button>
        </div>

      </div>
    </div>
  `;

  return wrapper.firstElementChild;
}

function closeLogMealModal() {
  const modal = document.getElementById("log-meal-modal");

  if (modal) {
    modal.remove();
  }

  currentLogMeal = null;
  currentLogServings = 1;
}

function updateLogMealNutrition() {
  const modal = document.getElementById("log-meal-modal");

  if (!modal || !currentLogMeal) {
    return;
  }

  const nutrition = getMealLogNutrition(currentLogMeal);
  const factor = currentLogServings;

  const update = (selector, value, unit = "") => {
    const element = modal.querySelector(selector);

    if (element) {
      element.textContent = `${Math.round(Number(value || 0) * factor)}${unit}`;
    }
  };

  const input = modal.querySelector("#servings-input");

  if (input) {
    input.value = currentLogServings;
  }

  update("#est-cal", nutrition.calories);
  update("#est-prot", nutrition.protein, "g");
  update("#est-carbs", nutrition.carbs, "g");
  update("#est-fat", nutrition.fat, "g");
}

function openLogMealModal(meal) {
  if (!meal) {
    return;
  }

  closeLogMealModal();

  currentLogMeal = meal;
  currentLogServings = 1;

  const modal = createLogMealModal(meal);
  document.body.appendChild(modal);

  const cancelButton = modal.querySelector("#cancel-log");
  const confirmButton = modal.querySelector("#confirm-log");
  const decreaseButton = modal.querySelector("#decrease-servings");
  const increaseButton = modal.querySelector("#increase-servings");

  cancelButton?.addEventListener("click", closeLogMealModal);

  decreaseButton?.addEventListener("click", () => {
    if (currentLogServings <= 0.5) {
      return;
    }

    currentLogServings -= 0.5;
    updateLogMealNutrition();
  });

  increaseButton?.addEventListener("click", () => {
    currentLogServings += 0.5;
    updateLogMealNutrition();
  });

  confirmButton?.addEventListener("click", () => {
    const totalCalories = logRecipeMeal(
      currentLogMeal,
      currentLogServings,
    );

    const mealName = currentLogMeal.name || "Meal";
    const servings = currentLogServings;

    closeLogMealModal();
    showMealLoggedModal(mealName, servings, totalCalories);
  });
}

function showMealLoggedModal(mealName, servings, totalCalories) {
  const wrapper = document.createElement("div");

  wrapper.innerHTML = `
    <div id="meal-logged-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div class="bg-white rounded-3xl w-full max-w-sm shadow-2xl transform transition-all scale-100 p-8 text-center">

        <div class="w-20 h-20 mx-auto bg-green-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <i class="fa-solid fa-check text-4xl text-green-500"></i>
        </div>

        <h3 class="text-2xl font-bold text-gray-900 mb-4">Meal Logged Successfully!</h3>

        <p class="text-gray-600 mb-2 leading-relaxed">
          <span class="font-bold text-gray-800">${mealName}</span> (${servings} servings) has been added to your food log.
        </p>

        <div class="text-green-600 font-bold text-lg mb-8">
          +${totalCalories} Calories Added
        </div>

      </div>
    </div>
  `;

  const modal = wrapper.firstElementChild;
  document.body.appendChild(modal);

  setTimeout(() => {
    modal.classList.add(
      "opacity-0",
      "transition-opacity",
      "duration-500",
    );

    setTimeout(() => modal.remove(), 500);
  }, 2000);
}

function logProduct(product) {
  if (!product) {
    return;
  }

  addToFoodLog({
    type: "product",

    name: getProductName(product),

    brand: getProductBrand(product),

    calories: getProductNutrition(product, "calories"),

    protein: getProductNutrition(product, "protein"),

    carbs: getProductNutrition(product, "carbs"),

    fat: getProductNutrition(product, "fat"),

    sugar: getProductNutrition(product, "sugar"),

    image: getProductImage(product),

    barcode: getProductBarcode(product),
  });
}

function setupNavigation() {
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      const text = link.textContent.trim();

      if (text.includes("Meals & Recipes")) {
        showMainSection("meals");
      } else if (text.includes("Product Scanner")) {
        showMainSection("products");

        // Clear products when opening Product Scanner
        if (productsGrid) {
          productsGrid.innerHTML = "";
        }

        if (productsCount) {
          productsCount.textContent = "";
        }

        products = [];
      } else if (text.includes("Food Log")) {
        showMainSection("foodlog");

        renderFoodLog();
      }

      navLinks.forEach((item) => {
        item.classList.remove("bg-emerald-50", "text-emerald-700");

        item.classList.add("text-gray-600");
      });

      link.classList.remove("text-gray-600");

      link.classList.add("bg-emerald-50", "text-emerald-700");
    });
  });
}

function setupQuickLogButtons() {
  const buttons = document.querySelectorAll(".quick-log-btn");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const text = button.textContent.trim();

      if (text.includes("Scan Product")) {
        showMainSection("products");

        barcodeInput?.focus();
      } else if (text.includes("Log a Meal")) {
        showMainSection("meals");
      } else if (text.includes("Custom Entry")) {
        showCustomEntry();
      }
    });
  });
}

function showCustomEntry() {
  const name = prompt("Food name:");

  if (!name) {
    return;
  }

  const calories = Number(prompt("Calories:", "0")) || 0;

  const protein = Number(prompt("Protein (g):", "0")) || 0;

  const carbs = Number(prompt("Carbs (g):", "0")) || 0;

  const fat = Number(prompt("Fat (g):", "0")) || 0;

  addToFoodLog({
    type: "custom",

    name,

    calories,

    protein,

    carbs,

    fat,
  });

  showMainSection("foodlog");
}

function setupLogMealButton() {
  const button = document.getElementById("log-meal-btn");

  if (!button) {
    return;
  }

  button.addEventListener("click", async () => {
    const mealId = button.dataset.mealId;

    if (!mealId) {
      return;
    }

    try {
      const data = await getData(`${baseUrl}/meals/${mealId}`);
      const meal = data.result || data.results?.[0] || data;

      if (!meal) {
        return;
      }

      openLogMealModal(meal);
    } catch (error) {
      console.error(error);
    }
  });
}

function setupProductLogButton() {
  if (!productsGrid) {
    return;
  }

  productsGrid.addEventListener("dblclick", async (event) => {
    const card = event.target.closest(".product-card");

    if (!card) {
      return;
    }

    const barcode = card.dataset.barcode;

    if (!barcode) {
      return;
    }

    try {
      const data = await getData(`${baseUrl}/products/barcode/${barcode}`);

      const product = data.result || data.product || data.results?.[0] || data;

      if (!product) {
        return;
      }

      logProduct(product);

      showMainSection("foodlog");
    } catch (error) {
      console.error(error);
    }
  });
}

function renderWeeklyChart() {
  const chart = document.getElementById("weekly-chart");

  if (!chart) {
    return;
  }

  if (typeof Plotly === "undefined") {
    return;
  }

  const days = [];

  const calories = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();

    date.setDate(date.getDate() - i);

    const key = date.toISOString().split("T")[0];

    const total = foodLog
      .filter((item) => item.date === key)
      .reduce((sum, item) => sum + Number(item.calories || 0), 0);

    days.push(
      date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
    );

    calories.push(total);
  }

  chart.innerHTML = "";

  Plotly.newPlot(
    chart,
    [
      {
        x: days,
        y: calories,
        type: "bar",
      },
    ],
    {
      margin: {
        t: 20,
        r: 20,
        b: 40,
        l: 50,
      },

      yaxis: {
        title: "Calories",
      },

      xaxis: {
        title: "",
      },
    },
    {
      responsive: true,
      displayModeBar: false,
    },
  );
}

setupMealCategories();

setupSearch();

setupViewToggle();

setupRecipeCards();

setupBackButton();

getCuisines();

getRecipes();

setupNavigation();

setupProductSearch();

setupProductCategories();

setupNutriScoreFilters();

setupProductCards();

setupFoodLog();

setupQuickLogButtons();

setupLogMealButton();

setupProductLogButton();

renderWeeklyChart();
