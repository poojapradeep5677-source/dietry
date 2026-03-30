# NutriTrack Implementation Plan

We will build a complete, professional multi-page health tracking website named **NutriTrack** using HTML, CSS, and vanilla JavaScript. 

The website will have a clean, modern healthcare dashboard theme using greens, whites, and soft professional colors. All data will be saved locally using the browser's `localStorage`.

## Proposed Changes

### Configuration and Assets
#### [NEW] style.css
- Define CSS variables for the color palette (e.g., primary green, soft secondary greens, white, light grays for backgrounds, dark grays for text).
- Implement a responsive sidebar navigation layout.
- Create utility classes for modern professional cards (rounded corners, subtle shadows), Flexbox/Grid layouts, buttons, form inputs, and hover effects.

#### [NEW] foods.js
- Create a comprehensive South Indian food database (e.g., idli, dosa, pongal, chapati, rice, sambar, etc.) with default portion sizes and macronutrients (calories, protein, carbs, fat).
- Implement a helper structure to easily search and retrieve accurate nutritional profiles for each food item.

#### [NEW] script.js
- **State Management:** Handlers for reading from and writing to `localStorage`.
- **Authentication:** `login()` and `logout()` logic. Redirection if user is not authenticated.
- **Dashboard Logic:** `loadDashboard()`, `updateWater()` with tracking, `addActivity()`, calculate burned calories dynamically.
- **Meals Logic:** `initMeals()`, `searchFoods()`, `addMealEntry()` (calculating proportional macros based on weight entered), `loadCurrentMeal()`, and AI simulated food upload.
- **Summary Logic:** `loadSummary()`, `generateSuggestions()` (calculating dynamically based on daily totals).
- **Goals Logic:** `loadGoals()`, `logWeight()`.
- **Progress Logic:** `loadProgress()`, `loadCalorieChart()`, `loadWeightChart()` utilizing Chart.js.

---

### Pages

#### [NEW] login.html
- Clean, centered login form.
- Inputs for Name, Age, Height (cm), Weight (kg), and Gender.
- On submit, processes `login()` to save details to `localStorage` and redirects to `index.html`.

#### [NEW] index.html (Dashboard Page)
- Sidebar layout.
- Displays: Welcome user message, current BMI, estimated BMR, and Daily Calorie Goal.
- Cards: Calories consumed today, Water tracker (+/- buttons up to 8 glasses and dynamic status), and Quick Activity Log (activity name, duration, auto-calculates calories burned).

#### [NEW] meals.html
- Sidebar layout.
- Tabs for Breakfast, Lunch, Dinner, Snacks.
- Features: Live food search using `foods.js`, AI Upload simulation button, manual entry input.
- Food Selection: Enter weight (g) and instantly calculates proportional macros (never reusing the exact same data unless it's the identical food).
- Displays logged list for the currently selected meal tab.

#### [NEW] summary.html
- Sidebar layout.
- Displays consumed, burned, and remaining calories.
- Displays macro summary (Protein, Carbs, Fat).
- Dynamic AI Health Suggestions conditionally mapping to users' intake vs. goals.

#### [NEW] goals.html
- Sidebar layout.
- Inputs to log current weight.
- Displays starting weight, current weight, and a history table containing dates and recorded weights.

#### [NEW] progress.html
- Sidebar layout.
- Displays BMI, BMR, Calorie Goal.
- Embeds a chart displaying weight history using Chart.js.
- Embeds a chart displaying calorie trends or meal distributions using Chart.js.

## Verification Plan

### Manual Verification
1. **Login Flow:** Verify entering user data saves properly in `localStorage` and redirects to the dashboard.
2. **Dashboard Testing:** Make sure BMI and BMR are calculated accurately. Test the water tracker limits. Add activities to verify calories burned logic updates live.
3. **Meals & Portion Logic:** Search for "idli", select it, enter a custom weight in grams, and verify the macros scale correctly. Verify foods log to the exact selected meal tab.
4. **AI Upload Simulator:** Test clicking "AI Upload" to randomly auto-detect a specific food, verifying it prompts weight entry.
5. **Chart Rendering:** Add some weight entries and meals and verify the `progress.html` charts render correctly using Chart.js.

## Open Questions

> [!NOTE]
> Are we ready to proceed with generating the code elements based on this complete architecture?
