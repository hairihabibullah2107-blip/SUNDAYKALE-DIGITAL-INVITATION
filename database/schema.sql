-- SUNDAYKALE Digital Invitation — MySQL 8 schema
-- Foundation only: review credentials and run on a staging database before production.

CREATE DATABASE IF NOT EXISTS sundaykale_invitation
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sundaykale_invitation;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin','admin','customer') NOT NULL DEFAULT 'customer',
  status ENUM('active','suspended','pending') NOT NULL DEFAULT 'active',
  email_verified_at DATETIME NULL,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role_status (role,status)
) ENGINE=InnoDB;

CREATE TABLE plans (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NULL,
  price BIGINT UNSIGNED NOT NULL DEFAULT 0,
  duration_days SMALLINT UNSIGNED NULL,
  features JSON NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE templates (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(170) NOT NULL UNIQUE,
  event_type ENUM('wedding','birthday','aqiqah','khitan','graduation','engagement','corporate','family','other') NOT NULL,
  description TEXT NULL,
  thumbnail_path VARCHAR(500) NULL,
  preview_path VARCHAR(500) NULL,
  theme_config JSON NULL,
  base_price BIGINT UNSIGNED NOT NULL DEFAULT 0,
  is_premium BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_templates_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_templates_catalog (event_type,is_published,sort_order)
) ENGINE=InnoDB;

CREATE TABLE invitations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_id BIGINT UNSIGNED NOT NULL,
  template_id BIGINT UNSIGNED NULL,
  plan_id BIGINT UNSIGNED NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  event_type VARCHAR(40) NOT NULL,
  title VARCHAR(180) NOT NULL,
  status ENUM('draft','review','published','archived','expired') NOT NULL DEFAULT 'draft',
  event_start_at DATETIME NULL,
  event_end_at DATETIME NULL,
  timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Makassar',
  venue_name VARCHAR(180) NULL,
  venue_address TEXT NULL,
  maps_url VARCHAR(1000) NULL,
  content JSON NOT NULL,
  published_at DATETIME NULL,
  expires_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_invitations_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_invitations_template FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE SET NULL,
  CONSTRAINT fk_invitations_plan FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE SET NULL,
  INDEX idx_invitations_owner_status (owner_id,status),
  INDEX idx_invitations_event_date (event_start_at),
  INDEX idx_invitations_public (slug,status,published_at)
) ENGINE=InnoDB;

CREATE TABLE invitation_media (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invitation_id BIGINT UNSIGNED NOT NULL,
  uploaded_by BIGINT UNSIGNED NULL,
  media_type ENUM('cover','gallery','music','background','other') NOT NULL DEFAULT 'gallery',
  storage_path VARCHAR(500) NOT NULL,
  original_name VARCHAR(255) NULL,
  mime_type VARCHAR(120) NOT NULL,
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_media_invitation FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE,
  CONSTRAINT fk_media_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_media_invitation (invitation_id,media_type,sort_order)
) ENGINE=InnoDB;

CREATE TABLE guests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invitation_id BIGINT UNSIGNED NOT NULL,
  guest_name VARCHAR(180) NOT NULL,
  guest_token CHAR(64) NOT NULL UNIQUE,
  phone VARCHAR(30) NULL,
  group_name VARCHAR(100) NULL,
  max_attendance SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  invitation_sent_at DATETIME NULL,
  checked_in_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_guests_invitation FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE,
  INDEX idx_guests_invitation (invitation_id,guest_name),
  INDEX idx_guests_checkin (invitation_id,checked_in_at)
) ENGINE=InnoDB;

CREATE TABLE rsvps (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invitation_id BIGINT UNSIGNED NOT NULL,
  guest_id BIGINT UNSIGNED NULL,
  guest_name VARCHAR(180) NOT NULL,
  attendance ENUM('attending','not_attending','undecided') NOT NULL DEFAULT 'undecided',
  guest_count SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  message TEXT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rsvps_invitation FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE,
  CONSTRAINT fk_rsvps_guest FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE SET NULL,
  INDEX idx_rsvps_invitation (invitation_id,submitted_at),
  INDEX idx_rsvps_attendance (invitation_id,attendance)
) ENGINE=InnoDB;

