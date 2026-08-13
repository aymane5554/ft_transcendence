INSERT INTO conversations (user_id, ph_id) VALUES (
    (SELECT user_id FROM users WHERE email = 'aymane.arrouji@gmail.com'),
    (SELECT ph_id FROM pharmacies WHERE id = '12ba3140-533b-4a02-9384-76dc4caa65d3' LIMIT 1)
);