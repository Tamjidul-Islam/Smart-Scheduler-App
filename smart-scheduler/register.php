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

$input = json_decode(file_get_contents('php://input'), true);
$fullName = trim($input['fullName'] ?? '');
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';
$role = trim($input['role'] ?? '');

if (empty($fullName) || empty($email) || empty($password) || empty($role)) {
  echo json_encode(['msg' => 'Missing fields']);
  exit;
}

// Connect to MySQL
$conn = new mysqli('localhost', 'root', '', 'scheduler_db');
if ($conn->connect_error) {
  echo json_encode(['msg' => 'DB connection failed: ' . $conn->connect_error]);
  exit;
}

// Check ValidEmails
$stmt = $conn->prepare("SELECT * FROM ValidEmails WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows === 0) {
  echo json_encode(['msg' => 'Email not authorized for registration']);
  $conn->close();
  exit;
}

// Check if user exists
$stmt = $conn->prepare("SELECT * FROM Users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows > 0) {
  echo json_encode(['msg' => 'User already exists']);
  $conn->close();
  exit;
}

// Hash password
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

// Validate and sanitize role - ensure it's a valid string
$validRoles = ['student', 'cr', 'faculty', 'admin'];
if (!in_array($role, $validRoles)) {
  echo json_encode(['msg' => 'Invalid role selected']);
  $conn->close();
  exit;
}

// Ensure role is stored as string, not number
$roleString = (string)$role;
$isCR = ($role === 'cr') ? 1 : 0;
$batchId = 1;

$stmt = $conn->prepare("INSERT INTO Users (fullName, email, password, role, batchId, isCR) VALUES (?, ?, ?, ?, ?, ?)");
// Format: s=string, s=string, s=string, s=string, i=int, i=int
// Params: fullName, email,   password, role,       batchId, isCR
$stmt->bind_param("ssssii", $fullName, $email, $hashedPassword, $roleString, $batchId, $isCR);
if ($stmt->execute()) {
  $userId = $conn->insert_id;
  echo json_encode([
    'msg' => 'Registration successful',
    'user' => [
      'id' => $userId,
      'email' => $email,
      'role' => $role,
      'batchId' => $batchId,
      'isCR' => ($role === 'cr')
    ]
  ]);
} else {
  echo json_encode(['msg' => 'Registration failed: ' . $stmt->error]);
}

$conn->close();
?>