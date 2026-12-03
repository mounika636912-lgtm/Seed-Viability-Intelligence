const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'] }));
app.use(express.json());

const dbConfig = {
  user: 'seedadmin',
  password: 'SeedUser@123',
  server: 'localhost',
  database: 'SeedViabilityDB',
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

app.get('/', (req, res) => {
  res.send('Seed Viability Intelligence API is running!');
});

// 1. Executive Summary KPIs
app.get('/api/summary', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT
        COUNT(*) AS TotalSeeds,
        SUM(CASE WHEN Germination_Rate >= 85 THEN 1 ELSE 0 END) AS HealthyCount,
        SUM(CASE WHEN Germination_Rate >= 70 AND Germination_Rate < 85 THEN 1 ELSE 0 END) AS WarningCount,
        SUM(CASE WHEN Germination_Rate < 70 THEN 1 ELSE 0 END) AS CriticalCount,
        ROUND(AVG(CAST(Germination_Rate AS FLOAT)), 2) AS AvgGermination,
        ROUND(AVG(CAST(Temperature_C AS FLOAT)), 2) AS AvgTemp,
        ROUND(AVG(CAST(Humidity AS FLOAT)), 2) AS AvgHumidity
      FROM dbo.OnionSeedQuality
    `);
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Storage Risk Breakdown
app.get('/api/storage-risk', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT
        CASE
          WHEN Temperature_C >= 30 AND Humidity >= 60 THEN 'High Storage Risk'
          WHEN Temperature_C >= 30 OR Humidity >= 60 THEN 'Moderate Storage Risk'
          ELSE 'Low Storage Risk'
        END AS StorageRisk,
        COUNT(*) AS TotalSeeds
      FROM dbo.OnionSeedQuality
      GROUP BY
        CASE
          WHEN Temperature_C >= 30 AND Humidity >= 60 THEN 'High Storage Risk'
          WHEN Temperature_C >= 30 OR Humidity >= 60 THEN 'Moderate Storage Risk'
          ELSE 'Low Storage Risk'
        END
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Seed Lot Inspector List
app.get('/api/seeds', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT TOP 200
        CAST(Seed_ID AS INT) AS Seed_ID,
        Seed_Color,
        Moisture_Content,
        Temperature_C,
        Humidity,
        Germination_Rate,
        CASE
          WHEN Germination_Rate < 70 THEN 'Critical'
          WHEN Germination_Rate < 85 THEN 'Warning'
          ELSE 'Healthy'
        END AS ViabilityStatus,
        CASE
          WHEN Temperature_C >= 30 AND Humidity >= 60 THEN 'High Storage Risk'
          WHEN Temperature_C >= 30 OR Humidity >= 60 THEN 'Moderate Storage Risk'
          ELSE 'Low Storage Risk'
        END AS StorageRisk,
        CASE
          WHEN Germination_Rate < 70 THEN 'Retest and assess seed quality immediately'
          WHEN Temperature_C >= 30 AND Humidity >= 60 THEN 'Reduce storage temperature and humidity immediately'
          WHEN Moisture_Content > 9.0 THEN 'Dry seeds to safe moisture level (<8.5%)'
          WHEN Germination_Rate < 85 THEN 'Monitor seed viability regularly'
          ELSE 'Continue standard storage monitoring'
        END AS Recommendation
      FROM dbo.OnionSeedQuality
      ORDER BY CAST(Seed_ID AS INT) DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Add New Seed Sample (POST)
app.post('/api/seeds', async (req, res) => {
  try {
    const {
      Seed_Weight_mg,
      Seed_Size_mm,
      Seed_Color,
      Moisture_Content,
      Genetic_Marker_1 = 1,
      Genetic_Marker_2 = 1,
      Soil_pH,
      Temperature_C,
      Humidity,
      Germination_Rate,
      Seed_Quality = 'High'
    } = req.body;

    const pool = await sql.connect(dbConfig);

    const maxIdResult = await pool.request().query(
      'SELECT ISNULL(MAX(CAST(Seed_ID AS INT)), 0) + 1 AS NextID FROM dbo.OnionSeedQuality'
    );
    const nextId = maxIdResult.recordset[0].NextID;

    await pool.request()
      .input('Seed_ID', sql.Money, nextId)
      .input('Seed_Weight_mg', sql.Float, Seed_Weight_mg)
      .input('Seed_Size_mm', sql.Float, Seed_Size_mm)
      .input('Seed_Color', sql.NVarChar(50), Seed_Color)
      .input('Moisture_Content', sql.Float, Moisture_Content)
      .input('Genetic_Marker_1', sql.Bit, Genetic_Marker_1 ? 1 : 0)
      .input('Genetic_Marker_2', sql.Bit, Genetic_Marker_2 ? 1 : 0)
      .input('Soil_pH', sql.Float, Soil_pH)
      .input('Temperature_C', sql.TinyInt, Temperature_C)
      .input('Humidity', sql.TinyInt, Humidity)
      .input('Germination_Rate', sql.TinyInt, Germination_Rate)
      .input('Seed_Quality', sql.NVarChar(50), Seed_Quality)
      .query(`
        INSERT INTO dbo.OnionSeedQuality (
          Seed_ID, Seed_Weight_mg, Seed_Size_mm, Seed_Color, Moisture_Content,
          Genetic_Marker_1, Genetic_Marker_2, Soil_pH, Temperature_C, Humidity,
          Germination_Rate, Seed_Quality
        )
        VALUES (
          @Seed_ID, @Seed_Weight_mg, @Seed_Size_mm, @Seed_Color, @Moisture_Content,
          @Genetic_Marker_1, @Genetic_Marker_2, @Soil_pH, @Temperature_C, @Humidity,
          @Germination_Rate, @Seed_Quality
        )
      `);

    res.status(201).json({ message: 'Seed record added successfully!', Seed_ID: nextId });
  } catch (err) {
    console.error('Insert error:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

setInterval(() => {}, 1000 * 60 * 60);