<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);
    if (empty($input['stud_id']) || empty($input['name']) || !isset($input['allowance'])) {
        echo json_encode([
            'success' => false,
            'message' => 'stud_id, name, and allowance fields are required'
        ]);
        exit;
    }
    $stmt = $pdo->prepare("INSERT INTO student_tbl (stud_id, name, allowance) VALUES (:stud_id, :name, :allowance)");
    $stmt->bindParam(':stud_id', $input['stud_id']);
    $stmt->bindParam(':name', $input['name']);
    $stmt->bindParam(':allowance', $input['allowance']);
    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Student added successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to insert student'
        ]);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
