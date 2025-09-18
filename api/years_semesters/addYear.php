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
    
    // Check if year_id already exists
    $checkStmt = $pdo->prepare("SELECT COUNT(*) FROM year_tbl WHERE year_id = :year_id");
    $checkStmt->bindParam(':year_id', $input['year_id']);
    $checkStmt->execute();
    if ($checkStmt->fetchColumn() > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Year ID already exists. Please use a unique Year ID.'
        ]);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO year_tbl (year_id, year_from, year_to) VALUES (:year_id, :year_from, :year_to)");
    $stmt->bindParam(':year_id', $input['year_id']);
    $stmt->bindParam(':year_from', $input['year_from']);
    $stmt->bindParam(':year_to', $input['year_to']);
    
    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Academic year added successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to add academic year'
        ]);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
