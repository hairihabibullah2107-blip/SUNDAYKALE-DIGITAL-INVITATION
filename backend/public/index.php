<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/bootstrap.php';

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-Frame-Options: DENY');

$origin = getenv('CORS_ORIGIN') ?: '';
if ($origin !== '' && isset($_SERVER['HTTP_ORIGIN']) && hash_equals($origin, $_SERVER['HTTP_ORIGIN'])) {
    header('Access-Control-Allow-Origin: '.$origin);
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
    header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
    header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$base = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? ''), '/');
if ($base && str_starts_with($path, $base)) $path = substr($path, strlen($base));
$path = '/' . trim($path, '/');
if ($path === '/index.php') $path = '/';

try {
    if ($path === '/api/v1/health' && $method === 'GET') {
        db()->query('SELECT 1');
        json_response(['data'=>['status'=>'ok','service'=>'SUNDAYKALE API','database'=>'connected']]);
    }

    if ($path === '/api/v1/csrf' && $method === 'GET') {
        if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        json_response(['data'=>['csrf_token'=>$_SESSION['csrf_token']]]);
    }

    if ($path === '/api/v1/auth/register' && $method === 'POST') {
        $input = request_json();
        $name = trim((string)($input['name'] ?? ''));
        $email = strtolower(trim((string)($input['email'] ?? '')));
        $password = (string)($input['password'] ?? '');
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 10) {
            json_response(['error'=>['code'=>'VALIDATION_ERROR','message'=>'Nama, email valid, dan kata sandi minimal 10 karakter wajib diisi.']], 422);
        }
        $stmt = db()->prepare("INSERT INTO users (name,email,password_hash,role,status) VALUES (:name,:email,:hash,'customer','active')");
        try { $stmt->execute(['name'=>$name,'email'=>$email,'hash'=>password_hash($password, PASSWORD_DEFAULT)]); }
        catch (PDOException $e) {
            if ($e->getCode() === '23000') json_response(['error'=>['code'=>'EMAIL_EXISTS','message'=>'Email sudah terdaftar.']], 409);
            throw $e;
        }
        json_response(['data'=>['message'=>'Akun berhasil dibuat. Silakan login.']], 201);
    }

    if ($path === '/api/v1/auth/login' && $method === 'POST') {
        $input = request_json();
        $email = strtolower(trim((string)($input['email'] ?? '')));
        $password = (string)($input['password'] ?? '');
        $stmt = db()->prepare('SELECT id,name,email,password_hash,role,status FROM users WHERE email=:email LIMIT 1');
        $stmt->execute(['email'=>$email]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password_hash']) || $user['status'] !== 'active') {
            json_response(['error'=>['code'=>'LOGIN_FAILED','message'=>'Email atau kata sandi tidak sesuai.']], 401);
        }
        session_regenerate_id(true);
        $_SESSION['user'] = clean_user($user);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        db()->prepare('UPDATE users SET last_login_at=NOW() WHERE id=:id')->execute(['id'=>$user['id']]);
        json_response(['data'=>['user'=>clean_user($user),'csrf_token'=>$_SESSION['csrf_token']]]);
    }

    if ($path === '/api/v1/auth/logout' && $method === 'POST') {
        require_auth();
        require_csrf();
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time()-42000, $p['path'], '', $p['secure'], $p['httponly']);
        }
        session_destroy();
        json_response(['data'=>['message'=>'Berhasil logout.']]);
    }

    if ($path === '/api/v1/me' && $method === 'GET') {
        $user = require_auth();
        json_response(['data'=>['user'=>$user]]);
    }

    if ($path === '/api/v1/templates' && $method === 'GET') {
        $type = trim((string)($_GET['event_type'] ?? ''));
        $sql = 'SELECT id,name,slug,event_type,description,thumbnail_path,preview_path,theme_config,base_price,is_premium FROM templates WHERE is_published=1';
        $params = [];
        if ($type !== '') { $sql .= ' AND event_type=:type'; $params['type']=$type; }
        $sql .= ' ORDER BY sort_order ASC, id DESC LIMIT 100';
        $stmt = db()->prepare($sql); $stmt->execute($params);
        json_response(['data'=>$stmt->fetchAll()]);
    }

    if (preg_match('#^/api/v1/me/invitations/slug/([a-z0-9-]+)$#', $path, $m) && $method === 'GET') {
        $user = require_auth();
        $stmt = db()->prepare('SELECT id,slug,event_type,title,status,event_start_at,event_end_at,timezone,venue_name,venue_address,maps_url,content FROM invitations WHERE slug=:slug AND owner_id=:owner LIMIT 1');
        $stmt->execute(['slug'=>$m[1],'owner'=>$user['id']]);
        $invite = $stmt->fetch();
        if (!$invite) json_response(['error'=>['code'=>'NOT_FOUND','message'=>'Undangan tidak ditemukan.']], 404);
        if (is_string($invite['content'])) $invite['content'] = json_decode($invite['content'], true) ?: [];
        json_response(['data'=>$invite]);
    }

    if (preg_match('#^/api/v1/invitations/([a-z0-9-]+)$#', $path, $m) && $method === 'GET') {
        $stmt = db()->prepare("SELECT slug,event_type,title,event_start_at,event_end_at,timezone,venue_name,venue_address,maps_url,content FROM invitations WHERE slug=:slug AND status='published' AND (expires_at IS NULL OR expires_at>NOW()) LIMIT 1");
        $stmt->execute(['slug'=>$m[1]]);
        $invite = $stmt->fetch();
        if (!$invite) json_response(['error'=>['code'=>'NOT_FOUND','message'=>'Undangan tidak ditemukan atau belum diterbitkan.']], 404);
        if (is_string($invite['content'])) $invite['content'] = json_decode($invite['content'], true) ?: [];
        json_response(['data'=>$invite]);
    }

    if (preg_match('#^/api/v1/invitations/([a-z0-9-]+)/rsvp$#', $path, $m) && $method === 'POST') {
        $input = request_json();
        $name = trim((string)($input['guest_name'] ?? ''));
        $attendance = (string)($input['attendance'] ?? 'undecided');
        $count = (int)($input['guest_count'] ?? 1);
        $message = trim((string)($input['message'] ?? ''));
        if ($name === '' || !in_array($attendance, ['attending','not_attending','undecided'], true) || $count < 1 || $count > 20 || mb_strlen($message) > 2000) {
            json_response(['error'=>['code'=>'VALIDATION_ERROR','message'=>'Data RSVP tidak valid.']], 422);
        }
        $find = db()->prepare("SELECT id FROM invitations WHERE slug=:slug AND status='published' LIMIT 1");
        $find->execute(['slug'=>$m[1]]); $invite = $find->fetch();
        if (!$invite) json_response(['error'=>['code'=>'NOT_FOUND','message'=>'Undangan tidak ditemukan.']], 404);
        $insert = db()->prepare('INSERT INTO rsvps (invitation_id,guest_name,attendance,guest_count,message) VALUES (:id,:name,:attendance,:count,:message)');
        $insert->execute(['id'=>$invite['id'],'name'=>$name,'attendance'=>$attendance,'count'=>$count,'message'=>$message ?: null]);
        json_response(['data'=>['message'=>'Konfirmasi kehadiran berhasil diterima.']], 201);
    }

    if ($path === '/api/v1/me/invitations' && $method === 'GET') {
        $user = require_auth();
        $stmt = db()->prepare('SELECT id,slug,event_type,title,status,event_start_at,venue_name,created_at,updated_at FROM invitations WHERE owner_id=:owner ORDER BY updated_at DESC LIMIT 100');
        $stmt->execute(['owner'=>$user['id']]);
        json_response(['data'=>$stmt->fetchAll()]);
    }

    if ($path === '/api/v1/me/invitations' && $method === 'POST') {
        $user = require_auth(); require_csrf();
        $input = request_json();
        $title = trim((string)($input['title'] ?? ''));
        $slug = strtolower(trim((string)($input['slug'] ?? '')));
        $type = trim((string)($input['event_type'] ?? 'other'));
        $content = $input['content'] ?? [];
        if ($title === '' || !preg_match('/^[a-z0-9-]{3,180}$/',$slug) || !is_array($content)) {
            json_response(['error'=>['code'=>'VALIDATION_ERROR','message'=>'Judul, slug, atau konten undangan tidak valid.']], 422);
        }
        $stmt = db()->prepare("INSERT INTO invitations (owner_id,template_id,slug,event_type,title,status,event_start_at,venue_name,venue_address,maps_url,content) VALUES (:owner,:template,:slug,:type,:title,'draft',:start,:venue,:address,:maps,:content)");
        try {
            $stmt->execute([
                'owner'=>$user['id'],
                'template'=>!empty($input['template_id']) ? (int)$input['template_id'] : null,
                'slug'=>$slug,
                'type'=>$type,
                'title'=>$title,
                'start'=>!empty($input['event_start_at']) ? $input['event_start_at'] : null,
                'venue'=>trim((string)($input['venue_name'] ?? '')) ?: null,
                'address'=>trim((string)($input['venue_address'] ?? '')) ?: null,
                'maps'=>trim((string)($input['maps_url'] ?? '')) ?: null,
                'content'=>json_encode($content, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)
            ]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') json_response(['error'=>['code'=>'SLUG_EXISTS','message'=>'Alamat undangan sudah digunakan.']], 409);
            throw $e;
        }
        json_response(['data'=>['id'=>(int)db()->lastInsertId(),'slug'=>$slug,'status'=>'draft']], 201);
    }

    if (preg_match('#^/api/v1/me/invitations/(\\d+)$#', $path, $m) && $method === 'PATCH') {
        $user = require_auth(); require_csrf();
        $id = (int)$m[1]; $input = request_json();
        $check = db()->prepare('SELECT id FROM invitations WHERE id=:id AND owner_id=:owner LIMIT 1');
        $check->execute(['id'=>$id,'owner'=>$user['id']]);
        if (!$check->fetch()) json_response(['error'=>['code'=>'NOT_FOUND','message'=>'Undangan tidak ditemukan.']], 404);
        $fields = []; $params = ['id'=>$id,'owner'=>$user['id']];
        $map = ['title'=>'title','event_type'=>'event_type','event_start_at'=>'event_start_at','venue_name'=>'venue_name','venue_address'=>'venue_address','maps_url'=>'maps_url'];
        foreach ($map as $key=>$column) {
            if (array_key_exists($key,$input)) { $fields[]=$column.'=:'.$key; $params[$key]=$input[$key]; }
        }
        if (array_key_exists('content',$input) && is_array($input['content'])) {
            $fields[]='content=:content'; $params['content']=json_encode($input['content'], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        }
        if (!$fields) json_response(['data'=>['message'=>'Tidak ada perubahan.']]);
        $sql='UPDATE invitations SET '.implode(', ',$fields).' WHERE id=:id AND owner_id=:owner';
        db()->prepare($sql)->execute($params);
        json_response(['data'=>['message'=>'Undangan berhasil diperbarui.']]);
    }

    if (preg_match('#^/api/v1/me/invitations/(\\d+)/publish$#', $path, $m) && $method === 'POST') {
        $user = require_auth(); require_csrf();
        $stmt = db()->prepare("UPDATE invitations SET status='published', published_at=NOW() WHERE id=:id AND owner_id=:owner AND status IN ('draft','review')");
        $stmt->execute(['id'=>(int)$m[1],'owner'=>$user['id']]);
        if ($stmt->rowCount() < 1) json_response(['error'=>['code'=>'PUBLISH_FAILED','message'=>'Undangan tidak ditemukan atau tidak dapat diterbitkan.']], 404);
        json_response(['data'=>['message'=>'Undangan berhasil diterbitkan.']]);
    }

    if ($path === '/api/v1/admin/invitations' && $method === 'GET') {
        require_auth(['admin','super_admin']);
        $stmt = db()->query("SELECT i.id,i.slug,i.event_type,i.title,i.status,i.event_start_at,i.venue_name,i.created_at,u.name AS owner_name,u.email AS owner_email,(SELECT COUNT(*) FROM rsvps r WHERE r.invitation_id=i.id) AS rsvp_count FROM invitations i JOIN users u ON u.id=i.owner_id ORDER BY i.created_at DESC LIMIT 250");
        json_response(['data'=>$stmt->fetchAll()]);
    }

    if (preg_match('#^/api/v1/admin/invitations/(\\d+)$#', $path, $m) && $method === 'PATCH') {
        require_auth(['admin','super_admin']); require_csrf();
        $input=request_json(); $id=(int)$m[1];
        $allowed=['draft','review','published','archived','expired'];
        if (isset($input['status']) && !in_array($input['status'],$allowed,true)) json_response(['error'=>['code'=>'VALIDATION_ERROR','message'=>'Status tidak valid.']],422);
        $fields=[]; $params=['id'=>$id];
        foreach (['status','title','event_start_at','venue_name','venue_address','maps_url'] as $key) {
            if (array_key_exists($key,$input)) { $fields[]=$key.'=:'.$key; $params[$key]=$input[$key]; }
        }
        if (array_key_exists('content',$input) && is_array($input['content'])) { $fields[]='content=:content'; $params['content']=json_encode($input['content'],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR); }
        if (!$fields) json_response(['data'=>['message'=>'Tidak ada perubahan.']]);
        if (($input['status'] ?? '')==='published') $fields[]='published_at=COALESCE(published_at,NOW())';
        db()->prepare('UPDATE invitations SET '.implode(',',$fields).' WHERE id=:id')->execute($params);
        json_response(['data'=>['message'=>'Undangan berhasil diperbarui.']]);
    }

    if (preg_match('#^/api/v1/admin/invitations/(\\d+)$#', $path, $m) && $method === 'DELETE') {
        require_auth(['super_admin']); require_csrf();
        db()->prepare("UPDATE invitations SET status='archived' WHERE id=:id")->execute(['id'=>(int)$m[1]]);
        json_response(['data'=>['message'=>'Undangan diarsipkan.']]);
    }

    if (preg_match('#^/api/v1/admin/invitations/(\\d+)/rsvps$#', $path, $m) && $method === 'GET') {
        require_auth(['admin','super_admin']);
        $stmt=db()->prepare('SELECT id,guest_name,attendance,guest_count,message,submitted_at FROM rsvps WHERE invitation_id=:id ORDER BY submitted_at DESC LIMIT 1000');
        $stmt->execute(['id'=>(int)$m[1]]);
        json_response(['data'=>$stmt->fetchAll()]);
    }

    if ($path === '/api/v1/admin/templates' && $method === 'GET') {
        require_auth(['admin','super_admin']);
        $stmt=db()->query('SELECT id,name,slug,event_type,description,thumbnail_path,preview_path,theme_config,base_price,is_premium,is_published,sort_order FROM templates ORDER BY sort_order,id DESC');
        json_response(['data'=>$stmt->fetchAll()]);
    }

    if (preg_match('#^/api/v1/admin/templates/(\\d+)$#', $path, $m) && $method === 'PATCH') {
        require_auth(['admin','super_admin']); require_csrf();
        $input=request_json(); $id=(int)$m[1]; $fields=[]; $params=['id'=>$id];
        $map=['name'=>'name','description'=>'description','base_price'=>'base_price','is_premium'=>'is_premium','is_published'=>'is_published','sort_order'=>'sort_order','thumbnail_path'=>'thumbnail_path','preview_path'=>'preview_path','theme_config'=>'theme_config'];
        foreach($map as $key=>$column) {
            if(array_key_exists($key,$input)) {
                $fields[]=$column.'=:'.$key;
                $params[$key]=$key==='theme_config' ? json_encode($input[$key],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR) : $input[$key];
            }
        }
        if(!$fields) json_response(['data'=>['message'=>'Tidak ada perubahan.']]);
        db()->prepare('UPDATE templates SET '.implode(',',$fields).' WHERE id=:id')->execute($params);
        json_response(['data'=>['message'=>'Template berhasil diperbarui.']]);
    }

    if (preg_match('#^/api/v1/admin/templates/(\\d+)$#', $path, $m) && $method === 'DELETE') {
        require_auth(['super_admin']); require_csrf();
        db()->prepare('UPDATE templates SET is_published=0 WHERE id=:id')->execute(['id'=>(int)$m[1]]);
        json_response(['data'=>['message'=>'Template disembunyikan dari katalog.']]);
    }

    if ($path === '/api/v1/admin/overview' && $method === 'GET') {
        require_auth(['admin','super_admin']);
        $counts = db()->query("SELECT COUNT(*) total, SUM(status='published') published, SUM(status='draft') drafts FROM invitations")->fetch();
        $rsvps = db()->query('SELECT COUNT(*) total FROM rsvps')->fetch();
        json_response(['data'=>['invitations'=>$counts,'rsvps'=>$rsvps['total'] ?? 0]]);
    }

    if ($path === '/api/v1/admin/templates' && $method === 'POST') {
        require_auth(['admin','super_admin']); require_csrf();
        $input = request_json();
        $name = trim((string)($input['name'] ?? ''));
        $slug = strtolower(trim((string)($input['slug'] ?? '')));
        $type = (string)($input['event_type'] ?? 'other');
        $allowed = ['wedding','birthday','aqiqah','khitan','graduation','engagement','corporate','family','other'];
        if ($name === '' || !preg_match('/^[a-z0-9-]{3,170}$/',$slug) || !in_array($type,$allowed,true)) {
            json_response(['error'=>['code'=>'VALIDATION_ERROR','message'=>'Nama, slug, atau jenis acara tidak valid.']], 422);
        }
        $stmt = db()->prepare('INSERT INTO templates (name,slug,event_type,description,base_price,is_published,created_by) VALUES (:name,:slug,:type,:description,:price,:published,:user)');
        $stmt->execute(['name'=>$name,'slug'=>$slug,'type'=>$type,'description'=>trim((string)($input['description'] ?? '')),'price'=>max(0,(int)($input['base_price'] ?? 0)),'published'=>!empty($input['is_published']) ? 1 : 0,'user'=>current_user()['id']]);
        json_response(['data'=>['id'=>(int)db()->lastInsertId(),'message'=>'Template berhasil dibuat.']], 201);
    }

    json_response(['error'=>['code'=>'NOT_FOUND','message'=>'Endpoint tidak ditemukan.']], 404);
} catch (Throwable $e) {
    error_log('[SUNDAYKALE API] '.$e->getMessage());
    $debug = filter_var(getenv('APP_DEBUG') ?: 'false', FILTER_VALIDATE_BOOLEAN);
    json_response(['error'=>['code'=>'SERVER_ERROR','message'=>$debug ? $e->getMessage() : 'Terjadi kesalahan server.']], 500);
}
