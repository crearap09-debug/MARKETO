
# MARKETO - Compra y Vende 🚀

Marketo is a modern, mobile-first marketplace application (similar to Facebook Marketplace) built with React, Vite, and Tailwind CSS. It features product listings, advanced search filters, user profiles, and a real-time chat interface.

## 🛠️ Getting Started

To run the project locally, follow these steps:

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Build for Production**:
   ```bash
   npm run build
   ```

## 📂 Project Structure

- `App.tsx`: Main routing and protected route logic.
- `context/StoreContext.tsx`: Global state management (Auth, Products, Chats, Notifications).
- `pages/`: Contains all application views (Home, Login, Search, Sell, ProductDetail, etc.).
- `components/`: Shared UI components like `BottomNav` and `ProductCard`.
- `types.ts`: TypeScript interface definitions for data models.
- `constants.ts`: Mock data and category mappings.

## 🧠 Restoration Summary (Feb 2026)

The project underwent a core restoration to fix path mismatches and missing files:
- **Core logic restored**: All pages and components were recovered from backups.
- **Dependency fix**: Added missing `@types` for React and React Router to enable full type-safety.
- **Config fix**: Corrected `tsconfig.json` and `vite.config.ts` to support modern React (JSX) and environment variables.
- **Persistence**: Re-implemented LocalStorage persistence for user data and listings.

## 🤖 AI Features (Beta)

The app is prepared for Google Gemini AI integration:
- **AI Search**: Located in the "Mapa IA" tab of the Search page.
- **AI Auto-fill**: Available in the Sell page to generate product descriptions automatically.
- *Activation*: Add your `GEMINI_API_KEY` to the environment variables to activate these features.

---
*Documented for future reference.*
