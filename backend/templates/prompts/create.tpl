{extends file="layouts/main.tpl"}

{block name="title"}Add Prompt - {$app_name}{/block}

{block name="page_title"}Add Prompt{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/prompts">Prompts</a></li>
                <li class="breadcrumb-item active">Add New</li>
            </ol>
        </nav>
    </div>
</div>

<form method="POST" action="/admin/prompts" enctype="multipart/form-data">
    <input type="hidden" name="csrf_token" value="{$csrf_token}">

    <div class="row">
        <div class="col-lg-8">
            <div class="card border-0 shadow-sm mb-4">
                <div class="card-header bg-white py-3"><h6 class="mb-0 fw-bold"><i class="bi bi-file-earmark-text text-primary me-2"></i>Prompt Content</h6></div>
                <div class="card-body p-4">
                    <div class="mb-3">
                        <label for="title" class="form-label fw-semibold">Title <span class="text-danger">*</span></label>
                        <input type="text" class="form-control {if isset($errors.title)}is-invalid{/if}" id="title" name="title" value="{$old.title|default:''|escape}" required maxlength="255" placeholder="e.g. Hyper-realistic Cyberpunk Character Concept">
                        {if isset($errors.title)}<div class="invalid-feedback">{$errors.title}</div>{/if}
                    </div>

                    <div class="mb-3">
                        <label for="prompt_body" class="form-label fw-semibold">Prompt Body <span class="text-danger">*</span></label>
                        <textarea class="form-control {if isset($errors.prompt_body)}is-invalid{/if}" id="prompt_body" name="prompt_body" rows="8" required placeholder="Write the full AI prompt text here...">{ $old.prompt_body|default:''|escape}</textarea>
                        {if isset($errors.prompt_body)}<div class="invalid-feedback">{$errors.prompt_body}</div>{/if}
                    </div>

                    <div class="mb-0">
                        <label for="negative_prompt" class="form-label fw-semibold">Negative Prompt</label>
                        <textarea class="form-control" id="negative_prompt" name="negative_prompt" rows="3" placeholder="e.g. blurry, low quality, distorted hands, extra limbs">{ $old.negative_prompt|default:''|escape}</textarea>
                        <div class="form-text">What the AI should avoid generating.</div>
                    </div>
                </div>
            </div>

            <div class="card border-0 shadow-sm mb-4">
                <div class="card-header bg-white py-3"><h6 class="mb-0 fw-bold"><i class="bi bi-sliders text-primary me-2"></i>Configuration & Settings</h6></div>
                <div class="card-body p-4">
                    <div class="row mb-3">
                        <div class="col-md-4">
                            <label for="category_id" class="form-label fw-semibold">Category</label>
                            <select class="form-select" id="category_id" name="category_id">
                                <option value="0">-- None --</option>
                                {foreach $categories as $cat}
                                    <option value="{$cat.id}" {if ($old.category_id|default:'') == $cat.id}selected{/if}>{$cat.name|escape}</option>
                                {/foreach}
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="difficulty" class="form-label fw-semibold">Difficulty</label>
                            <select class="form-select" id="difficulty" name="difficulty">
                                <option value="beginner" {if ($old.difficulty|default:'beginner') === 'beginner'}selected{/if}>Beginner</option>
                                <option value="intermediate" {if ($old.difficulty|default:'') === 'intermediate'}selected{/if}>Intermediate</option>
                                <option value="advanced" {if ($old.difficulty|default:'') === 'advanced'}selected{/if}>Advanced</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="status" class="form-label fw-semibold">Status</label>
                            <select class="form-select" id="status" name="status">
                                <option value="draft" {if ($old.status|default:'draft') === 'draft'}selected{/if}>Draft</option>
                                <option value="published" {if ($old.status|default:'') === 'published'}selected{/if}>Published</option>
                                <option value="archived" {if ($old.status|default:'') === 'archived'}selected{/if}>Archived</option>
                            </select>
                        </div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label for="input_requirement" class="form-label fw-semibold">Input Requirement</label>
                            <select class="form-select" id="input_requirement" name="input_requirement">
                                <option value="none" {if ($old.input_requirement|default:'none') === 'none'}selected{/if}>None</option>
                                <option value="text" {if ($old.input_requirement|default:'') === 'text'}selected{/if}>Text</option>
                                <option value="image" {if ($old.input_requirement|default:'') === 'image'}selected{/if}>Image</option>
                                <option value="both" {if ($old.input_requirement|default:'') === 'both'}selected{/if}>Both</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label for="best_models" class="form-label fw-semibold">Best Models</label>
                            <input type="text" class="form-control" id="best_models" name="best_models" value="{$old.best_models|default:''|escape}" placeholder="e.g. Midjourney v6, Stable Diffusion XL, DALL-E 3">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="input_notes" class="form-label fw-semibold">Input Notes</label>
                        <textarea class="form-control" id="input_notes" name="input_notes" rows="2" placeholder="Notes for users when providing input parameters...">{ $old.input_notes|default:''|escape}</textarea>
                    </div>

                    <div class="mb-3">
                        <label for="tags" class="form-label fw-semibold">Tags</label>
                        <input type="text" class="form-control" id="tags" name="tags" value="{$old.tags|default:''|escape}" placeholder="cyberpunk, portrait, 8k, realistic">
                    </div>

                    <div class="row mt-3 pt-3 border-top">
                        <div class="col-md-6">
                            <label for="favourite_count" class="form-label fw-semibold"><i class="bi bi-heart-fill text-danger me-1"></i>Favorites Count</label>
                            <input type="number" class="form-control" id="favourite_count" name="favourite_count" value="{$old.favourite_count|default:0}">
                        </div>
                        <div class="col-md-6">
                            <label for="copy_count" class="form-label fw-semibold"><i class="bi bi-clipboard-check text-primary me-1"></i>Copies Count</label>
                            <input type="number" class="form-control" id="copy_count" name="copy_count" value="{$old.copy_count|default:0}">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Video Specifications Card -->
            <div class="card border-0 shadow-sm mb-4">
                <div class="card-header bg-white py-3"><h6 class="mb-0 fw-bold"><i class="bi bi-camera-reels text-primary me-2"></i>Media Type & Video Specifications</h6></div>
                <div class="card-body p-4">
                    <div class="row mb-3">
                        <div class="col-md-4">
                            <label for="is_video" class="form-label fw-semibold">Media Type</label>
                            <select class="form-select" id="is_video" name="is_video">
                                <option value="0" {if ($old.is_video|default:0) == 0}selected{/if}>📷 Photo Prompt</option>
                                <option value="1" {if ($old.is_video|default:0) == 1}selected{/if}>🎬 Video Prompt</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="video_aspect_ratio" class="form-label fw-semibold">Aspect Ratio</label>
                            <select class="form-select" id="video_aspect_ratio" name="video_aspect_ratio">
                                <option value="9:16" {if ($old.video_aspect_ratio|default:'9:16') === '9:16'}selected{/if}>9:16 (Vertical Reel / TikTok)</option>
                                <option value="16:9" {if ($old.video_aspect_ratio|default:'') === '16:9'}selected{/if}>16:9 (Landscape Cinematic)</option>
                                <option value="1:1" {if ($old.video_aspect_ratio|default:'') === '1:1'}selected{/if}>1:1 (Square)</option>
                                <option value="4:5" {if ($old.video_aspect_ratio|default:'') === '4:5'}selected{/if}>4:5 (Instagram Portrait)</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="video_duration" class="form-label fw-semibold">Video Duration</label>
                            <input type="text" class="form-control" id="video_duration" name="video_duration" value="{$old.video_duration|default:'0:15'|escape}" placeholder="e.g. 0:15">
                        </div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label for="camera_motion" class="form-label fw-semibold">Camera Motion</label>
                            <input type="text" class="form-control" id="camera_motion" name="camera_motion" value="{$old.camera_motion|default:''|escape}" placeholder="e.g. Slow Pan Right, Orbital 360, FPV Zoom">
                        </div>
                        <div class="col-md-6">
                            <label for="framerate" class="form-label fw-semibold">Framerate</label>
                            <input type="text" class="form-control" id="framerate" name="framerate" value="{$old.framerate|default:'30fps'|escape}" placeholder="e.g. 24fps, 30fps, 60fps">
                        </div>
                    </div>

                    <div class="row">
                        <div class="col-md-6">
                            <label for="seed" class="form-label fw-semibold">Generation Seed</label>
                            <input type="text" class="form-control" id="seed" name="seed" value="{$old.seed|default:''|escape}" placeholder="e.g. 4829104">
                        </div>
                        <div class="col-md-6">
                            <label for="style" class="form-label fw-semibold">Style Preset</label>
                            <input type="text" class="form-control" id="style" name="style" value="{$old.style|default:''|escape}" placeholder="e.g. Cinematic, Photorealistic, Cyberpunk">
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="col-lg-4">
            <!-- Prompt Image Card -->
            <div class="card border-0 shadow-sm mb-4">
                <div class="card-header bg-white py-3"><h6 class="mb-0 fw-bold"><i class="bi bi-image text-primary me-2"></i>Prompt Image</h6></div>
                <div class="card-body p-4">
                    <div class="mb-3 text-center">
                        <div id="create_image_preview_box" class="border rounded p-3 bg-light d-flex align-items-center justify-content-center" style="min-height: 180px;">
                            {if !empty($old.image_url)}
                                <img src="{$old.image_url|escape}" class="img-fluid rounded shadow-sm" style="max-height: 200px; object-fit: cover; width: 100%;">
                            {else}
                                <div class="text-muted text-center">
                                    <i class="bi bi-image fs-1 d-block mb-1 opacity-50"></i>
                                    <span class="small">No image selected yet</span>
                                </div>
                            {/if}
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="image_file" class="form-label fw-semibold small text-muted">UPLOAD IMAGE FILE</label>
                        <input type="file" class="form-control" id="image_file" name="image_file" accept="image/*" onchange="previewCreateImage(this)">
                        <div class="form-text small">Upload JPG, PNG, WEBP or GIF (Max 5MB)</div>
                    </div>

                    <div class="mb-0">
                        <label for="image_url" class="form-label fw-semibold small text-muted">OR ENTER IMAGE URL</label>
                        <input type="text" class="form-control" id="image_url" name="image_url" value="{$old.image_url|default:''|escape}" placeholder="https://images.unsplash.com/..." oninput="previewCreateUrl(this.value)">
                    </div>
                </div>
            </div>

            <!-- Submit Buttons -->
            <div class="card border-0 shadow-sm mb-4">
                <div class="card-body p-4">
                    <button type="submit" class="btn btn-primary w-100 py-2 mb-2 fw-semibold shadow-sm"><i class="bi bi-check-lg me-1"></i> Create Prompt</button>
                    <a href="/admin/prompts" class="btn btn-outline-secondary w-100 py-2">Cancel</a>
                </div>
            </div>
        </div>
    </div>
</form>

<script>
function previewCreateImage(input) {
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('create_image_preview_box').innerHTML = '<img src="' + e.target.result + '" class="img-fluid rounded shadow-sm" style="max-height: 200px; object-fit: cover; width: 100%;">';
        }
        reader.readAsDataURL(input.files[0]);
    }
}
function previewCreateUrl(url) {
    if (url.trim().length > 5) {
        document.getElementById('create_image_preview_box').innerHTML = '<img src="' + url + '" class="img-fluid rounded shadow-sm" style="max-height: 200px; object-fit: cover; width: 100%;" onerror="this.onerror=null; this.src=\'\';">';
    }
}
</script>
{/block}
