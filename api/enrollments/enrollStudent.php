<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    $input = json_decode(file_get_contents('php://input'), true);
    $stud_id = isset($input['studid']) ? intval($input['studid']) : 0;
    $program_id = isset($input['programid']) ? intval($input['programid']) : null;
    $subject_ids = isset($input['subject_ids']) ? $input['subject_ids'] : [];

    if (!$stud_id || !$program_id || !is_array($subject_ids) || count($subject_ids) === 0) {
        echo json_encode(['success' => false, 'message' => 'Incomplete enrollment data']);
        exit;
    }

    $pdo->beginTransaction();

    // Update student's program
    $updateStmt = $pdo->prepare("UPDATE student_tbl SET program_id = :program_id WHERE stud_id = :stud_id");
    $updateStmt->execute([':program_id' => $program_id, ':stud_id' => $stud_id]);

    // Insert enrollments, avoid duplicate key errors (optional)
    $insertStmt = $pdo->prepare("INSERT IGNORE INTO student_load (stud_id, subject_id) VALUES (:stud_id, :subject_id)");
    foreach ($subject_ids as $subject_id) {
        $insertStmt->execute([
            ':stud_id' => $stud_id,
            ':subject_id' => intval($subject_id)
        ]);
    }

    $pdo->commit();

    echo json_encode(['success' => true, 'message' => 'Student enrolled successfully']);
} catch (PDOException $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
