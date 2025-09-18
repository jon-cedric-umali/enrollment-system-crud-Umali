<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    // Retrieve subjects joined with semester and year for display
    $stmt = $pdo->prepare("
        SELECT 
            s.subject_id, s.subject_name, 
            sem.sem_id, sem.sem_name, 
            y.year_id, y.year_from, y.year_to 
        FROM subject_tbl s
        JOIN semester_tbl sem ON s.sem_id = sem.sem_id
        JOIN year_tbl y ON sem.year_id = y.year_id
        ORDER BY s.subject_id ASC
    ");
    $stmt->execute();
    $subjects = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'data' => $subjects
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
