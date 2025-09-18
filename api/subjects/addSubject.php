<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    $input = json_decode(file_get_contents('php://input'), true);
    if (empty($input['subject_id']) || empty($input['subject_name']) || empty($input['sem_id'])) {
        echo json_encode([
            'success' => false,
            'message' => 'subject_id, subject_name, and sem_id are required.'
        ]);
        exit;
    }

    // Check for duplicate subject_id
    $check = $pdo->prepare("SELECT COUNT(*) FROM subject_tbl WHERE subject_id = :subject_id");
    $check->execute([':subject_id' => $input['subject_id']]);
    if ($check->fetchColumn() > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Subject ID already exists.'
        ]);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO subject_tbl (subject_id, subject_name, sem_id) VALUES (:subject_id, :subject_name, :sem_id)");
    $stmt->execute([
        ':subject_id' => $input['subject_id'],
        ':subject_name' => $input['subject_name'],
        ':sem_id' => $input['sem_id']
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Subject added successfully.'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
