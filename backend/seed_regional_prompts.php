<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Dotenv\Dotenv;

$dotenv = Dotenv::createImmutable(__DIR__);
$dotenv->load();

echo "=======================================================\n";
echo " Prompteo: South Asian Photo & Video Prompts Seeder\n";
echo "=======================================================\n\n";

$host = $_ENV['DB_HOST'] ?? '127.0.0.1';
$port = $_ENV['DB_PORT'] ?? '3306';
$dbname = $_ENV['DB_DATABASE'] ?? 'prompteo';
$user = $_ENV['DB_USERNAME'] ?? 'root';
$pass = $_ENV['DB_PASSWORD'] ?? '';

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
    echo "✓ Connected to MySQL database [{$dbname}] at {$host}:{$port}\n\n";
} catch (PDOException $e) {
    fwrite(STDERR, "✗ Database connection failed: " . $e->getMessage() . "\n");
    exit(1);
}

// -----------------------------------------------------------------------------
// Step 1: Ensure All Required Columns Exist in `prompts`
// -----------------------------------------------------------------------------
echo "--- Step 1: Checking schema columns on `prompts` table ---\n";

$requiredColumns = [
    'is_video' => "TINYINT(1) NOT NULL DEFAULT 0 AFTER `status`",
    'copy_count' => "INT NOT NULL DEFAULT 0 AFTER `status`",
    'favourite_count' => "INT NOT NULL DEFAULT 0 AFTER `copy_count`",
    'camera_motion' => "VARCHAR(255) NULL DEFAULT NULL AFTER `best_models`",
    'video_aspect_ratio' => "VARCHAR(50) NULL DEFAULT NULL AFTER `camera_motion`",
    'video_duration' => "VARCHAR(50) NULL DEFAULT NULL AFTER `video_aspect_ratio`",
    'framerate' => "VARCHAR(50) NULL DEFAULT NULL AFTER `video_duration`",
    'seed' => "VARCHAR(50) NULL DEFAULT NULL AFTER `framerate`",
    'style' => "VARCHAR(100) NULL DEFAULT NULL AFTER `seed`",
];

foreach ($requiredColumns as $col => $definition) {
    $check = $pdo->query("SHOW COLUMNS FROM `prompts` LIKE '{$col}'")->fetch();
    if (!$check) {
        $pdo->exec("ALTER TABLE `prompts` ADD COLUMN `{$col}` {$definition}");
        echo "✓ Added column `{$col}` to `prompts` table.\n";
    } else {
        echo "✓ Column `{$col}` exists.\n";
    }
}

// -----------------------------------------------------------------------------
// Step 2: Ensure Categories Exist
// -----------------------------------------------------------------------------
echo "\n--- Step 2: Ensuring Target Categories Exist ---\n";

$targetCategories = [
    [
        'name' => 'Love & Couple',
        'slug' => 'love-couple',
        'description' => 'Romantic, engagement, wedding, and aesthetic South Asian couple photography prompts',
        'icon' => 'heart',
        'sort_order' => 1,
        'status' => 'active',
        'alt_slugs' => ['couple-romantic'],
    ],
    [
        'name' => 'Girls',
        'slug' => 'girls',
        'description' => 'Aesthetic portraits, ethnic silk sarees, and candid lifestyle prompts for South Asian women & girls',
        'icon' => 'person',
        'sort_order' => 2,
        'status' => 'active',
        'alt_slugs' => [],
    ],
    [
        'name' => 'Boys',
        'slug' => 'boys',
        'description' => 'Royal sherwanis, moody street style, and handsome portrait prompts for South Asian men & boys',
        'icon' => 'person',
        'sort_order' => 3,
        'status' => 'active',
        'alt_slugs' => [],
    ],
    [
        'name' => 'Cars',
        'slug' => 'cars',
        'description' => 'Hypercars, sports cars, classic vintage automobiles, and cinematic vehicle rolling shots',
        'icon' => 'car-sport',
        'sort_order' => 4,
        'status' => 'active',
        'alt_slugs' => [],
    ],
    [
        'name' => 'Video Prompts',
        'slug' => 'video-prompts',
        'description' => 'Dynamic AI video generation prompts for Runway Gen-3, Luma Dream Machine, Sora, and Kling',
        'icon' => 'videocam',
        'sort_order' => 5,
        'status' => 'active',
        'alt_slugs' => ['video', 'ai-video'],
    ],
    [
        'name' => 'Cinematic Photography',
        'slug' => 'cinematic-photography',
        'description' => 'Movie-grade anamorphic cinematic scenes, dramatic lighting, and film noir aesthetics',
        'icon' => 'film',
        'sort_order' => 6,
        'status' => 'active',
        'alt_slugs' => [],
    ],
];

