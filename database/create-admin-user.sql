-- Admin-User erstellen
-- Ersetze 'deine@email.com' mit deiner tatsächlichen E-Mail-Adresse

-- Option 1: Per E-Mail (empfohlen)
UPDATE user_profiles 
SET role = 'admin' 
WHERE id = (
  SELECT id FROM auth.users 
  WHERE email = 'deine@email.com' 
  LIMIT 1
);

-- Option 2: Per User-ID (wenn du die UUID kennst)
-- UPDATE user_profiles 
-- SET role = 'admin' 
-- WHERE id = 'deine-user-uuid-hier';

-- Prüfe ob es funktioniert hat:
SELECT id, email, role 
FROM user_profiles 
JOIN auth.users ON auth.users.id = user_profiles.id
WHERE role = 'admin';

