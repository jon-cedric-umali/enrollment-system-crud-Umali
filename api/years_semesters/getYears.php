<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $stmt = $pdo->prepare("SELECT DISTINCT year_id, year_from, year_to FROM year_tbl ORDER BY year_from ASC");
    $stmt->execute();
    $years = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode([
        'success' => true,
        'data' => $years
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
