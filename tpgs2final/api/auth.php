<?php
ob_start();
require_once 'config.php';

$mysqli = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
$mysqli->set_charset(DB_CHARSET);

header('Content-Type: application/json');

$response = ['success' => false, 'message' => 'Usuario o contraseña incorrectos'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $email = $input['usuario'] ?? $_POST['usuario'] ?? '';
    $password = $input['password'] ?? $_POST['password'] ?? '';

    if (!empty($email) && !empty($password)) {
        
        $stmt = $mysqli->prepare("SELECT id, nombre, usuario, rol FROM usuarios WHERE usuario = ? AND password = ?");
        $stmt->bind_param("ss", $email, $password);
        
        $stmt->execute();
        $result = $stmt->get_result();

        if ($user = $result->fetch_assoc()) {
            // Login Exitoso
            $response = [
                'success' => true,
                'message' => 'Bienvenido',
                'user' => $user // Devolvemos datos del usuario
            ];
        }
    }
}

ob_clean();
echo json_encode($response);
?>