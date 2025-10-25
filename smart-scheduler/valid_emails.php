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

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  echo json_encode(['msg' => 'Only GET allowed']);
  exit;
}

// Connect
$conn = new mysqli('localhost', 'root', '', 'scheduler_db');
if ($conn->connect_error) {
  echo json_encode(['msg' => 'DB connection failed: ' . $conn->connect_error]);
  exit;
}

// Fetch
$result = $conn->query("SELECT email, role, addedAt FROM ValidEmails ORDER BY addedAt DESC");

$emails = [];
while ($row = $result->fetch_assoc()) {
  $emails[] = $row;
}

echo json_encode($emails);

$conn->close();
?>