<?php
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

header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

session_start(); // For potential auth

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  echo json_encode(['msg' => 'Only GET allowed']);
  exit;
}

// Get batchId from query
$batchId = intval($_GET['batchId'] ?? 1);

// Connect
$conn = new mysqli('localhost', 'root', '', 'scheduler_db');
if ($conn->connect_error) {
  echo json_encode(['msg' => 'DB connection failed: ' . $conn->connect_error]);
  exit;
}

// Fetch schedules
$stmt = $conn->prepare("SELECT * FROM ClassSchedules WHERE batchId = ? ORDER BY date, time");
$stmt->bind_param("i", $batchId);
$stmt->execute();
$result = $stmt->get_result();

$schedules = [];
while ($row = $result->fetch_assoc()) {
  $schedules[] = $row;
}

echo json_encode($schedules);

$conn->close();
?>