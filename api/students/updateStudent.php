<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);
    if (!isset($input['stud_id'])) {
        echo json_encode(['success' => false, 'message' => 'Student ID is required']);
        exit;
    }
    $stud_id = $input['stud_id'];
    $fields = [];
    $values = [];
    if (isset($input['name'])) {
        $fields[] = 'name = ?';
        $values[] = $input['name'];
    }
    if (isset($input['allowance'])) {
        $fields[] = 'allowance = ?';
        $values[] = $input['allowance'];
    }
    if (empty($fields)) {
        echo json_encode(['success' => false, 'message' => 'No fields to update']);
        exit;
    }
    $values[] = $stud_id;
    $sql = "UPDATE student_tbl SET " . implode(', ', $fields) . " WHERE stud_id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    echo json_encode(['success' => true, 'message' => 'Student updated successfully']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
