INSERT INTO conversations (user_id, ph_id) VALUES (
    (SELECT user_id FROM users WHERE email = 'aymane.arrouji@gmail.com'),
    (SELECT user_id FROM pharmacies WHERE name = 'Pharmacie Centrale' LIMIT 1)
);