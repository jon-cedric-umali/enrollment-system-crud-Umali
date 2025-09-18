<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    $studentId = isset($_GET['studid']) ? intval($_GET['studid']) : 0;
    if (!$studentId) {
        echo json_encode(['success' => false, 'message' => 'Student ID is required']);
        exit;
    }

    $stmt = $pdo->prepare("
        SELECT 
            sl.load_id, sl.stud_id, sl.subject_id,
            s.subject_name,
            sem.sem_name, 
            y.year_from, y.year_to
        FROM student_load sl
        JOIN subject_tbl s ON sl.subject_id = s.subject_id
        JOIN semester_tbl sem ON s.sem_id = sem.sem_id
        JOIN year_tbl y ON sem.year_id = y.year_id
        WHERE sl.stud_id = :studid
        ORDER BY y.year_from DESC, sem.sem_id ASC, s.subject_id ASC
    ");
    $stmt->execute([':studid' => $studentId]);
    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'data' => $results]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
