<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    $input = json_decode(file_get_contents('php://input'), true);
    if (empty($input['subject_id']) || !isset($input['subject_name'])) {
        echo json_encode([
            'success' => false,
            'message' => 'subject_id and subject_name are required.'
        ]);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE subject_tbl SET subject_name = :subject_name WHERE subject_id = :subject_id");
    $stmt->execute([
        ':subject_name' => $input['subject_name'],
        ':subject_id' => $input['subject_id']
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Subject updated successfully.'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
