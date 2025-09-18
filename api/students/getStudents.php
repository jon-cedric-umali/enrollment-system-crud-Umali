<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';
    // Join students with programtbl to get program name
    $stmt = $pdo->prepare("
        SELECT 
            s.stud_id, s.name, s.allowance,
            p.program_id, p.program_name 
        FROM student_tbl s
        LEFT JOIN program_tbl p ON s.program_id = p.program_id
    ");
    $stmt->execute();
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode([
        'success' => true,
        'data' => $students
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

