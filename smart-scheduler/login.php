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

session_start(); // Start session

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
  } else {
    echo json_encode(['msg' => 'Only POST allowed']);
  }
  exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if (empty($email) || empty($password)) {
  echo json_encode(['msg' => 'Missing fields']);
  exit;
}

// Connect
$conn = new mysqli('localhost', 'root', '', 'scheduler_db');
if ($conn->connect_error) {
  echo json_encode(['msg' => 'DB connection failed: ' . $conn->connect_error]);
  exit;
}

// Fetch user
$stmt = $conn->prepare("SELECT userId, email, password, role, batchId, isCR FROM Users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if (!$user || !password_verify($password, $user['password'])) {
  echo json_encode(['msg' => 'Invalid credentials']);
  $conn->close();
  exit;
}

// Set session and return user data
$_SESSION['user'] = [
  'id' => $user['userId'],
  'email' => $user['email'],
  'role' => (string)$user['role'],  // Ensure role is string
  'batchId' => $user['batchId'],
  'isCR' => (bool)$user['isCR']
];

// Mock token
$token = base64_encode($email . time());

echo json_encode([
  'msg' => 'Login successful',
  'token' => $token,
  'user' => [
    'id' => $user['userId'],
    'email' => $user['email'],
    'role' => (string)$user['role'],  // Ensure role is string
    'batchId' => $user['batchId'],
    'isCR' => (bool)$user['isCR']
  ]
]);

$conn->close();
?>