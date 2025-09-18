<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

        // Order by sem_id numerically so results appear 1,2,3,4...
    $stmt = $pdo->prepare("
        SELECT s.sem_id, s.sem_name, s.year_id, 
               CONCAT(y.year_from, ' - ', y.year_to) AS academic_year 
        FROM semester_tbl s
        LEFT JOIN year_tbl y ON s.year_id = y.year_id
        ORDER BY CAST(s.sem_id AS UNSIGNED) ASC
    ");

    $stmt->execute();
    $semesters = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'data' => $semesters
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
