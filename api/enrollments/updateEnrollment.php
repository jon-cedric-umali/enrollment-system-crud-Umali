<?php
header('Content-Type: application/json');
try {
    require_once '../../config/dbconnection.php';

    $input = json_decode(file_get_contents('php://input'), true);
    $studid = isset($input['studid']) ? intval($input['studid']) : 0;
    $semesterId = isset($input['semid']) ? intval($input['semid']) : 0;
    $subjectIds = isset($input['subject_ids']) ? $input['subject_ids'] : [];

    if (!$studid || !$semesterId || !is_array($subjectIds)) {
        echo json_encode(['success' => false, 'message' => 'Incomplete update data']);
        exit;
    }

    // Find subjectids for the semester
    $stmt = $pdo->prepare("SELECT subjectid FROM subjecttbl WHERE semid = :semid");
    $stmt->execute([':semid' => $semesterId]);
    $semesterSubjects = $stmt->fetchAll(PDO::FETCH_COLUMN, 0);

    // Delete enrollment for the student for subjectids belonging to this semester
    if (count($semesterSubjects) > 0) {
        $placeholders = str_repeat('?,', count($semesterSubjects) - 1) . '?';
        $deleteStmt = $pdo->prepare("DELETE FROM studentload WHERE studid = ? AND subjectid IN ($placeholders)");
        $params = array_merge([$studid], $semesterSubjects);
        $deleteStmt->execute($params);
    }

    // Insert new enrollment subjects
    $insertStmt = $pdo->prepare("INSERT INTO studentload (studid, subjectid) VALUES (:studid, :subjectid)");
    foreach ($subjectIds as $subj) {
        $insertStmt->execute([':studid' => $studid, ':subjectid' => intval($subj)]);
    }

    echo json_encode(['success' => true, 'message' => 'Enrollment updated successfully']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
