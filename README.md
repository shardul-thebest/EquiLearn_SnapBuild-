# EquiLearn SnapBuild

**A Block-Based Logic Design Tool for Education Programs.**

EquiLearn SnapBuild helps NGOs and education organizations design coherent, logical programs by "snapping" together building blocks instead of writing lengthy documents. It enforces logic rules (LFA) in real-time, ensuring that outcomes match problems and indicators match outcomes.

> **Hackathon Track:** ShikshaLokam Innovation for Education Equity (Theme 3: Enable NGOs/CSOs to design programs)

![Screenshot](https://via.placeholder.com/800x400?text=EquiLearn+SnapBuild+UI)

## 🚀 Features

- **Visual Canvas:** Drag and drop blocks to build your logic chain.
- **Logic Validation:** Real-time feedback on logical gaps (e.g., "Outcome missing Problem").
- **Block Categories:**
  - 🔴 **Problem:** What needs fixing?
  - 🟢 **Student Outcome:** What is the goal?
  - 🔵 **Practice Change:** How do we get there?
  - 🟣 **Stakeholder:** Who is involved?
  - 🟡 **Indicator:** How do we measure success?
- **Auto-Generated Framework:** Export your visual chain as a structured Logical Framework Matrix (LFA) in JSON format.

## 🛠️ Tech Stack

- **Frontend:** React.js, TypeScript, Vite
- **Drag & Drop:** @dnd-kit/core, @dnd-kit/sortable
- **Icons:** Lucide React
- **Styling:** Vanilla CSS (Glassmorphism & Clean UI variables)

## 🏃 How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd EquiLearn-SnapBuild
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in Browser:**
   Go to `http://localhost:5173`

## 🧪 Test Cases (Logic Validation)

Try these scenarios to see the validation engine in action:

| Scenario | Action | Expected Result |
|----------|--------|-----------------|
| **1. Missing Problem** | Drag a **Student Outcome** block onto the empty canvas. | ⚠️ **Warning:** "A Student Outcome requires a Problem to solve." |
| **2. Missing Outcome** | Drag an **Indicator** block onto the canvas (without an outcome). | ⚠️ **Warning:** "An Indicator needs a Student Outcome to measure." |
| **3. Complete Logic** | Add: Problem → Practice Change → Stakeholder → Student Outcome → Indicator. | ✅ **Success:** "Logic Chain is valid!" |
| **4. Missing Stakeholder** | Add a **Practice Change** but no Stakeholder. | ⚠️ **Warning:** "Who will perform the Practice Change? Add a Stakeholder." |

## 📂 Project Structure

```
src/
├── components/       # UI Components (BlockCard, Sidebar, etc.)
├── logic/           # Validation Engine (validation.ts)
├── data/            # Predefined Blocks & Definitions
├── types/           # TypeScript Interfaces
├── App.tsx          # Main Application Controller
└── index.css        # Global Styles
```

## 📝 License

MIT License. Open source and ready for extension.
