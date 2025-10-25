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

// Auth (Admin only)
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
  echo json_encode(['msg' => 'Unauthorized']);
  exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');

if (empty($email)) {
  echo json_encode(['msg' => 'Missing email']);
  exit;
}

// Connect
$conn = new mysqli('localhost', 'root', '', 'scheduler_db');
if ($conn->connect_error) {
  echo json_encode(['msg' => 'DB connection failed: ' . $conn->connect_error]);
  exit;
}

// Delete
$stmt = $conn->prepare("DELETE FROM ValidEmails WHERE email = ?");
$stmt->bind_param("s", $email);
if ($stmt->execute() && $stmt->affected_rows > 0) {
  echo json_encode(['msg' => 'Email removed']);
} else {
  echo json_encode(['msg' => 'Remove failed or email not found: ' . $stmt->error]);
}

$conn->close();
?>