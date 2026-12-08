USE ucu_lost_found;

-- Password for both is: 123456 (hashed with bcrypt, you will re-hash in your code, this is just sample)
INSERT INTO users (name, email, password_hash, role) VALUES
('Test Student', 'student@test.com', '$2a$10$examplehashstudent', 'student'),
('Test Admin', 'admin@test.com', '$2a$10$examplehashadmin', 'admin');

INSERT INTO items (reporter_id, type, title, category, public_description, private_identifying_details, date_lost_found, campus_location) VALUES
(1, 'lost', 'Black Laptop Bag', 'Electronics', 'Black bag lost near library', 'Has sticker inside with initials J.K', '2026-11-20', 'Main Library'),
(2, 'found', 'Student ID Card', 'ID Card', 'Found ID near canteen', 'ID number ends with 4567', '2026-11-25', 'Canteen');