$categoryIdMap = [];

foreach ($targetCategories as $cat) {
    $stmt = $pdo->prepare("SELECT id, name, slug FROM `categories` WHERE slug = ? LIMIT 1");
    $stmt->execute([$cat['slug']]);
    $existing = $stmt->fetch();

    if (!$existing && !empty($cat['alt_slugs'])) {
        foreach ($cat['alt_slugs'] as $alt) {
            $stmtAlt = $pdo->prepare("SELECT id, name, slug FROM `categories` WHERE slug = ? LIMIT 1");
            $stmtAlt->execute([$alt]);
            $foundAlt = $stmtAlt->fetch();
            if ($foundAlt) {
                $updateStmt = $pdo->prepare("UPDATE `categories` SET name = ?, slug = ?, description = ?, sort_order = ?, status = 'active', updated_at = NOW() WHERE id = ?");
                $updateStmt->execute([$cat['name'], $cat['slug'], $cat['description'], $cat['sort_order'], $foundAlt['id']]);
                $existing = ['id' => $foundAlt['id'], 'name' => $cat['name'], 'slug' => $cat['slug']];
                break;
            }
        }
    }

    if ($existing) {
        $catId = (int) $existing['id'];
        $stmtUpdate = $pdo->prepare("UPDATE `categories` SET name = ?, description = ?, sort_order = ?, status = 'active', updated_at = NOW() WHERE id = ?");
        $stmtUpdate->execute([$cat['name'], $cat['description'], $cat['sort_order'], $catId]);
        $categoryIdMap[$cat['slug']] = $catId;
        echo "✓ Category '{$cat['name']}' (slug: {$cat['slug']}, ID: {$catId}) is active.\n";
    } else {
        $insertStmt = $pdo->prepare("INSERT INTO `categories` (name, slug, description, icon, status, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, 'active', ?, NOW(), NOW())");
        $insertStmt->execute([$cat['name'], $cat['slug'], $cat['description'], $cat['icon'], $cat['sort_order']]);
        $catId = (int) $pdo->lastInsertId();
        $categoryIdMap[$cat['slug']] = $catId;
        echo "✓ Created new category '{$cat['name']}' (slug: {$cat['slug']}, ID: {$catId}).\n";
    }
}

// -----------------------------------------------------------------------------
// Step 3: Deprioritize Old Generic Prompts (Archive product, logo, writing, coding)
// -----------------------------------------------------------------------------
echo "\n--- Step 3: De-prioritizing Old Generic Prompts ---\n";

// Deactivate old writing/coding/marketing/education/business/creative categories
$genericSlugs = ['writing', 'coding', 'marketing', 'education', 'business', 'creative', 'product-photography', 'logos-branding'];
$placeholders = implode(',', array_fill(0, count($genericSlugs), '?'));

$stmt = $pdo->prepare("SELECT id FROM `categories` WHERE slug IN ($placeholders)");
$stmt->execute($genericSlugs);
$oldCatIds = $stmt->fetchAll(PDO::FETCH_COLUMN);

if (!empty($oldCatIds)) {
    $idPlaceholders = implode(',', array_fill(0, count($oldCatIds), '?'));
    // Lower priority / archive so they do not dominate the home feed
    $pdo->prepare("UPDATE `prompts` SET status = 'archived' WHERE category_id IN ($idPlaceholders)")->execute($oldCatIds);
    $pdo->prepare("UPDATE `categories` SET status = 'inactive', sort_order = 99 WHERE id IN ($idPlaceholders)")->execute($oldCatIds);
    echo "✓ Archived generic product/logo/writing/coding prompts from trending feed.\n";
}

// Ensure engagement counts default to 0 for authentic user interaction tracking
$pdo->exec("UPDATE `prompts` SET favourite_count = 0 WHERE favourite_count IS NULL");
$pdo->exec("UPDATE `prompts` SET copy_count = 0 WHERE copy_count IS NULL");

// -----------------------------------------------------------------------------
// Step 4: Inject High-Quality South Asian & AI Video Prompts
// -----------------------------------------------------------------------------
echo "\n--- Step 4: Injecting South Asian Photo & AI Video Prompts ---\n";

