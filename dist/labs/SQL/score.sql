WITH scores(points, bonus) AS (VALUES (8, 2))
SELECT points + bonus AS total FROM scores;
