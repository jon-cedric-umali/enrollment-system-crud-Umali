<?php
header('Content-Type: application/json');

try {
    require_once '../../config/dbconnection.php';

    $input = json_decode(file_get_contents('php://input'), true);
    $semesterId = isset($input['semester_id']) ? intval($input['semester_id']) : 0;

    if (!$semesterId) {
        echo json_encode(['success' => false, 'message' => 'Semester ID is required']);
        exit;
    }

    // Optional: check if any student enrollment or subjects are linked to this semester
    // and disallow deletion if so, to enforce foreign key constraints

    // Delete semester record
    $stmt = $pdo->prepare("DELETE FROM semester_tbl WHERE sem_id = ?");
    $stmt->execute([$semesterId]);

    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true, 'message' => 'Semester deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Semester not found or already deleted']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
