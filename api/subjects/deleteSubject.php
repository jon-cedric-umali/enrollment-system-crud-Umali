<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    $input = json_decode(file_get_contents('php://input'), true);
    if (empty($input['id'])) {
        echo json_encode([
            'success' => false,
            'message' => 'Subject ID is required.'
        ]);
        exit;
    }

    // Optionally check if any students are enrolled in this subject before deleting
    $checkRel = $pdo->prepare("SELECT COUNT(*) FROM enrollment_tbl WHERE subject_id = :subject_id");
    $checkRel->execute([':subject_id' => $input['id']]);
    if ($checkRel->fetchColumn() > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Cannot delete subject with enrolled students.'
        ]);
        exit;
    }

    $stmt = $pdo->prepare("DELETE FROM subject_tbl WHERE subject_id = :subject_id");
    $stmt->execute([':subject_id' => $input['id']]);

    echo json_encode([
        'success' => true,
        'message' => 'Subject deleted successfully.'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
