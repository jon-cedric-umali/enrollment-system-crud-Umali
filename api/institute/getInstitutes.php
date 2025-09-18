<?php
header('Content-Type: application/json');

try {
    require_once '../../config/dbconnection.php';

    $stmt = $pdo->prepare("SELECT ins_id, ins_name FROM institute_tbl");
    $stmt->execute();

    $institutes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'data' => $institutes,
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage(),
    ]);
}
