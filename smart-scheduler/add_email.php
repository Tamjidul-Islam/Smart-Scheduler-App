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
$role = trim($input['role'] ?? '');

if (empty($email) || empty($role)) {
  echo json_encode(['msg' => 'Missing fields']);
  exit;
}

// Connect
$conn = new mysqli('localhost', 'root', '', 'scheduler_db');
if ($conn->connect_error) {
  echo json_encode(['msg' => 'DB connection failed: ' . $conn->connect_error]);
  exit;
}

// Check if exists
$stmt = $conn->prepare("SELECT * FROM ValidEmails WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows > 0) {
  echo json_encode(['msg' => 'Email already added']);
  $conn->close();
  exit;
}

// Insert
$stmt = $conn->prepare("INSERT INTO ValidEmails (email, role) VALUES (?, ?)");
$stmt->bind_param("ss", $email, $role);
if ($stmt->execute()) {
  echo json_encode(['msg' => 'Email added']);
} else {
  echo json_encode(['msg' => 'Add failed: ' . $stmt->error]);
}

$conn->close();
?>