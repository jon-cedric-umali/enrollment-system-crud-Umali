<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    $input = json_decode(file_get_contents('php://input'), true);
    $studid = isset($input['stud_id']) ? intval($input['stud_id']) : 0;
    $subjectIds = isset($input['subject_id']) ? $input['subject_id'] : [];

    if (!$studid || !is_array($subjectIds) || count($subjectIds) === 0) {
        echo json_encode(['success' => false, 'message' => 'Incomplete removal data']);
        exit;
    }

    $placeholders = str_repeat('?,', count($subjectIds) - 1) . '?';

    $deleteStmt = $pdo->prepare("DELETE FROM student_load WHERE stud_id = ? AND subject_id IN ($placeholders)");
    $params = array_merge([$studid], $subjectIds);
    $deleteStmt->execute($params);

    echo json_encode(['success' => true, 'message' => 'Enrollment removed successfully']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
