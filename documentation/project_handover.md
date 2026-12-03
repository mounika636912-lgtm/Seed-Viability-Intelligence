# PROJECT HANDOVER – SEED VIABILITY INTELLIGENCE SYSTEM

## 1. Project Title
Seed Viability Intelligence System

## 2. Project Overview
This project aims to develop a system that monitors seed storage conditions and analyses seed viability (germination/quality potential) over time.
The system will help identify seeds that are:
- Healthy
- Losing viability
- At risk due to poor storage conditions
- Requiring further monitoring or quality assessment

The goal is to use stored seed data, SQL analysis, a backend, and a frontend dashboard to provide useful insights and recommendations.

## 3. Planned Architecture
Our planned architecture is:
**Frontend → Backend → Database**
- **Frontend:** React.js – dashboard and user interface
- **Backend:** Node.js + Express.js – handles requests, business logic and API
- **Database:** Microsoft SQL Server – stores seed information and analysis data

The frontend will communicate with the backend through APIs. The backend will retrieve and analyse information from SQL Server.

## 4. Software and Tools
- Microsoft SQL Server
- SQL Server Management Studio (SSMS 22)
- Visual Studio Code
- SQL
- React.js (planned)
- Node.js (planned)
- Express.js (planned)

## 5. Work Completed So Far

### Step 1 – SQL Server Setup
- Installed SQL Server and SSMS.
- Connected to SQL Server using Windows Authentication.
- SQL Server service is running.
- Successfully connected to the local server.

### Step 2 – Database Creation
Created the database:
`SeedViabilityDB`

### Step 3 – Table Creation
Created a table named `SeedSamples`.
Table columns:
| Column | Data type |
| :--- | :--- |
| SampleID | INT, Primary Key, Identity |
| SeedName | VARCHAR(100) |
| SeedType | VARCHAR(50) |
| StorageTemperature | DECIMAL(5,2) |
| StorageHumidity | DECIMAL(5,2) |
| InitialViability | DECIMAL(5,2) |
| CurrentViability | DECIMAL(5,2) |
| StorageDate | DATE |

### Step 4 – Sample Data
Inserted 10 practice records into `SeedSamples`.
Seed types include:
- Rice
- Wheat
- Maize
- Groundnut
- Blackgram
- Greengram
- Soybean
- Sorghum
- Chickpea
- Sunflower

**Important:** These 10 rows are manually created demo data, not collected from a real research dataset or real storage experiment.

### Step 5 – SQL Queries Completed
We have successfully executed the following SQL analyses:
1. Display all seed records using `SELECT *`.
2. Calculate seed viability loss.
3. Classify seed health into Healthy, Warning and Critical.
4. Count seeds under each status and calculate average viability.
5. Analyse storage risk based on temperature and humidity.
6. Generate recommendations based on seed viability and storage conditions.
7. Calculate how many days each seed has been stored.
8. Classify storage duration as Recent Storage, Medium Storage and Long Storage.
9. Generate a complete combined report with seed details, viability loss, storage days, status, storage risk and recommendations.

All the above SQL queries executed successfully.

## 6. SQL Analysis Logic Currently Used

**Seed health classification**
- Current Viability below 70% → Critical
- Current Viability below 85% → Warning
- 85% and above → Healthy

**Storage risk classification**
- Temperature ≥ 30°C AND Humidity ≥ 60% → High Storage Risk
- Temperature ≥ 30°C OR Humidity ≥ 60% → Moderate Storage Risk
- Otherwise → Low Storage Risk

**Storage duration**
- More than 180 days → Long Storage
- More than 90 days → Medium Storage
- Otherwise → Recent Storage

**Note:** These thresholds are currently only demonstration rules for SQL practice. They have not yet been validated against scientific studies or official seed storage standards. We need to review and adjust them based on reliable sources and our final dataset.

## 7. Dataset – Important Pending Work
We do NOT want the final project to depend only on the 10 manually entered records.
We want to find and use a real dataset relevant to seed viability, seed storage, germination, seed quality, or seed deterioration.

The dataset should ideally contain fields such as:
- Seed/crop species
- Storage temperature
- Storage humidity / moisture
- Storage duration
- Initial germination or viability
- Current germination or viability
- Seed age
- Storage conditions
- Experimental observations

The actual dataset may not contain all of these columns. We must inspect the dataset first and work with its real available fields. Do not invent real measurements.

We need to:
1. Find suitable real datasets.
2. Verify the source and what the data represents.
3. Download and inspect the dataset.
4. Understand the columns and map them to our database and analysis.