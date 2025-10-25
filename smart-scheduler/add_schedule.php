<?php
session_start();
header('Content-Type: application/json');

if (isset($_SERVER['HTTP_ORIGIN'])) {
  $allowedOrigin = $_SERVER['HTTP_ORIGIN'];
  header('Access-Control-Allow-Origin: ' . $allowedOrigin);
  header('Access-Control-Allow-Credentials: true');
  header('Access-Control-Max-Age: 86400');
} else {
  header('Access-Control-Allow-Origin: http://localhost');
  header('Access-Control-Allow-Credentials: true');
}

header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
  } else {
    echo json_encode(['msg' => 'Only POST allowed']);
  }
  exit;
}

// Auth check
if (!isset($_SESSION['user'])) {
  echo json_encode(['msg' => 'Unauthorized']);
  exit;
}

$sessionUser = $_SESSION['user'];
$role = strtolower((string)($sessionUser['role'] ?? ''));
$isCR = !empty($sessionUser['isCR']);
$allowedRoles = ['admin', 'faculty', 'cr'];

if (!in_array($role, $allowedRoles, true) && !$isCR) {
  echo json_encode(['msg' => 'Unauthorized - Admin/Faculty/CR only']);
  exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$batchId = intval($input['batchId'] ?? 0);
$teacher = trim($input['teacher'] ?? '');
$date = $input['date'] ?? '';
$time = $input['time'] ?? '';
$subject = trim($input['subject'] ?? '');

if ($batchId <= 0 || empty($date) || empty($time) || empty($subject)) {
  echo json_encode(['msg' => 'Missing fields']);
  exit;
}

// Connect
$conn = new mysqli('localhost', 'root', '', 'scheduler_db');
if ($conn->connect_error) {
  echo json_encode(['msg' => 'DB connection failed: ' . $conn->connect_error]);
  exit;
}

// Insert
$stmt = $conn->prepare("INSERT INTO ClassSchedules (batchId, teacher, date, time, subject) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("issss", $batchId, $teacher, $date, $time, $subject);
if ($stmt->execute()) {
  echo json_encode(['msg' => 'Schedule added', 'scheduleId' => $conn->insert_id]);
} else {
  echo json_encode(['msg' => 'Add failed: ' . $stmt->error]);
}

$conn->close();
?>