<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);

    if (empty($input['year_id']) || empty($input['year_from']) || empty($input['year_to'])) {
        echo json_encode([
            'success' => false,
            'message' => 'year_id, year_from and year_to fields are required'
        ]);
        exit;
    }
    
    $stmt = $pdo->prepare("UPDATE year_tbl SET year_from = :year_from, year_to = :year_to WHERE year_id = :year_id");
    $stmt->bindParam(':year_from', $input['year_from']);
    $stmt->bindParam(':year_to', $input['year_to']);
    $stmt->bindParam(':year_id', $input['year_id']);
    
    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Academic year updated successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to update academic year'
        ]);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
