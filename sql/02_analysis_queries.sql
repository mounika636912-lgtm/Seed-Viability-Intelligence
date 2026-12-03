-- Query 4
SELECT * 
FROM SeedSamples;

-- Query 5
USE SeedViabilityDB;
GO

SELECT * FROM SeedSamples;


-- Query 6
USE SeedViabilityDB;
GO

SELECT 
    SeedName,
    InitialViability,
    CurrentViability,
    (InitialViability - CurrentViability) AS ViabilityLoss
FROM SeedSamples
WHERE CurrentViability < 85;


-- Query 7
SELECT 123 AS TestResult;

-- Query 8
USE SeedViabilityDB;
GO

SELECT
    SeedName,
    InitialViability,
    CurrentViability,
    (InitialViability - CurrentViability) AS ViabilityLoss,
    CASE
        WHEN CurrentViability < 70 THEN 'Critical'
        WHEN CurrentViability < 85 THEN 'Warning'
        ELSE 'Healthy'
    END AS SeedStatus
FROM SeedSamples
ORDER BY CurrentViability ASC;

-- Query 9
USE SeedViabilityDB;
GO

SELECT
    CASE
        WHEN CurrentViability < 70 THEN 'Critical'
        WHEN CurrentViability < 85 THEN 'Warning'
        ELSE 'Healthy'
    END AS SeedStatus,
    COUNT(*) AS TotalSeeds,
    AVG(CurrentViability) AS AverageViability
FROM SeedSamples
GROUP BY
    CASE
        WHEN CurrentViability < 70 THEN 'Critical'
        WHEN CurrentViability < 85 THEN 'Warning'
        ELSE 'Healthy'
    END;

   -- Query 10

USE SeedViabilityDB;
GO

SELECT
    SeedName,
    StorageTemperature,
    StorageHumidity,
    CurrentViability,
    CASE
        WHEN StorageTemperature >= 30 AND StorageHumidity >= 60
            THEN 'High Storage Risk'
        WHEN StorageTemperature >= 30 OR StorageHumidity >= 60
            THEN 'Moderate Storage Risk'
        ELSE 'Low Storage Risk'
    END AS StorageRisk
FROM SeedSamples
ORDER BY StorageTemperature DESC, StorageHumidity DESC;


   -- Query 11
   USE SeedViabilityDB;
GO

SELECT
    SeedName,
    CurrentViability,
    StorageTemperature,
    StorageHumidity,
    CASE
        WHEN CurrentViability < 70
            THEN 'Critical'
        WHEN CurrentViability < 85
            THEN 'Warning'
        ELSE 'Healthy'
    END AS SeedStatus,
    CASE
        WHEN CurrentViability < 70
            THEN 'Immediate quality assessment and retesting required'
        WHEN StorageTemperature >= 30 AND StorageHumidity >= 60
            THEN 'Review storage conditions and improve monitoring'
        WHEN CurrentViability < 85
            THEN 'Monitor viability and review storage conditions'
        ELSE 'Continue regular monitoring'
    END AS Recommendation
FROM SeedSamples
ORDER BY CurrentViability ASC;

   -- Query 12
   USE SeedViabilityDB;
GO

SELECT
    SeedName,
    StorageDate,
    DATEDIFF(DAY, StorageDate, GETDATE()) AS StorageDays,
    CurrentViability,
    CASE
        WHEN DATEDIFF(DAY, StorageDate, GETDATE()) > 180
            THEN 'Long Storage'
        WHEN DATEDIFF(DAY, StorageDate, GETDATE()) > 90
            THEN 'Medium Storage'
        ELSE 'Recent Storage'
    END AS StorageDurationStatus
FROM SeedSamples
ORDER BY StorageDays DESC;


   -- Query 13
   USE SeedViabilityDB;
GO

SELECT
    SampleID,
    SeedName,
    SeedType,
    StorageTemperature,
    StorageHumidity,
    InitialViability,
    CurrentViability,

    (InitialViability - CurrentViability) AS ViabilityLoss,

    DATEDIFF(DAY, StorageDate, GETDATE()) AS StorageDays,

    CASE
        WHEN CurrentViability < 70 THEN 'Critical'
        WHEN CurrentViability < 85 THEN 'Warning'
        ELSE 'Healthy'
    END AS SeedStatus,

    CASE
        WHEN StorageTemperature >= 30 AND StorageHumidity >= 60
            THEN 'High Storage Risk'
        WHEN StorageTemperature >= 30 OR StorageHumidity >= 60
            THEN 'Moderate Storage Risk'
        ELSE 'Low Storage Risk'
    END AS StorageRisk,

    CASE
        WHEN CurrentViability < 70
            THEN 'Retest and assess seed quality immediately'
        WHEN StorageTemperature >= 30 AND StorageHumidity >= 60
            THEN 'Review storage conditions'
        WHEN CurrentViability < 85
            THEN 'Monitor seed viability regularly'
        ELSE 'Continue regular monitoring'
    END AS Recommendation

FROM SeedSamples
ORDER BY CurrentViability ASC;