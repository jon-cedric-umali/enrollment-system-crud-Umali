<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);
    if (!isset($input['id'])) {
        echo json_encode(['success' => false, 'message' => 'Student ID is required']);
        exit;
    }
    $stud_id = $input['id'];
    $stmt = $pdo->prepare('DELETE FROM student_tbl WHERE stud_id = ?');
    $stmt->execute([$stud_id]);
    echo json_encode([
        'success' => true,
        'message' => 'Student deleted successfully'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
