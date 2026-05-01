<?php
include 'db_connect.php'; // Include the database connection script

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Extract form data
    $product_name = $_POST['product_name'];
    $firstname = $_POST['firstname'];
    $lastname = $_POST['lastname'];
    $email = $_POST['email'];
    $address = $_POST['address'];
    $city = $_POST['city'];
    $phone = $_POST['phone'];
    $quantity = $_POST['quantity'];
    $total_price = $_POST['total_price'];

    // Prepare SQL query to insert data into database
    $sql = "INSERT INTO orders (product_name, firstname, lastname, email, address, city, phone, quantity, total_price)
            VALUES ('$product_name', '$firstname', '$lastname', '$email', '$address', '$city', '$phone', '$quantity', '$total_price')";

    // Execute SQL query
    if ($conn->query($sql) === TRUE) {
        // Redirect to a success page
        header("Location: success.html");
        exit();
    } else {
        echo "Error: " . $sql . "<br>" . $conn->error;
    }
}

$conn->close();
?>
