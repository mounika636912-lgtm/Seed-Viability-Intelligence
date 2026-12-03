 -- Query 14
USE SeedViabilityDB;
GO

-- 1. Total records & first 10 rows check
SELECT COUNT(*) AS TotalRecords FROM OnionSeedQuality;
SELECT TOP 10 * FROM OnionSeedQuality;

 -- Query 15
 USE SeedViabilityDB;
GO

-- 1. Total records & sample preview
SELECT COUNT(*) AS TotalRecords FROM OnionSeedQuality;
SELECT TOP 10 * FROM OnionSeedQuality;

-- 2. Seed Health / Viability Classification based on Germination_Rate
SELECT 
    Seed_ID,
    Seed_Color,
    Temperature_C,
    Humidity,
    Moisture_Content,
    Germination_Rate,
    Seed_Quality,
    CASE 
        WHEN Germination_Rate < 70 THEN 'Critical'
        WHEN Germination_Rate < 85 THEN 'Warning'
        ELSE 'Healthy'
    END AS ViabilityStatus
FROM OnionSeedQuality;

-- 3. Count seeds under each Viability Status & Average Germination
SELECT 
    CASE 
        WHEN Germination_Rate < 70 THEN 'Critical'
        WHEN Germination_Rate < 85 THEN 'Warning'
        ELSE 'Healthy'
    END AS ViabilityStatus,
    COUNT(*) AS SeedCount,
    CAST(AVG(CAST(Germination_Rate AS DECIMAL(5,2))) AS DECIMAL(5,2)) AS AvgGerminationRate
FROM OnionSeedQuality
GROUP BY 
    CASE 
        WHEN Germination_Rate < 70 THEN 'Critical'
        WHEN Germination_Rate < 85 THEN 'Warning'
        ELSE 'Healthy'
    END;

-- 4. Storage Risk Analysis based on Temperature & Humidity
SELECT 
    CASE 
        WHEN Temperature_C >= 30 AND Humidity >= 60 THEN 'High Storage Risk'
        WHEN Temperature_C >= 30 OR Humidity >= 60 THEN 'Moderate Storage Risk'
        ELSE 'Low Storage Risk'
    END AS StorageRisk,
    COUNT(*) AS TotalSeeds,
    CAST(AVG(CAST(Germination_Rate AS DECIMAL(5,2))) AS DECIMAL(5,2)) AS AvgGermination
FROM OnionSeedQuality
GROUP BY 
    CASE 
        WHEN Temperature_C >= 30 AND Humidity >= 60 THEN 'High Storage Risk'
        WHEN Temperature_C >= 30 OR Humidity >= 60 THEN 'Moderate Storage Risk'
        ELSE 'Low Storage Risk'
    END;

-- 5. Complete Combined Intelligence Report (Top 50 Critical / High-Risk Seeds)
SELECT TOP 50
    Seed_ID,
    Seed_Color,
    Moisture_Content,
    Temperature_C,
    Humidity,
    Germination_Rate,
    Seed_Quality,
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
FROM OnionSeedQuality
ORDER BY Germination_Rate ASC;