<?php
header('Content-Type: application/json');

try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);

    if (empty($input['program_id']) || empty($input['program_name']) || empty($input['ins_id'])) {
        echo json_encode([
            'success' => false,
            'message' => 'program_id, program_name, and ins_id fields are required'
        ]);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO program_tbl (program_id, program_name, ins_id) VALUES (:program_id, :program_name, :ins_id)");
    $stmt->bindParam(':program_id', $input['program_id']);
    $stmt->bindParam(':program_name', $input['program_name']);
    $stmt->bindParam(':ins_id', $input['ins_id']);

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Program added successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to insert program'
        ]);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
