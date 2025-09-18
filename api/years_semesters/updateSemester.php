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

    $stmt = $pdo->prepare("UPDATE semester_tbl SET sem_name = :sem_name, year_id = :year_id WHERE sem_id = :sem_id");
    $stmt->bindParam(':sem_name', $input['sem_name']);
    $stmt->bindParam(':year_id', $input['year_id']);
    $stmt->bindParam(':sem_id', $input['sem_id']);

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Semester updated successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to update semester'
        ]);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
