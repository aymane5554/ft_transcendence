INSERT INTO conversations (user_id, ph_id) VALUES (
    (SELECT user_id FROM users WHERE email = 'aymane.arrouji@gmail.com'),
    (SELECT user_id FROM pharmacies WHERE ph_id = 'b5dee367-2262-47a5-b497-e71516375503' LIMIT 1)
);