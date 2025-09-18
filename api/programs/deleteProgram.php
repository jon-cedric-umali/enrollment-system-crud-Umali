<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);
    if (!isset($input['id'])) {
        echo json_encode(['success' => false, 'message' => 'Program ID is required']);
        exit;
    }
    $program_id = $input['id'];
    $stmt = $pdo->prepare('DELETE FROM program_tbl WHERE program_id = ?');
    $stmt->execute([$program_id]);
    echo json_encode([
        'success' => true,
        'message' => 'Program deleted successfully'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
