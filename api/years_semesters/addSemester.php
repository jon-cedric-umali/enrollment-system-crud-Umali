<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);

    if (empty($input['sem_id']) || empty($input['sem_name']) || empty($input['year_id'])) {
        echo json_encode([
            'success' => false,
            'message' => 'sem_id, sem_name and year_id fields are required'
        ]);
        exit;
    }

    // Check if sem_id already exists
    $checkStmt = $pdo->prepare("SELECT COUNT(*) FROM semester_tbl WHERE sem_id = :sem_id");
    $checkStmt->bindParam(':sem_id', $input['sem_id']);
    $checkStmt->execute();
    if ($checkStmt->fetchColumn() > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Semester ID already exists. Please use a unique Semester ID.'
        ]);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO semester_tbl (sem_id, sem_name, year_id) VALUES (:sem_id, :sem_name, :year_id)");
    $stmt->bindParam(':sem_id', $input['sem_id']);
    $stmt->bindParam(':sem_name', $input['sem_name']);
    $stmt->bindParam(':year_id', $input['year_id']);

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Semester added successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to add semester'
        ]);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
