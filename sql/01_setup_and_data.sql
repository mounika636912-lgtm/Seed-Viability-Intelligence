-- Query 1
CREATE DATABASE SeedViabilityDB;
GO

USE SeedViabilityDB;
GO

-- Query 2
USE SeedViabilityDB;
GO

CREATE TABLE SeedSamples (
    SampleID INT PRIMARY KEY IDENTITY(1,1),
    SeedName VARCHAR(100),
    SeedType VARCHAR(50),
    StorageTemperature DECIMAL(5,2),
    StorageHumidity DECIMAL(5,2),
    InitialViability DECIMAL(5,2),
    CurrentViability DECIMAL(5,2),
    StorageDate DATE
);
GO

-- Query 3
USE SeedViabilityDB;
GO

INSERT INTO SeedSamples
(SeedName, SeedType, StorageTemperature, StorageHumidity, InitialViability, CurrentViability, StorageDate)
VALUES
('Rice', 'Cereal', 25.00, 45.00, 98.00, 94.00, '2026-01-10'),
('Wheat', 'Cereal', 28.00, 55.00, 96.00, 89.00, '2026-02-15'),
('Maize', 'Cereal', 32.00, 65.00, 97.00, 78.00, '2026-03-05'),
('Groundnut', 'Oilseed', 30.00, 60.00, 95.00, 82.00, '2026-01-20'),
('Blackgram', 'Pulse', 24.00, 40.00, 96.00, 93.00, '2026-04-12'),
('Greengram', 'Pulse', 29.00, 58.00, 94.00, 85.00, '2026-02-25'),
('Soybean', 'Oilseed', 31.00, 62.00, 97.00, 80.00, '2026-03-18'),
('Sorghum', 'Cereal', 27.00, 50.00, 95.00, 91.00, '2026-05-01'),
('Chickpea', 'Pulse', 26.00, 48.00, 98.00, 95.00, '2026-04-22'),
('Sunflower', 'Oilseed', 33.00, 68.00, 96.00, 76.00, '2026-05-15');
GO