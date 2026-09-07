{extends file="layouts/main.tpl"}

{block name="title"}Edit Prompt - {$app_name}{/block}

{block name="page_title"}Edit Prompt{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/prompts">Prompts</a></li>
                <li class="breadcrumb-item active">Edit: {$prompt.title|escape|truncate:40}</li>
            </ol>
        </nav>
    </div>
</div>

<form method="POST" action="/admin/prompts/{$prompt.id}/update" enctype="multipart/form-data">
    <input type="hidden" name="csrf_token" value="{$csrf_token}">

    <div class="row">
        <div class="col-lg-8">
            <div class="card border-0 shadow-sm mb-4">
                <div class="card-header bg-white py-3"><h6 class="mb-0 fw-bold"><i class="bi bi-pencil-square text-primary me-2"></i>Prompt Content</h6></div>
                <div class="card-body p-4">
                    <div class="mb-3">
                        <label for="title" class="form-label fw-semibold">Title <span class="text-danger">*</span></label>
                        <input type="text" class="form-control {if isset($errors.title)}is-invalid{/if}" id="title" name="title" value="{if !empty($old.title)}{$old.title|escape}{else}{$prompt.title|escape}{/if}" required maxlength="255">
                        {if isset($errors.title)}<div class="invalid-feedback">{$errors.title}</div>{/if}
                    </div>

                    <div class="mb-3">
                        <label for="prompt_body" class="form-label fw-semibold">Prompt Body <span class="text-danger">*</span></label>
                        <textarea class="form-control {if isset($errors.prompt_body)}is-invalid{/if}" id="prompt_body" name="prompt_body" rows="8" required>{if !empty($old.prompt_body)}{$old.prompt_body|escape}{else}{$prompt.prompt_body|escape}{/if}</textarea>
                        {if isset($errors.prompt_body)}<div class="invalid-feedback">{$errors.prompt_body}</div>{/if}
                    </div>

                    <div class="mb-0">
                        <label for="negative_prompt" class="form-label fw-semibold">Negative Prompt</label>
                        <textarea class="form-control" id="negative_prompt" name="negative_prompt" rows="3">{if !empty($old.negative_prompt)}{$old.negative_prompt|escape}{else}{$prompt.negative_prompt|escape}{/if}</textarea>
                    </div>
                </div>
            </div>

            <div class="card border-0 shadow-sm mb-4">
                <div class="card-header bg-white py-3"><h6 class="mb-0 fw-bold"><i class="bi bi-sliders text-primary me-2"></i>Configuration</h6></div>
                <div class="card-body p-4">
                    <div class="row mb-3">
                        <div class="col-md-4">
                            <label for="category_id" class="form-label fw-semibold">Category</label>
                            <select class="form-select" id="category_id" name="category_id">
                                <option value="0">-- None --</option>
                                {foreach $categories as $cat}
                                    <option value="{$cat.id}" {if ($old.category_id|default:$prompt.category_id) == $cat.id}selected{/if}>{$cat.name|escape}</option>
                                {/foreach}
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="difficulty" class="form-label fw-semibold">Difficulty</label>
                            <select class="form-select" id="difficulty" name="difficulty">
                                <option value="beginner" {if ($old.difficulty|default:$prompt.difficulty) === 'beginner'}selected{/if}>Beginner</option>
                                <option value="intermediate" {if ($old.difficulty|default:$prompt.difficulty) === 'intermediate'}selected{/if}>Intermediate</option>
                                <option value="advanced" {if ($old.difficulty|default:$prompt.difficulty) === 'advanced'}selected{/if}>Advanced</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="status" class="form-label fw-semibold">Status</label>
                            <select class="form-select" id="status" name="status">
                                <option value="draft" {if ($old.status|default:$prompt.status) === 'draft'}selected{/if}>Draft</option>
                                <option value="published" {if ($old.status|default:$prompt.status) === 'published' || ($old.status|default:$prompt.status) === 'approved'}selected{/if}>Published</option>
                                <option value="archived" {if ($old.status|default:$prompt.status) === 'archived'}selected{/if}>Archived</option>
                            </select>
                        </div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label for="input_requirement" class="form-label fw-semibold">Input Requirement</label>
                            <select class="form-select" id="input_requirement" name="input_requirement">
                                <option value="none" {if ($old.input_requirement|default:$prompt.input_requirement) === 'none'}selected{/if}>None</option>
                                <option value="text" {if ($old.input_requirement|default:$prompt.input_requirement) === 'text'}selected{/if}>Text</option>
                                <option value="image" {if ($old.input_requirement|default:$prompt.input_requirement) === 'image'}selected{/if}>Image</option>
                                <option value="both" {if ($old.input_requirement|default:$prompt.input_requirement) === 'both'}selected{/if}>Both</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label for="best_models" class="form-label fw-semibold">Best Models</label>
                            <input type="text" class="form-control" id="best_models" name="best_models" value="{if !empty($old.best_models)}{$old.best_models|escape}{else}{$prompt.best_models|escape}{/if}">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="input_notes" class="form-label fw-semibold">Input Notes</label>
                        <textarea class="form-control" id="input_notes" name="input_notes" rows="2">{if !empty($old.input_notes)}{$old.input_notes|escape}{else}{$prompt.input_notes|escape}{/if}</textarea>
                    </div>

                    <div class="mb-3">
                        <label for="tags" class="form-label fw-semibold">Tags</label>
                        <input type="text" class="form-control" id="tags" name="tags" value="{if !empty($old.tags)}{$old.tags|escape}{else}{$prompt.tags|escape}{/if}" placeholder="Comma-separated tags">
                    </div>

                    <div class="row mt-3 pt-3 border-top">
                        <div class="col-md-6">
                            <label for="favourite_count" class="form-label fw-semibold"><i class="bi bi-heart-fill text-danger me-1"></i>Favorites Count</label>
                            <input type="number" class="form-control" id="favourite_count" name="favourite_count" value="{if isset($old.favourite_count)}{$old.favourite_count}{else}{$prompt.favourite_count|default:0}{/if}">
                        </div>
                        <div class="col-md-6">
                            <label for="copy_count" class="form-label fw-semibold"><i class="bi bi-clipboard-check text-primary me-1"></i>Copies Count</label>
                            <input type="number" class="form-control" id="copy_count" name="copy_count" value="{if isset($old.copy_count)}{$old.copy_count}{else}{$prompt.copy_count|default:0}{/if}">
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
                                <option value="0" {if ($old.is_video|default:$prompt.is_video) == 0}selected{/if}>📷 Photo Prompt</option>
                                <option value="1" {if ($old.is_video|default:$prompt.is_video) == 1}selected{/if}>🎬 Video Prompt</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="video_aspect_ratio" class="form-label fw-semibold">Aspect Ratio</label>
                            <select class="form-select" id="video_aspect_ratio" name="video_aspect_ratio">
                                <option value="9:16" {if ($old.video_aspect_ratio|default:$prompt.video_aspect_ratio) === '9:16'}selected{/if}>9:16 (Vertical Reel / TikTok)</option>
                                <option value="16:9" {if ($old.video_aspect_ratio|default:$prompt.video_aspect_ratio) === '16:9'}selected{/if}>16:9 (Landscape Cinematic)</option>
                                <option value="1:1" {if ($old.video_aspect_ratio|default:$prompt.video_aspect_ratio) === '1:1'}selected{/if}>1:1 (Square)</option>
                                <option value="4:5" {if ($old.video_aspect_ratio|default:$prompt.video_aspect_ratio) === '4:5'}selected{/if}>4:5 (Instagram Portrait)</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="video_duration" class="form-label fw-semibold">Video Duration</label>
                            <input type="text" class="form-control" id="video_duration" name="video_duration" value="{if !empty($old.video_duration)}{$old.video_duration|escape}{else}{$prompt.video_duration|default:'0:15'|escape}{/if}" placeholder="e.g. 0:15">
                        </div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label for="camera_motion" class="form-label fw-semibold">Camera Motion</label>
                            <input type="text" class="form-control" id="camera_motion" name="camera_motion" value="{if !empty($old.camera_motion)}{$old.camera_motion|escape}{else}{$prompt.camera_motion|escape}{/if}" placeholder="e.g. Slow Pan Right, Orbital 360, FPV Zoom">
                        </div>
                        <div class="col-md-6">
                            <label for="framerate" class="form-label fw-semibold">Framerate</label>
                            <input type="text" class="form-control" id="framerate" name="framerate" value="{if !empty($old.framerate)}{$old.framerate|escape}{else}{$prompt.framerate|default:'30fps'|escape}{/if}" placeholder="e.g. 24fps, 30fps, 60fps">
                        </div>
                    </div>

                    <div class="row">
                        <div class="col-md-6">
                            <label for="seed" class="form-label fw-semibold">Generation Seed</label>
                            <input type="text" class="form-control" id="seed" name="seed" value="{if !empty($old.seed)}{$old.seed|escape}{else}{$prompt.seed|escape}{/if}" placeholder="e.g. 4829104">
                        </div>
                        <div class="col-md-6">
                            <label for="style" class="form-label fw-semibold">Style Preset</label>
                            <input type="text" class="form-control" id="style" name="style" value="{if !empty($old.style)}{$old.style|escape}{else}{$prompt.style|escape}{/if}" placeholder="e.g. Cinematic, Photorealistic, Cyberpunk">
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
                        <div id="edit_image_preview_box" class="border rounded p-3 bg-light d-flex align-items-center justify-content-center" style="min-height: 180px;">
                            {if $prompt.image_url}
                                <img src="{$prompt.image_url|escape}" class="img-fluid rounded shadow-sm" style="max-height: 200px; object-fit: cover; width: 100%;">
                            {else}
                                <div class="text-muted text-center">
                                    <i class="bi bi-image fs-1 d-block mb-1 opacity-50"></i>
                                    <span class="small">No image set</span>
                                </div>
                            {/if}
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="image_file" class="form-label fw-semibold small text-muted">UPLOAD NEW IMAGE FILE</label>
                        <input type="file" class="form-control" id="image_file" name="image_file" accept="image/*" onchange="previewEditImage(this)">
                        <div class="form-text small">Upload JPG, PNG, WEBP or GIF (Max 5MB)</div>
                    </div>

                    <div class="mb-0">
                        <label for="image_url" class="form-label fw-semibold small text-muted">OR IMAGE URL</label>
                        <input type="text" class="form-control" id="image_url" name="image_url" value="{if !empty($old.image_url)}{$old.image_url|escape}{else}{$prompt.image_url|escape}{/if}" placeholder="https://images.unsplash.com/..." oninput="previewEditUrl(this.value)">
                    </div>
                </div>
            </div>

            <!-- Submit Buttons -->
            <div class="card border-0 shadow-sm mb-4">
                <div class="card-body p-4">
                    <button type="submit" class="btn btn-primary w-100 py-2 mb-2 fw-semibold shadow-sm"><i class="bi bi-check-lg me-1"></i> Update Prompt</button>
                    <a href="/admin/prompts/{$prompt.id}" class="btn btn-outline-info w-100 py-2 mb-2">View Prompt</a>
                    <a href="/admin/prompts" class="btn btn-outline-secondary w-100 py-2">Cancel</a>
                </div>
            </div>

            <div class="card border-0 shadow-sm">
                <div class="card-body p-4">
                    <h6 class="card-title fw-bold mb-3">Prompt Info</h6>
                    <ul class="list-unstyled small text-muted mb-0">
                        <li class="mb-2"><strong>Created:</strong> {$prompt.created_at|date_format:"%b %d, %Y %H:%M"}</li>
                        <li class="mb-0"><strong>Updated:</strong> {$prompt.updated_at|date_format:"%b %d, %Y %H:%M"}</li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
</form>

<script>
function previewEditImage(input) {
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('edit_image_preview_box').innerHTML = '<img src="' + e.target.result + '" class="img-fluid rounded shadow-sm" style="max-height: 200px; object-fit: cover; width: 100%;">';
        }
        reader.readAsDataURL(input.files[0]);
    }
}
function previewEditUrl(url) {
    if (url.trim().length > 5) {
        document.getElementById('edit_image_preview_box').innerHTML = '<img src="' + url + '" class="img-fluid rounded shadow-sm" style="max-height: 200px; object-fit: cover; width: 100%;" onerror="this.onerror=null; this.src=\'\';">';
    }
}
</script>
{/block}