CREATE TABLE payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  invitation_id BIGINT UNSIGNED NULL,
  plan_id BIGINT UNSIGNED NULL,
  invoice_number VARCHAR(80) NOT NULL UNIQUE,
  amount BIGINT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'IDR',
  payment_method VARCHAR(60) NULL,
  provider VARCHAR(60) NULL,
  provider_reference VARCHAR(180) NULL,
  status ENUM('pending','paid','failed','expired','refunded') NOT NULL DEFAULT 'pending',
  paid_at DATETIME NULL,
  expires_at DATETIME NULL,
  provider_payload JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_payments_invitation FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE SET NULL,
  CONSTRAINT fk_payments_plan FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE SET NULL,
  INDEX idx_payments_user_status (user_id,status),
  INDEX idx_payments_provider_ref (provider,provider_reference)
) ENGINE=InnoDB;

CREATE TABLE site_settings (
  setting_key VARCHAR(120) PRIMARY KEY,
  setting_value JSON NOT NULL,
  updated_by BIGINT UNSIGNED NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_settings_user FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_id BIGINT UNSIGNED NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id BIGINT UNSIGNED NULL,
  ip_address VARCHAR(45) NULL,
  user_agent VARCHAR(500) NULL,
  metadata JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_audit_entity (entity_type,entity_id,created_at),
  INDEX idx_audit_actor (actor_id,created_at)
) ENGINE=InnoDB;

INSERT INTO plans (name,slug,description,price,duration_days,features,is_active,sort_order)
VALUES
('Personal','personal','Undangan digital personal untuk satu acara',99000,NULL,
 JSON_ARRAY('Template premium','Detail acara','RSVP','Ucapan tamu','Galeri foto'),TRUE,1),
('Signature','signature','Pengalaman undangan dengan fitur lebih lengkap',179000,NULL,
 JSON_ARRAY('Semua fitur Personal','Galeri lebih banyak','Musik latar','Manajemen tamu','QR check-in'),TRUE,2);


-- Starter catalog. These records are editable from the administrator API.
INSERT INTO templates (name,slug,event_type,description,base_price,is_premium,is_published,sort_order,theme_config)
VALUES
('The Garden Edit','the-garden-edit','wedding','Romantic editorial botanical invitation.',149000,1,1,1,JSON_OBJECT('tone','rose','layout','editorial')),
('Modern Heirloom','modern-heirloom','wedding','Modern typography with timeless details.',179000,1,1,2,JSON_OBJECT('tone','plum','layout','modern')),
('Sunday in Bloom','sunday-in-bloom','birthday','Expressive and joyful birthday invitation.',99000,0,1,3,JSON_OBJECT('tone','sage','layout','playful')),
('Little Moments','little-moments','aqiqah','Warm family celebration invitation.',99000,0,1,4,JSON_OBJECT('tone','sand','layout','soft')),
('Sunday Classic','sunday-classic','khitan','Clean and classic celebration invitation.',99000,0,1,5,JSON_OBJECT('tone','gold','layout','classic')),
('The Celebration','the-celebration','graduation','Minimal modern graduation invitation.',99000,0,1,6,JSON_OBJECT('tone','blue','layout','minimal')),
('Together, Always','together-always','engagement','Elegant engagement announcement.',129000,0,1,7,JSON_OBJECT('tone','rose','layout','editorial')),
('The Gathering','the-gathering','corporate','Professional event invitation.',199000,1,1,8,JSON_OBJECT('tone','plum','layout','corporate')),
('Family Table','family-table','family','Warm invitation for family occasions.',99000,0,1,9,JSON_OBJECT('tone','sand','layout','warm'))
ON DUPLICATE KEY UPDATE name=VALUES(name),description=VALUES(description),base_price=VALUES(base_price),is_premium=VALUES(is_premium),is_published=VALUES(is_published),sort_order=VALUES(sort_order),theme_config=VALUES(theme_config);
