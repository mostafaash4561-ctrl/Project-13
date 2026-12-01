# NutriPlan 🥗

NutriPlan is a food, nutrition and fitness planner built with vanilla JavaScript. Browse meals by category or cuisine, view full recipes with nutrition facts, look up packaged products by name or barcode, and log what you eat to track your daily intake.

## Features

- **Recipe browsing**: search meals, filter by category or cuisine, and switch between grid and list views.
- **Recipe details**: ingredients, step-by-step instructions, an embedded YouTube video and a nutrition breakdown.
- **Product scanner**: search packaged foods by name or barcode, filter by Nutri-Score and browse by product category.
- **Food log**: log meals or products with a serving size, see today's calories and macros against your daily progress, remove entries or clear the log.
- **Weekly chart**: Plotly chart of your intake over the past week.
- **Persistent data**: the food log is saved in `localStorage`, so it survives page reloads.
- **Polished UI**: loading overlay, SweetAlert2 dialogs and a responsive layout.

## Tech Stack

- HTML5, CSS3 (Tailwind-style utility classes plus custom styles)
- JavaScript (ES6+, `fetch` / `async-await`, DOM manipulation)
- [Plotly.js](https://plotly.com/javascript/) for charts
- [SweetAlert2](https://sweetalert2.github.io/) for modals
- [Font Awesome](https://fontawesome.com/) for icons, Inter font from Google Fonts
- NutriPlan REST API: `https://nutriplan-api.vercel.app/api`

## Project Structure

```
├── index.html
├── README.md
└── src
    ├── css
    │   ├── index.css
    │   └── style.css
    ├── images
    │   └── favicon.png
    └── js
        └── main.js
```

## Getting Started

1. Clone the repo:
   ```bash
   git clone https://github.com/mostafaash4561-ctrl/nutriplan.git
   ```
2. Open `index.html` in your browser, or serve the folder with a local server such as VS Code Live Server.

An internet connection is required for the API and CDN assets.

## Author

[@mostafaash4561-ctrl](https://github.com/mostafaash4561-ctrl)