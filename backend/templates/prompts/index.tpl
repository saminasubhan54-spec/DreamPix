{extends file="layouts/main.tpl"}

{block name="title"}Prompts - {$app_name}{/block}

{block name="page_title"}Prompts{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard" class="text-decoration-none">Dashboard</a></li>
                <li class="breadcrumb-item active">Prompts</li>
            </ol>
        </nav>
        <h4 class="fw-bold mb-0">Prompt Catalog</h4>
    </div>
    <a href="/admin/prompts/create" class="btn btn-primary px-3 shadow-sm rounded-2">
        <i class="bi bi-plus-lg me-1"></i> Add Prompt
    </a>
</div>

<div class="card border-0 shadow-sm">
    <div class="card-body p-4">
        <form method="GET" action="/admin/prompts" class="row g-2 mb-4">
            <div class="col-md-3">
                <div class="input-group">
                    <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-search"></i></span>
                    <input type="text" name="search" class="form-control border-start-0 ps-0" placeholder="Search prompts..." value="{$search|escape}">
                </div>
            </div>
            <div class="col-md-2">
                <select name="type" class="form-select">
                    <option value="">All Media</option>
                    <option value="photo" {if isset($filter_type) && $filter_type === 'photo'}selected{/if}>📷 Photos Only</option>
                    <option value="video" {if isset($filter_type) && $filter_type === 'video'}selected{/if}>🎬 Videos Only</option>
                </select>
            </div>
            <div class="col-md-2">
                <select name="status" class="form-select">
                    <option value="">All Status</option>
                    <option value="draft" {if $filter_status === 'draft'}selected{/if}>Draft</option>
                    <option value="published" {if $filter_status === 'published'}selected{/if}>Published</option>
                    <option value="archived" {if $filter_status === 'archived'}selected{/if}>Archived</option>
                </select>
            </div>
            <div class="col-md-3">
                <select name="category_id" class="form-select">
                    <option value="">All Categories</option>
                    {foreach $categories as $cat}
                        <option value="{$cat.id}" {if isset($filter_category_id) && $filter_category_id == $cat.id}selected{/if}>{$cat.name|escape}</option>
                    {/foreach}
                </select>
            </div>
            <div class="col-md-1">
                <button type="submit" class="btn btn-primary w-100 px-0"><i class="bi bi-funnel me-1"></i> Filter</button>
            </div>
            <div class="col-md-1">
                <a href="/admin/prompts" class="btn btn-outline-secondary w-100 px-0"><i class="bi bi-x-lg"></i> Clear</a>
            </div>
        </form>

        {if isset($success) && $success}
        <div class="alert alert-success alert-dismissible fade show rounded-3 mb-4" role="alert">
            <i class="bi bi-check-circle-fill me-2"></i> {$success}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
        {/if}

        {if isset($error) && $error}
        <div class="alert alert-danger alert-dismissible fade show rounded-3 mb-4" role="alert">
            <i class="bi bi-exclamation-triangle-fill me-2"></i> {$error}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
        {/if}

        <div class="table-responsive">
            <table class="table align-middle table-hover mb-0">
                <thead class="table-light">
                    <tr>
                        <th style="width:45px">#</th>
                        <th>Prompt / Preview</th>
                        <th>Category</th>
                        <th>Type & Specs</th>
                        <th>Engagement</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th style="width: 140px;" class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {if $prompts}
                        {foreach $prompts as $prompt}
                        <tr>
                            <td class="fw-semibold text-muted">{$prompt.id}</td>
                            <td>
                                <div class="d-flex align-items-center gap-3">
                                    <div class="prompt-thumb-box position-relative shadow-sm" style="width: 48px; height: 48px; border-radius: 8px;">
                                        {if $prompt.image_url}
                                            <img src="{$prompt.image_url|escape}" alt="{$prompt.title|escape}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" style="width:100%; height:100%; object-fit:cover; border-radius: 8px;">
                                            <div class="w-100 h-100 align-items-center justify-content-center text-muted" style="display:none;"><i class="bi bi-image fs-5"></i></div>
                                        {else}
                                            <div class="w-100 h-100 d-flex align-items-center justify-content-center text-muted"><i class="bi bi-image fs-5"></i></div>
                                        {/if}
                                        {if $prompt.is_video}
                                            <span class="position-absolute bottom-0 end-0 bg-dark bg-opacity-75 text-white rounded-bottom px-1" style="font-size: 9px; line-height: 1.2;" title="AI Video Prompt">
                                                <i class="bi bi-play-fill text-warning"></i>
                                            </span>
                                        {/if}
                                    </div>
                                    <div>
                                        <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
                                            <a href="/admin/prompts/{$prompt.id}" class="fw-bold text-dark text-decoration-none">{$prompt.title|escape|truncate:50}</a>
                                            {if $prompt.is_video}
                                                <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 px-2 py-0" style="font-size: 11px;">
                                                    <i class="bi bi-camera-video-fill me-1"></i>VIDEO {if $prompt.video_duration}{$prompt.video_duration}{/if}
                                                </span>
                                            {else}
                                                <span class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-2 py-0" style="font-size: 11px;">
                                                    <i class="bi bi-image me-1"></i>PHOTO
                                                </span>
                                            {/if}
                                        </div>
                                        <span class="text-muted small d-block" style="max-width: 320px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">{$prompt.prompt_body|escape}</span>
                                        {if $prompt.best_models}
                                            <span class="badge bg-light text-secondary border px-1 py-0 mt-1" style="font-size: 10px;"><i class="bi bi-cpu me-1"></i>{$prompt.best_models|escape|truncate:30}</span>
                                        {/if}
                                    </div>
                                </div>
                            </td>
                            <td>
                                {if $prompt.category_name}
                                    <span class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-2 py-1">{$prompt.category_name|escape}</span>
                                {else}
                                    <span class="text-muted small">-</span>
                                {/if}
                            </td>
                            <td>
                                {if $prompt.is_video}
                                    <div class="d-flex flex-column gap-1">
                                        <span class="badge bg-dark text-white px-2 py-1" style="font-size: 11px; width: fit-content;">
                                            <i class="bi bi-aspect-ratio me-1"></i>{$prompt.video_aspect_ratio|default:'9:16'}
                                        </span>
                                        {if $prompt.camera_motion}
                                            <span class="text-muted small" style="font-size: 11px;"><i class="bi bi-arrows-move me-1"></i>{$prompt.camera_motion|escape|truncate:22}</span>
                                        {/if}
                                    </div>
                                {else}
                                    <div class="d-flex flex-column gap-1">
                                        <span class="badge bg-light text-dark border px-2 py-1" style="font-size: 11px; width: fit-content;">
                                            <i class="bi bi-aspect-ratio me-1"></i>{$prompt.video_aspect_ratio|default:'1:1'}
                                        </span>
                                        <span class="text-muted small" style="font-size: 11px;">High-Res Photo</span>
                                    </div>
                                {/if}
                            </td>
                            <td>
                                <div class="d-flex flex-column gap-1 small">
                                    <span class="text-danger"><i class="bi bi-heart-fill me-1"></i>{$prompt.favourite_count|default:0} likes</span>
                                    <span class="text-primary"><i class="bi bi-clipboard-check me-1"></i>{$prompt.copy_count|default:0} copies</span>
                                </div>
                            </td>
                            <td>
                                {if $prompt.status === 'published' || $prompt.status === 'approved'}
                                    <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-2 py-1"><i class="bi bi-check-circle-fill me-1"></i>Published</span>
                                {elseif $prompt.status === 'archived'}
                                    <span class="badge bg-secondary bg-opacity-10 text-secondary border border-secondary border-opacity-25 px-2 py-1"><i class="bi bi-archive me-1"></i>Archived</span>
                                {else}
                                    <span class="badge bg-warning bg-opacity-10 text-dark border border-warning border-opacity-25 px-2 py-1"><i class="bi bi-clock-history me-1"></i>Draft</span>
                                {/if}
                            </td>
                            <td class="text-muted small">{$prompt.created_at|date_format:"%b %d, %Y"}</td>
                            <td class="text-end">
                                <div class="btn-action-group">
                                    <!-- View Action -->
                                    <a href="/admin/prompts/{$prompt.id}" class="btn-action-icon btn-view" title="View Prompt" data-bs-toggle="tooltip">
                                        <i class="bi bi-eye"></i>
                                    </a>
                                    <!-- Edit Action -->
                                    <a href="/admin/prompts/{$prompt.id}/edit" class="btn-action-icon btn-edit" title="Edit Prompt" data-bs-toggle="tooltip">
                                        <i class="bi bi-pencil"></i>
                                    </a>
                                    <!-- Image Action -->
                                    <button type="button" class="btn-action-icon btn-image position-relative" data-bs-toggle="modal" data-bs-target="#imageModal{$prompt.id}" title="Manage Prompt Image" data-bs-toggle="tooltip">
                                        <i class="bi bi-image"></i>
                                        {if $prompt.image_url}
                                        <span class="position-absolute top-0 start-100 translate-middle p-1 bg-success border border-light rounded-circle"></span>
                                        {/if}
                                    </button>
                                    
                                    <!-- Dropdown for publish/archive/delete -->
                                    <div class="dropdown d-inline">
                                        <button class="btn-action-icon btn-more" type="button" data-bs-toggle="dropdown" aria-expanded="false" title="More Actions">
                                            <i class="bi bi-three-dots-vertical"></i>
                                        </button>
                                        <ul class="dropdown-menu dropdown-menu-end">
                                            {if $prompt.status !== 'published' && $prompt.status !== 'approved'}
                                            <li>
                                                <form method="POST" action="/admin/prompts/{$prompt.id}/publish" class="d-inline">
                                                    <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                                    <button type="submit" class="dropdown-item text-success"><i class="bi bi-check-circle me-2"></i>Publish</button>
                                                </form>
                                            </li>
                                            {else}
                                            <li>
                                                <form method="POST" action="/admin/prompts/{$prompt.id}/unpublish" class="d-inline">
                                                    <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                                    <button type="submit" class="dropdown-item text-warning"><i class="bi bi-pause-circle me-2"></i>Unpublish</button>
                                                </form>
                                            </li>
                                            {/if}

                                            {if $prompt.status !== 'archived'}
                                            <li>
                                                <form method="POST" action="/admin/prompts/{$prompt.id}/archive" class="d-inline">
                                                    <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                                    <button type="submit" class="dropdown-item text-secondary"><i class="bi bi-archive me-2"></i>Archive</button>
                                                </form>
                                            </li>
                                            {/if}

                                            <li><hr class="dropdown-divider"></li>
                                            <li>
                                                <form method="POST" action="/admin/prompts/{$prompt.id}/delete" class="d-inline" onsubmit="return confirm('Are you sure you want to delete this prompt?')">
                                                    <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                                    <button type="submit" class="dropdown-item text-danger"><i class="bi bi-trash me-2"></i>Delete</button>
                                                </form>
                                            </li>
                                        </ul>
                                    </div>
                                </div>

                                <!-- Image Action Modal -->
                                <div class="modal fade" id="imageModal{$prompt.id}" tabindex="-1" aria-labelledby="imageModalLabel{$prompt.id}" aria-hidden="true">
                                    <div class="modal-dialog modal-dialog-centered">
                                        <div class="modal-content border-0 shadow">
                                            <form method="POST" action="/admin/prompts/{$prompt.id}/image" enctype="multipart/form-data">
                                                <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                                <div class="modal-header border-bottom-0">
                                                    <h5 class="modal-title fw-bold" id="imageModalLabel{$prompt.id}"><i class="bi bi-image text-primary me-2"></i>Prompt Image - #{$prompt.id}</h5>
                                                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                                </div>
                                                <div class="modal-body text-start py-2">
                                                    <div class="mb-3 text-center">
                                                        <div id="modal_image_preview_box_{$prompt.id}">
                                                            {if $prompt.image_url}
                                                            <img src="{$prompt.image_url|escape}" alt="{$prompt.title|escape}" class="img-fluid rounded shadow-sm border" style="max-height: 220px; object-fit: cover; width: 100%;">
                                                            {else}
                                                            <div class="p-4 bg-light rounded text-muted border">
                                                                <i class="bi bi-image fs-1 d-block mb-1 opacity-50"></i>
                                                                No image set for this prompt.
                                                            </div>
                                                            {/if}
                                                        </div>
                                                    </div>
                                                    <div class="mb-3">
                                                        <label class="form-label fw-semibold small text-muted">UPLOAD IMAGE FILE</label>
                                                        <input type="file" name="image_file" class="form-control" accept="image/*" onchange="previewModalImage(this, 'modal_image_preview_box_{$prompt.id}')">
                                                        <div class="form-text small">Supports JPG, PNG, WEBP, GIF (Max 5MB)</div>
                                                    </div>
                                                    <div class="mb-2">
                                                        <label class="form-label fw-semibold small text-muted">OR IMAGE URL</label>
                                                        <input type="text" name="image_url" class="form-control" value="{$prompt.image_url|default:''|escape}" placeholder="https://images.unsplash.com/..." oninput="previewModalUrl(this.value, 'modal_image_preview_box_{$prompt.id}')">
                                                    </div>
                                                </div>
                                                <div class="modal-footer border-top-0 pt-0">
                                                    <button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
                                                    <button type="submit" class="btn btn-primary px-3"><i class="bi bi-check-lg me-1"></i> Save Image</button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            </td>
                        </tr>
                        {/foreach}
                    {else}
                        <tr>
                            <td colspan="8" class="text-center text-muted py-5">
                                <i class="bi bi-inbox fs-1 d-block mb-2 opacity-50"></i>
                                No prompts found.
                            </td>
                        </tr>
                    {/if}
                </tbody>
            </table>
        </div>

        <!-- Table Footer / Pagination -->
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4 pt-3 border-top">
            <div class="text-muted small">Showing {if $total > 0}{($page-1)*$per_page+1}{else}0{/if}-{min($page*$per_page, $total)} of {$total} prompts</div>
            {if $total_pages > 1}
            <nav>
                <ul class="pagination pagination-sm mb-0">
                    <li class="page-item {if $page <= 1}disabled{/if}">
                        <a class="page-link" href="?page={$page-1}&search={$search|escape}&type={$filter_type|default:''}&status={$filter_status}&category_id={$filter_category_id|default:''}">Previous</a>
                    </li>
                    {for $p=1 to $total_pages}
                        {if $p == $page}
                            <li class="page-item active"><span class="page-link">{$p}</span></li>
                        {elseif abs($p - $page) <= 2 || $p == 1 || $p == $total_pages}
                            <li class="page-item"><a class="page-link" href="?page={$p}&search={$search|escape}&type={$filter_type|default:''}&status={$filter_status}&category_id={$filter_category_id|default:''}">{$p}</a></li>
                        {elseif abs($p - $page) == 3}
                            <li class="page-item disabled"><span class="page-link">...</span></li>
                        {/if}
                    {/for}
                    <li class="page-item {if $page >= $total_pages}disabled{/if}">
                        <a class="page-link" href="?page={$page+1}&search={$search|escape}&type={$filter_type|default:''}&status={$filter_status}&category_id={$filter_category_id|default:''}">Next</a>
                    </li>
                </ul>
            </nav>
            {/if}
        </div>
    </div>
</div>

<script>
function previewModalImage(input, previewBoxId) {
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById(previewBoxId).innerHTML = '<img src="' + e.target.result + '" class="img-fluid rounded shadow-sm border" style="max-height: 220px; object-fit: cover; width: 100%;">';
        }
        reader.readAsDataURL(input.files[0]);
    }
}
function previewModalUrl(url, previewBoxId) {
    if (url.trim().length > 5) {
        document.getElementById(previewBoxId).innerHTML = '<img src="' + url + '" class="img-fluid rounded shadow-sm border" style="max-height: 220px; object-fit: cover; width: 100%;" onerror="this.onerror=null; this.src=\'\';">';
    }
}
</script>
{/block}
