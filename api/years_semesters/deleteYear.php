<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $input = json_decode(file_get_contents('php://input'), true);

    if (empty($input['id'])) {
        echo json_encode([
            'success' => false,
            'message' => 'Year ID is required'
        ]);
        exit;
    }
    
    $year_id = $input['id'];

    // Optional: Check for constraints, e.g., if semesters reference this year, avoid deletion

    $stmt = $pdo->prepare("DELETE FROM year_tbl WHERE year_id = ?");
    $stmt->execute([$year_id]);

    echo json_encode([
        'success' => true,
        'message' => 'Academic year deleted successfully'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
