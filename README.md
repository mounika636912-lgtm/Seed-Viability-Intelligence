# 🌱 SeedViability AI — Onion Seed Quality & Storage Intelligence System

An end-to-end Agri-Tech Decision Support System built with **SQL Server**, **Node.js / Express**, and **React** to monitor onion seed germination performance, assess warehouse storage risks, and automate actionable quality recommendations across **10,000+ seed lots**.

---

## 🚀 Key Features

* **Executive Overview Dashboard:** Real-time KPI tracking for Total Seed Lots, Healthy (`≥85%`), Warning (`70–84%`), and Critical (`<70%`) classifications alongside mean warehouse temperature and humidity.
* **Interactive Analytics:** Donut distribution chart for seed viability tiers and threshold-segmented storage risk exposure bar charts.
* **Seed Lot Inspector:** Instant search, multi-criteria filtering (Viability Status & Storage Risk), automated SQL decision rules, and one-click **CSV Report Export**.
* **Risk & Viability Simulator:** Real-time environmental simulator allowing warehouse managers to test temperature, relative humidity, moisture content, and germination thresholds.
* **Live Database Entry (CRUD):** Modal form to log new onion seed samples directly into Microsoft SQL Server (`SeedViabilityDB`) with automatic ID sequencing.

---

## 🛠️ Tech Stack

* **Database:** Microsoft SQL Server (`SeedViabilityDB`), T-SQL (`CASE` classification & risk scoring queries)
* **Backend API:** Node.js, Express.js, `mssql` driver, CORS
* **Frontend:** React (Vite), Recharts, Lucide React Icons, Custom Dark-Mode CSS Grid UI

---

## 📂 Project Structure

```text
Seed_Viability_Intelligence/
├── backend/
│   ├── server.js              # Express REST API (GET /summary, /storage-risk, /seeds & POST /seeds)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main SaaS Dashboard (Overview, Inspector, Simulator, Modal)
│   │   └── App.css            # Dark Emerald UI Styling
│   └── package.json
├── dataset/
│   └── onion_seed_quality_dataset.csv
├── sql/
│   ├── 01_setup_and_data.sql
│   ├── 02_analysis_queries.sql
│   └── 03_real_dataset_analysis.sql
└── README.md