SET NAMES utf8mb4;

SET @role_user := UUID();
SET @role_admin := UUID();
SET @role_moderator := UUID();
SET @role_support := UUID();
SET @role_company := UUID();
SET @role_journalist := UUID();
SET @role_advertiser := UUID();

INSERT INTO roles (id, slug, name, created_at, updated_at) VALUES
(@role_user, 'user', 'Usuário', NOW(), NOW()),
(@role_company, 'company', 'Empresa', NOW(), NOW()),
(@role_moderator, 'moderator', 'Moderador', NOW(), NOW()),
(@role_journalist, 'journalist', 'Jornalista/Colunista', NOW(), NOW()),
(@role_support, 'support', 'Suporte', NOW(), NOW()),
(@role_advertiser, 'advertiser', 'Anunciante', NOW(), NOW()),
(@role_admin, 'admin', 'Administrador', NOW(), NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name), updated_at = NOW();

SET @admin_user := UUID();
INSERT INTO users (
  id, name, email, phone, handle, password_hash, status, email_verified_at, created_at, updated_at
) VALUES (
  @admin_user,
  'Admin ConectaBambuí',
  'admin@conectabambui.local',
  '+5537999999999',
  'admin',
  '$argon2id$v=19$m=65536,t=4,p=1$aXMvaGppLjBWcjlpZFphRA$QNk85i3t2Kyk7fnwoQIPpKgk3rF1YzrzWe27KrXTuGE',
  'active',
  NOW(),
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE updated_at = NOW();

INSERT INTO user_profiles (
  user_id, bio, city, bairro, profession, interests_json, verified, onboarding_completed, created_at, updated_at
) VALUES (
  @admin_user,
  'Conta administrativa para testes locais.',
  'Bambuí/MG',
  'Centro',
  'Administração',
  JSON_ARRAY('comunidade','tecnologia','negócios'),
  1,
  1,
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE updated_at = NOW();

INSERT IGNORE INTO user_roles (user_id, role_id, created_at) VALUES
(@admin_user, @role_admin, NOW()),
(@admin_user, @role_user, NOW());

INSERT INTO posts (id, author_id, content, visibility, created_at, updated_at) VALUES
(UUID(), @admin_user, 'Bem-vindo ao ConectaBambuí! Este é o primeiro post de exemplo.', 'public', NOW(), NOW()),
(UUID(), @admin_user, 'Dica: explore o feed, grupos, eventos e o marketplace local.', 'public', NOW(), NOW());
