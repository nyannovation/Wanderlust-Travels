<?php
// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root'); // Change this to your cPanel DB user
define('DB_PASS', '');     // Change this to your cPanel DB password
define('DB_NAME', 'wanderlust_db');

// Create connection
function get_db_connection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }
    return $conn;
}

// Start session
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}
?>
