<?php
require_once 'config.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

$conn = get_db_connection();

switch ($action) {
    case 'get_destinations':
        $result = $conn->query("SELECT * FROM destinations ORDER BY id DESC");
        $destinations = [];
        while ($row = $result->fetch_assoc()) {
            $destinations[] = $row;
        }
        echo json_encode($destinations);
        break;

    case 'add_destination':
        if (!isset($_SESSION['admin_id'])) {
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            break;
        }
        $title = $_POST['title'];
        $category = $_POST['category'];
        $price = $_POST['price'];
        $image = $_POST['image'];
        $days = $_POST['days'] ?? '5 Days';
        $rating = $_POST['rating'] ?? 4.5;

        $stmt = $conn->prepare("INSERT INTO destinations (title, category, price, image, days, rating) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssdssd", $title, $category, $price, $image, $days, $rating);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => $conn->error]);
        }
        break;

    case 'get_bookings':
        if (!isset($_SESSION['admin_id'])) {
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            break;
        }
        $result = $conn->query("SELECT * FROM bookings ORDER BY created_at DESC");
        $bookings = [];
        while ($row = $result->fetch_assoc()) {
            $bookings[] = $row;
        }
        echo json_encode($bookings);
        break;

    case 'create_booking':
        $destination = $_POST['destination'];
        $traveler_name = $_POST['traveler_name'];
        $email = $_POST['email'];
        $date = $_POST['date'];
        $guests = $_POST['guests'];

        $stmt = $conn->prepare("INSERT INTO bookings (destination, traveler_name, email, travel_date, guests) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssi", $destination, $traveler_name, $email, $date, $guests);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => $conn->error]);
        }
        break;

    case 'get_stats':
        if (!isset($_SESSION['admin_id'])) {
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            break;
        }
        $bookings_count = $conn->query("SELECT COUNT(*) as count FROM bookings")->fetch_assoc()['count'];
        $destinations_count = $conn->query("SELECT COUNT(*) as count FROM destinations")->fetch_assoc()['count'];
        echo json_encode([
            'bookings' => $bookings_count,
            'destinations' => $destinations_count,
            'users' => 1234 // Mock user count
        ]);
        break;

    default:
        echo json_encode(['error' => 'Invalid action']);
        break;
}

$conn->close();
?>
