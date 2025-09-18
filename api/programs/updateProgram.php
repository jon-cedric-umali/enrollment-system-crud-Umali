<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['program_id'])) {
        echo json_encode(['success' => false, 'message' => 'Program ID is required']);
        exit;
    }
    
    $program_id = $input['program_id'];
    $fields = [];
    $values = [];

    if (isset($input['program_name'])) {
        $fields[] = 'program_name = ?';
        $values[] = $input['program_name'];
    }

    if (empty($fields)) {
        echo json_encode(['success' => false, 'message' => 'No fields to update']);
        exit;
    }

    $values[] = $program_id;

    $sql = "UPDATE program_tbl SET " . implode(', ', $fields) . " WHERE program_id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);

    echo json_encode(['success' => true, 'message' => 'Program updated successfully']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