$prompts = [
    // =========================================================================
    // 1. VIDEO PROMPTS (Top Trending with highest engagement)
    // =========================================================================
    [
        'category_slug' => 'video-prompts',
        'title' => 'Cinematic Slow-Motion Rain Walk Reveal',
        'prompt_body' => 'Prompt for Runway Gen-3 / Luma Dream Machine: [Camera: Slow cinematic crane tilt-down from rain clouds into a close tracking shot of boots splashing into glowing neon puddle, then smooth gimbal boom-up revealing an enigmatic protagonist in a flowing waterproof trench coat under neon sign glow, raindrops drifting in ultra slow-motion 120fps, volumetric atmospheric fog, photorealistic motion, continuous dynamic lighting, 9:16 vertical].',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, morphing, warped geometry, stuttering frame rate, jump cuts, digital artifacts, uncanny motion, plastic skin',
        'tags' => 'video,ai-video,runway-gen3,luma-dream-machine,slow-motion,rain,cinematic,vertical-video',
        'input_requirement' => 'text',
        'input_notes' => 'Aspect ratio 9:16 vertical, Frame rate 24fps motion scale 5, Camera prompt: crane tilt down to slow tracking reveal.',
        'best_models' => 'Runway Gen-3 Alpha, Luma Dream Machine, Sora',
        'difficulty' => 'advanced',
        'image_url' => 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=800&q=80',
        'is_video' => 1,
        'camera_motion' => 'Slow Crane Tilt-Down to Forward Tracking Shot',
        'video_aspect_ratio' => '9:16',
        'video_duration' => '0:15',
        'framerate' => '24fps (120fps slow-mo)',
        'seed' => '8392019',
        'style' => 'Cinematic Photorealism (Unreal 5)',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'video-prompts',
        'title' => 'Drone Zoom Out Majestic Alpine Waterfall',
        'prompt_body' => 'Prompt for Luma Dream Machine / Sora: [Camera: Dynamic FPV drone pulling back at high speed from a close-up of roaring glacial waterfall spray, ascending smoothly into the clouds to reveal a monumental verdant mountain canyon with towering peaks at golden hour, mist catching golden sunbeams, seamless camera trajectory, physical fluid dynamics, photorealistic 4k 60fps video].',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, jerky camera shake, frame tear, pixelated compression, morphing terrain, artificial look',
        'tags' => 'video,ai-video,drone-zoom-out,luma,sora,waterfall,nature,mountains,fpv',
        'input_requirement' => 'text',
        'input_notes' => 'Aspect ratio 9:16 vertical, Camera motion: Drone high-speed pull-back and ascend.',
        'best_models' => 'Luma Dream Machine, OpenAI Sora',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=800&q=80',
        'is_video' => 1,
        'camera_motion' => 'Drone High-Speed Pull-Back and Ascend (Vertigo Effect)',
        'video_aspect_ratio' => '9:16',
        'video_duration' => '0:12',
        'framerate' => '24fps',
        'seed' => '6291048',
        'style' => 'National Geographic Documentary Realism',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'video-prompts',
        'title' => 'Neon Tunnel Hyper-Speed Continuous Track',
        'prompt_body' => 'Prompt for Kling AI / Runway Gen-3: [Camera: Continuous tracking camera mounted 2 inches above tarmac on front bumper of an exotic widebody hypercar accelerating through a luminous underground neon speed tunnel, overhead LED light bars streaking in hyper-speed motion blur, reflections warping over carbon fiber hood, realistic soundstage lighting, filmic lens bloom, vertical 9:16 format].',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, unstable wheels, rubbery textures, flickering headlights, blurred vehicle body, static frame',
        'tags' => 'video,ai-video,kling-ai,supercar,tunnel,neon,high-speed,continuous-track',
        'input_requirement' => 'text',
        'input_notes' => 'Optimal for TikTok / Reels (9:16 vertical), Motion score 7.5, camera: ground-level tracking forward.',
        'best_models' => 'Kling AI 1.5, Runway Gen-3 Alpha',
        'difficulty' => 'advanced',
        'image_url' => 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&q=80',
        'is_video' => 1,
        'camera_motion' => 'Ground-Level Low-Angle Continuous Forward Tracking',
        'video_aspect_ratio' => '9:16',
        'video_duration' => '0:10',
        'framerate' => '24fps (60fps motion scale)',
        'seed' => '9182736',
        'style' => 'Hyper-Realistic Automotive CGI (Octane Render)',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'video-prompts',
        'title' => 'Orbital 360 Cinematic Fashion Reveal',
        'prompt_body' => 'Prompt for OpenAI Sora / Runway Gen-3: [Camera: Flawless 360-degree orbital arc shot circulating a high-fashion model standing on a mirrored runway in an ethereal misty studio, iridescent pleated metallic fabric drifting in gentle wind currents, studio strobe lights rhythmically catching reflective silver pigments on skin, cinematic slow motion, zero motion distortion, 9:16 vertical].',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, turbulent noise, morphing face, choppy framerate, distorted anatomy',
        'tags' => 'video,ai-video,orbital-shot,fashion,sora,runway-gen3,360-arc,slow-motion',
        'input_requirement' => 'text',
        'input_notes' => 'Aspect ratio 9:16 vertical, continuous 360 orbital camera rotation at 24fps.',
        'best_models' => 'OpenAI Sora, Runway Gen-3 Alpha',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80',
        'is_video' => 1,
        'camera_motion' => 'Smooth 360-Degree Orbital Arc Shot',
        'video_aspect_ratio' => '9:16',
        'video_duration' => '0:14',
        'framerate' => '24fps',
        'seed' => '5109283',
        'style' => 'High Fashion Editorial Cinema',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'video-prompts',
        'title' => 'Slow Pan Right Cyberpunk Street Neon',
        'prompt_body' => 'Prompt for Runway Gen-3 Alpha / Kling: [Camera: Slow cinematic pan right from steaming roadside noodle cart to an atmospheric neon alleyway drenched in rain, holographic billboards casting shifting magenta and cyan light patterns on wet cobblestones, reflections rippling with footsteps, moody ambient haze, 16:9 cinematic widescreen].',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, digital tearing, low frame rate, artificial plastic look',
        'tags' => 'video,ai-video,slow-pan,cyberpunk,neon,rain,runway-gen3,16-9-video',
        'input_requirement' => 'text',
        'input_notes' => 'Aspect ratio 16:9 widescreen, Camera move: slow pan right with rack focus transition.',
        'best_models' => 'Runway Gen-3 Alpha, Kling AI',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&q=80',
        'is_video' => 1,
        'camera_motion' => 'Slow Pan Right with Rack Focus',
        'video_aspect_ratio' => '16:9',
        'video_duration' => '0:18',
        'framerate' => '24fps',
        'seed' => '3847192',
        'style' => 'Blade Runner Neo-Noir Cinema',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],

    // =========================================================================
    // 2. LOVE & COUPLE (South Asian & Trending Romance)
    // =========================================================================
    [
        'category_slug' => 'love-couple',
        'title' => 'Golden Hour Desi Couple Portrait',
        'prompt_body' => 'Cinematic romantic portrait of an elegant young South Asian couple on a grand sandstone palace balcony at sunset. The woman wears a flowing pastel blush-pink embroidered lehenga with delicate zari work, the man wears a classic tailored ivory bandhgala suit. Warm golden hour light creating a soft halo rim lighting on their hair. Intimate eye contact, candid gentle smile. Shot on Hasselblad H6D-100c, 85mm f/1.4 lens, shallow depth of field, natural skin texture, Kodak Portra 400 film tones, photorealistic 8k.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, plastic skin, extra fingers, cartoon, 3d render, harsh flash, artificial pose',
        'tags' => 'couple,desi,south-asian,romance,golden-hour,ethnic,palace,lehenga,bandhgala',
        'input_requirement' => 'image',
        'input_notes' => 'Best generated with warm natural lighting. Upload couple photo for face reference.',
        'best_models' => 'Midjourney v6.1, Flux.1',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '7192038',
        'style' => 'Editorial Fine Art Photography',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'love-couple',
        'title' => 'Royal Heritage Palace Romance',
        'prompt_body' => 'Regal South Asian bride and groom in opulent handcrafted traditional royal wedding attire. The bride in deep crimson velvet zardozi embroidered bridal lehenga with royal kundan jewelry, groom in an ornate midnight blue silk sherwani with embroidered stole. Standing in an arched Rajasthan heritage courtyard with hand-carved stone pillars, diffused morning sunlight through jali screens. Cinematic editorial lighting, Vogue India wedding cover style, 8k resolution, razor sharp detail.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, artificial skin, low resolution, bad anatomy, flat colors',
        'tags' => 'couple,wedding,royal,heritage,rajasthan,sherwani,lehenga,luxury,south-asian',
        'input_requirement' => 'image',
        'input_notes' => 'Upload clear couple headshots for bridal portrait swap.',
        'best_models' => 'Flux.1, Midjourney v6.1',
        'difficulty' => 'advanced',
        'image_url' => 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '8492011',
        'style' => 'Royal Heritage Vogue Editorial',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'love-couple',
        'title' => 'Festive Diwali Lights Couple Embrace',
        'prompt_body' => 'Warm atmospheric nocturnal portrait of a joyful young Indian couple celebrating Diwali on an open terrace. They are holding glowing terracotta diyas and golden sparklers creating soft golden bokeh circles in the air. The woman wears a glowing yellow chanderi silk anarkali, the man in a maroon raw-silk kurta. Warm golden firelight illuminating their happy faces, candid laugh, Sony A7R V with 50mm f/1.2 lens, rich shadows, cinematic color grade.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, flat lighting, CGI, distorted faces, unrealistic flames',
        'tags' => 'couple,diwali,festival,lights,sparklers,desi,traditional,cozy,bokeh',
        'input_requirement' => 'none',
        'input_notes' => 'Produces rich golden twilight warmth and festive sparkler bokeh.',
        'best_models' => 'Midjourney v6.1, Flux Dev',
        'difficulty' => 'beginner',
        'image_url' => 'https://images.unsplash.com/photo-1605647540924-852290f6b0d5?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '5920194',
        'style' => 'Cinematic Atmospheric Lifestyle',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'love-couple',
        'title' => 'Modern Urban South Asian Romance',
        'prompt_body' => 'Chic modern lifestyle candid photograph of a stylish young South Asian couple walking through a rain-slicked modern cityscape boulevard. The woman in an emerald silk slip dress under an oversized beige trench coat, the man in a black turtleneck and tailored charcoal wool coat. City cafe lights reflecting on wet pavement, sharing a playful romantic moment, 35mm film aesthetic, Fujicolor 400 grain, high realism, editorial look.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, airbrushed, cartoon, oversaturated, stiff poses',
        'tags' => 'couple,modern,urban,street-style,lifestyle,aesthetic,trench-coat,candid',
        'input_requirement' => 'none',
        'input_notes' => 'Authentic urban candid vibe with rich street reflections.',
        'best_models' => 'Flux.1, Midjourney v6.1',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '3920184',
        'style' => 'Urban Cinematic 35mm',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],

    // =========================================================================
    // 3. GIRLS (South Asian & Trending Portraits)
    // =========================================================================
    [
        'category_slug' => 'girls',
        'title' => 'Classic Ethnic Studio Portrait',
        'prompt_body' => 'Magnificent high-fashion ethnic studio portrait of a striking South Asian woman wearing an authentic royal emerald green Kanjeevaram silk saree with intricate golden temple border. Adorned with heritage antique gold temple jhumkas, delicate nose ring, and winged black kohl eyeliner. Soft directional studio key light creating sculptural cheekbones, authentic warm skin tones with visible natural pores, dark muted background, Hasselblad 100mm lens, 8k resolution.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, plastic doll face, smooth airbrushed skin, CGI, asymmetric eyes, low resolution',
        'tags' => 'girl,ethnic,saree,traditional,south-asian,portrait,studio,gold-jewelry,kohl',
        'input_requirement' => 'image',
        'input_notes' => 'Upload clear face portrait for photorealistic ethnic saree makeover.',
        'best_models' => 'Flux.1, Midjourney v6.1',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '9482017',
        'style' => 'High-Fashion Fine Art Studio',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'girls',
        'title' => 'Regal Royal Rajputana Princess',
        'prompt_body' => 'Imperial royal portrait of a young South Asian noblewoman in an amber-gold hand-embroidered royal poshak inside a majestic Udaipur palace chamber. Intricate pearl and polki maang tikka, emerald nath, elegant posture. Sunbeams cutting through colored stained-glass archways casting jewel-toned light across her silk dupatta. Cinematic masterwork, Greg Fraser cinematography, ultra-detailed textile weave, 8k.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, extra fingers, cartoonish, low resolution, cheap fabric textures',
        'tags' => 'girl,rajputana,royal,princess,palace,heritage,polki,udaipur,south-asian',
        'input_requirement' => 'image',
        'input_notes' => 'Great for royal Rajasthani bridal transformation.',
        'best_models' => 'Midjourney v6.1, Flux.1',
        'difficulty' => 'advanced',
        'image_url' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '6482910',
        'style' => 'Palace Regal Masterpiece',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'girls',
        'title' => 'Candid Street Style Chai Moment',
        'prompt_body' => 'Candid 35mm film photograph of a trendy young South Asian girl holding an earthen kulhad of hot cutting chai at a vibrant Mumbai morning street corner. Wearing an oversized vintage denim jacket with ethnic silver oxidized earrings and round sunglasses perched on her head. Morning sun flare, steam rising from the tea, authentic candid laugh, Fujicolor C200 film aesthetic, organic grain, natural street vibes.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, stiff pose, studio backdrop, fake smile, oversaturated skin',
        'tags' => 'girl,street-style,chai,mumbai,candid,35mm,denim,oxidized-jewelry,candid',
        'input_requirement' => 'none',
        'input_notes' => 'Natural street style aesthetic with candid morning light.',
        'best_models' => 'Flux Dev, Midjourney v6.1',
        'difficulty' => 'beginner',
        'image_url' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '4820193',
        'style' => '35mm Film Street Photography',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'girls',
        'title' => 'Bohemian Mehendi Festival Glow',
        'prompt_body' => 'Intimate golden hour portrait of a radiant South Asian woman smiling warmly, displaying intricate dark henna mehendi patterns covering her hands and forearms. Wearing a mustard-yellow mirror-work crop top with Bohemian ethnic touches. Soft breeze catching loose curls, warm sunset backlighting highlighting delicate wisps of hair, Canon EOS R5 with 85mm f/1.2 lens, creamy buttery bokeh, pure joy.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, broken fingers, flat light, artificial look, plastic skin',
        'tags' => 'girl,mehendi,henna,festival,golden-hour,yellow,boho,ethnic,candid',
        'input_requirement' => 'none',
        'input_notes' => 'Generates celebratory henna festival warmth with natural sunlight.',
        'best_models' => 'Flux.1, Midjourney v6.1',
        'difficulty' => 'beginner',
        'image_url' => 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '3720194',
        'style' => 'Warm Sun-Drenched Editorial',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],

    // =========================================================================
    // 4. BOYS (South Asian & Trending Portraits)
    // =========================================================================
    [
        'category_slug' => 'boys',
        'title' => 'Royal Emerald Sherwani Portrait',
        'prompt_body' => 'Regal aristocratic portrait of a handsome young South Asian man dressed in an exquisite bespoke emerald green and gold embroidered velvet sherwani with handcrafted jeweled buttons. Standing confidently beside a carved teak doorway of an old royal haveli, subtle rim light highlighting clean jawline and groomed beard, confident calm expression, Phase One IQ4 150MP, master studio lighting, GQ Men of the Year style, 8k.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, plastic skin, cartoon, bad proportions, distorted face',
        'tags' => 'boy,sherwani,royal,menswear,groom,haveli,ethnic,south-asian,portrait',
        'input_requirement' => 'image',
        'input_notes' => 'Upload clear male headshot for royal sherwani transformation.',
        'best_models' => 'Flux.1, Midjourney v6.1',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '7192830',
        'style' => 'GQ Magazine Bespoke Editorial',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'boys',
        'title' => 'Mumbai Urban Streetwear Rebel',
        'prompt_body' => 'Gritty modern street fashion portrait of a stylish young South Asian man leaning against a weathered brick graffiti wall in urban Bandra at dusk. Wearing an oversized boxy black hoodie, layered combat utility vest, heavy silver chain, and textured fade haircut. Blue hour city background with warm ambient shop lights in background blur, Sony A7 IV with 85mm f/1.4 lens, candid confident gaze, cinematic film look.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, smooth plastic face, unnatural pose, cartoon, 3d render',
        'tags' => 'boy,streetwear,urban,mumbai,hoodie,street-fashion,candid,moody',
        'input_requirement' => 'image',
        'input_notes' => 'Street style urban aesthetic with dramatic city lights.',
        'best_models' => 'Midjourney v6.1, Flux Dev',
        'difficulty' => 'beginner',
        'image_url' => 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '5928103',
        'style' => 'Urban Moody Cinematic',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'boys',
        'title' => 'Vintage 70s Bollywood Hero Aesthetic',
        'prompt_body' => 'Retro 1970s Bollywood action hero cinematic photograph. Charismatic South Asian man with aviator sunglasses, open-collar safari jacket, and rugged styled hair standing near a vintage yellow taxi cab. Muted warm sepia and amber color palette, organic 35mm film grain, anamorphic lens flares, intense cinematic expression, retro film poster aesthetic, ultra-authentic.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, modern look, 3d render, plastic, digital smoothness',
        'tags' => 'boy,retro,70s,bollywood,vintage,aviators,film-grain,cinematic',
        'input_requirement' => 'none',
        'input_notes' => 'Captures retro Bollywood cinema nostalgia and vintage grain.',
        'best_models' => 'Midjourney v6.1, Flux.1',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1506634572416-48cdfe530110?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '4928102',
        'style' => 'Vintage 70s Cinema Film Stock',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'boys',
        'title' => 'Himalayan Mountain Explorer',
        'prompt_body' => 'Epic environmental portrait of a rugged young South Asian trekker standing on a high windswept mountain pass in Ladakh. Wearing a rust-orange technical mountaineering parka with prayer flags fluttering behind him against jagged snow-capped peaks and deep cobalt blue sky. Direct natural sunlight, wind-chapped cheeks, heroic adventurous expression, Nikon Z9 with 24-70mm f/2.8, National Geographic style.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, studio backdrop, fake landscape, flat lighting',
        'tags' => 'boy,ladakh,himalayas,mountains,trekker,explorer,adventure,nature',
        'input_requirement' => 'none',
        'input_notes' => 'Heroic mountain outdoor explorer aesthetic with authentic lighting.',
        'best_models' => 'Flux Dev, Midjourney v6.1',
        'difficulty' => 'beginner',
        'image_url' => 'https://images.unsplash.com/photo-1488161628813-04466f872be2?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '3820194',
        'style' => 'National Geographic Expedition',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],

    // =========================================================================
    // 5. CARS
    // =========================================================================
    [
        'category_slug' => 'cars',
        'title' => 'Cyberpunk Supercar at Tokyo Night',
        'prompt_body' => 'Hyper-realistic commercial hero shot of a custom widebody hypercar with exposed carbon fiber aerodynamic splitters parked on rain-drenched neon Shibuya crossing tarmac, neon reflections in deep glossy paintwork, glowing red LED taillight strip cutting through wet mist, brake calipers glowing hot orange behind forged titanium wheels, Hasselblad X2D 100C, ultra-crisp reflections, automotive magazine centerfold.',
        'negative_prompt' => 'blurry, low quality, oversaturated, deformed hands, toy car, plastic toy, warped geometry, deformed wheels, low resolution, CGI fake render',
        'tags' => 'car,supercar,tokyo,cyberpunk,neon,rain,automotive,carbon-fiber',
        'input_requirement' => 'none',
        'input_notes' => 'Produces flagship supercar promotional photography quality.',
        'best_models' => 'Flux.1, Midjourney v6.1',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '7392018',
        'style' => 'Commercial Automotive Masterpiece',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'cars',
        'title' => 'Vintage Porsche 911 Sunset Coast',
        'prompt_body' => 'Stunning rolling shot of a pristine vintage 1970s air-cooled Porsche 911 Carrera RS in classic olive green carving along California Pacific Coast Highway cliffside at sunset, motion blur in road and background ocean cliffs, warm golden rays shimmering on curved classic metallic fenders, driver wearing leather driving gloves, 1/30 sec shutter rolling camera rig, Kodak Kodachrome retro film tone.',
        'negative_prompt' => 'blurry, low quality, oversaturated, frozen wheels, unrealistic physics, dents, bad glass reflections, video game screenshot',
        'tags' => 'car,vintage,porsche,sunset,pch,classic-cars,rolling-shot',
        'input_requirement' => 'none',
        'input_notes' => 'Authentic rolling car photography with dynamic motion blur.',
        'best_models' => 'Midjourney v6.1, Flux Dev',
        'difficulty' => 'advanced',
        'image_url' => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '6291049',
        'style' => 'Kodak Kodachrome Retro Automotive',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'cars',
        'title' => 'Matte Black Hypercar Studio Hero',
        'prompt_body' => 'Clean high-end automotive studio commercial photography of an aggressive stealth matte black concept hypercar, single sculpted overhead light strip tracing dramatic aerodynamic silhouette curves, glowing ceramic disc brakes, dark carbon fiber textured background, zero reflections, razor sharp highlights, commercial advertising quality, 8k resolution.',
        'negative_prompt' => 'blurry, low quality, oversaturated, dust, scratches, fingerprints, uneven lighting, cartoon, low polygon',
        'tags' => 'car,hypercar,studio,stealth,matte-black,luxury,automotive',
        'input_requirement' => 'none',
        'input_notes' => 'Studio lighting setup highlighting sleek concept body lines.',
        'best_models' => 'Flux.1, Midjourney v6.1',
        'difficulty' => 'beginner',
        'image_url' => 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '5182910',
        'style' => 'Stealth Studio Automotive Hero',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
    [
        'category_slug' => 'cars',
        'title' => 'Desert Dunes Expedition Defender 4x4',
        'prompt_body' => 'Action shot of a customized rugged expedition 4x4 Defender powering through red sand dunes in Dubai desert at golden hour, rooster tail of golden dust kicking up behind massive all-terrain tires, roof rack equipped with expedition gear and LED light bars, intense golden sunburst flare, dynamic low shutter action, Canon 1D X Mark III with 70-200mm f/2.8.',
        'negative_prompt' => 'blurry, low quality, oversaturated, static car, smooth pavement, fake dust, blurry vehicle, low resolution',
        'tags' => 'car,4x4,defender,desert,offroad,dust,action,adventure',
        'input_requirement' => 'none',
        'input_notes' => 'Dynamic outdoor motion photography with realistic particle dust.',
        'best_models' => 'Midjourney v6.1, Flux.1',
        'difficulty' => 'intermediate',
        'image_url' => 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&q=80',
        'is_video' => 0,
        'camera_motion' => null,
        'video_aspect_ratio' => '4:5',
        'video_duration' => null,
        'framerate' => null,
        'seed' => '4829102',
        'style' => 'High-Speed Action Adventure',
        'favourite_count' => 0,
        'copy_count' => 0,
    ],
];

$insertedCount = 0;
$updatedCount = 0;

$checkStmt = $pdo->prepare("SELECT id FROM `prompts` WHERE title = ? LIMIT 1");
$updateStmt = $pdo->prepare("UPDATE `prompts` SET 
    prompt_body = ?, 
    negative_prompt = ?, 
    category_id = ?, 
    tags = ?, 
    input_requirement = ?, 
    input_notes = ?, 
    best_models = ?, 
    difficulty = ?, 
    status = 'published', 
    is_video = ?, 
    image_url = ?, 
    camera_motion = ?,
    video_aspect_ratio = ?,
    video_duration = ?,
    framerate = ?,
    seed = ?,
    style = ?,
    favourite_count = IFNULL(favourite_count, 0),
    copy_count = IFNULL(copy_count, 0),
    created_at = NOW(),
    updated_at = NOW() 
    WHERE id = ?");

$insertStmt = $pdo->prepare("INSERT INTO `prompts` (
    title, 
    prompt_body, 
    negative_prompt, 
    category_id, 
    tags, 
    input_requirement, 
    input_notes, 
    best_models, 
    difficulty, 
    status, 
    is_video, 
    image_url, 
    camera_motion,
    video_aspect_ratio,
    video_duration,
    framerate,
    seed,
    style,
    favourite_count,
    copy_count,
    created_at, 
    updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");

foreach ($prompts as $p) {
    $catId = $categoryIdMap[$p['category_slug']] ?? null;
    if (!$catId) {
        echo "✗ Warning: Missing category ID for slug '{$p['category_slug']}'. Skipping '{$p['title']}'.\n";
        continue;
    }

    $checkStmt->execute([$p['title']]);
    $existingPrompt = $checkStmt->fetch();

    if ($existingPrompt) {
        $updateStmt->execute([
            $p['prompt_body'],
            $p['negative_prompt'],
            $catId,
            $p['tags'],
            $p['input_requirement'],
            $p['input_notes'],
            $p['best_models'],
            $p['difficulty'],
            $p['is_video'],
            $p['image_url'],
            $p['camera_motion'],
            $p['video_aspect_ratio'],
            $p['video_duration'],
            $p['framerate'],
            $p['seed'],
            $p['style'],
            $existingPrompt['id'],
        ]);
        $updatedCount++;
        echo "  ↻ Updated: [ID: {$existingPrompt['id']}] {$p['title']} [{$p['category_slug']}]\n";
    } else {
        $insertStmt->execute([
            $p['title'],
            $p['prompt_body'],
            $p['negative_prompt'],
            $catId,
            $p['tags'],
            $p['input_requirement'],
            $p['input_notes'],
            $p['best_models'],
            $p['difficulty'],
            $p['is_video'],
            $p['image_url'],
            $p['camera_motion'],
            $p['video_aspect_ratio'],
            $p['video_duration'],
            $p['framerate'],
            $p['seed'],
            $p['style'],
            $p['favourite_count'],
            $p['copy_count'],
        ]);
        $newId = $pdo->lastInsertId();
        $insertedCount++;
        echo "  + Inserted: [ID: {$newId}] {$p['title']} [{$p['category_slug']}] (Favs: {$p['favourite_count']})\n";
    }
}

// -----------------------------------------------------------------------------
// Step 5: Verification & Summary
// -----------------------------------------------------------------------------
echo "\n=======================================================\n";
echo " Seeding Summary\n";
echo "=======================================================\n";
echo "• Prompts Inserted: {$insertedCount}\n";
echo "• Prompts Updated:  {$updatedCount}\n";
echo "• Total Seeded:     " . ($insertedCount + $updatedCount) . "\n\n";

echo "Top 10 Trending Prompts in Database (sort=trending):\n";
$trendingStmt = $pdo->query("SELECT p.id, p.title, c.name as category_name, p.is_video, p.favourite_count, p.copy_count 
    FROM `prompts` p 
    LEFT JOIN `categories` c ON p.category_id = c.id 
    WHERE p.status = 'published' 
    ORDER BY p.favourite_count DESC, p.copy_count DESC 
    LIMIT 10");

foreach ($trendingStmt->fetchAll() as $row) {
    $videoBadge = $row['is_video'] ? '[VIDEO 🎬]' : '         ';
    echo sprintf(
        "  #%-3d %s %-38s | %-16s | ❤ %-4d | 📋 %-4d\n",
        $row['id'],
        $videoBadge,
        mb_strimwidth($row['title'], 0, 36, '...'),
        $row['category_name'],
        $row['favourite_count'],
        $row['copy_count']
    );
}

echo "\n✓ Database seeder finished successfully!\n";
