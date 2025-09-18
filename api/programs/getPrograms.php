<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    $stmt = $pdo->prepare("SELECT
            p.program_id,
            p.program_name,
            p.ins_id,
            i.ins_name AS institute_name
        FROM program_tbl p
        LEFT JOIN institute_tbl i ON i.ins_id = p.ins_id
        ORDER BY p.program_id ASC");
    $stmt->execute();
    $programs = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode([
        'success' => true,
        'data' => $programs
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
