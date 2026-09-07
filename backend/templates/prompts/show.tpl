{extends file="layouts/main.tpl"}

{block name="title"}View Prompt - {$app_name}{/block}

{block name="page_title"}View Prompt{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/prompts">Prompts</a></li>
                <li class="breadcrumb-item active">{$prompt.title|escape|truncate:40}</li>
            </ol>
        </nav>
    </div>
    <div>
        <a href="/admin/prompts/{$prompt.id}/edit" class="btn btn-primary btn-sm"><i class="bi bi-pencil"></i> Edit</a>
        <a href="/admin/prompts" class="btn btn-outline-secondary btn-sm">Back to List</a>
    </div>
</div>

<div class="row">
    <div class="col-lg-8">
        <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white d-flex justify-content-between align-items-center">
                <h6 class="mb-0">{$prompt.title|escape}</h6>
                <div>
                    {if $prompt.is_video}
                        <span class="badge bg-danger"><i class="bi bi-camera-video-fill me-1"></i>Video Prompt</span>
                    {else}
                        <span class="badge bg-primary"><i class="bi bi-image me-1"></i>Photo Prompt</span>
                    {/if}
                    {if $prompt.status === 'published' || $prompt.status === 'approved'}
                        <span class="badge bg-success">Published</span>
                    {elseif $prompt.status === 'archived'}
                        <span class="badge bg-dark">Archived</span>
                    {else}
                        <span class="badge bg-warning text-dark">Draft</span>
                    {/if}
                    {if $prompt.difficulty === 'advanced'}
                        <span class="badge bg-danger">Advanced</span>
                    {elseif $prompt.difficulty === 'intermediate'}
                        <span class="badge bg-warning text-dark">Intermediate</span>
                    {else}
                        <span class="badge bg-light text-dark">Beginner</span>
                    {/if}
                </div>
            </div>
            <div class="card-body">
                <div class="mb-4">
                    <label class="form-label fw-bold text-muted small">PROMPT BODY</label>
                    <div class="p-3 bg-light rounded" style="white-space: pre-wrap; font-family: monospace;">{$prompt.prompt_body|escape}</div>
                </div>

                {if $prompt.negative_prompt}
                <div class="mb-4">
                    <label class="form-label fw-bold text-muted small">NEGATIVE PROMPT</label>
                    <div class="p-3 bg-light rounded" style="white-space: pre-wrap; font-family: monospace;">{$prompt.negative_prompt|escape}</div>
                </div>
                {/if}

                {if $prompt.tags}
                <div class="mb-3">
                    <label class="form-label fw-bold text-muted small">TAGS</label>
                    <div>
                        {foreach $tags_array as $tag}
                            <span class="badge bg-secondary me-1">{$tag|escape}</span>
                        {/foreach}
                    </div>
                </div>
                {/if}
            </div>
        </div>

        {if $prompt.is_video}
        <!-- Video Specifications Card -->
        <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white py-3">
                <h6 class="mb-0 fw-bold"><i class="bi bi-camera-reels text-danger me-2"></i>AI Video Generation Specifications</h6>
            </div>
            <div class="card-body p-4">
                <div class="row g-3">
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded border">
                            <span class="text-muted small d-block">ASPECT RATIO</span>
                            <span class="fw-bold fs-6">{$prompt.video_aspect_ratio|default:'9:16'|escape}</span>
                        </div>
                    </div>
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded border">
                            <span class="text-muted small d-block">DURATION</span>
                            <span class="fw-bold fs-6">{$prompt.video_duration|default:'0:15'|escape}</span>
                        </div>
                    </div>
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded border">
                            <span class="text-muted small d-block">CAMERA MOTION</span>
                            <span class="fw-bold fs-6">{$prompt.camera_motion|default:'Static / Subtle'|escape}</span>
                        </div>
                    </div>
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded border">
                            <span class="text-muted small d-block">FRAMERATE</span>
                            <span class="fw-bold fs-6">{$prompt.framerate|default:'30fps'|escape}</span>
                        </div>
                    </div>
                    {if $prompt.seed}
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded border">
                            <span class="text-muted small d-block">SEED</span>
                            <span class="fw-bold fs-6">{$prompt.seed|escape}</span>
                        </div>
                    </div>
                    {/if}
                    {if $prompt.style}
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded border">
                            <span class="text-muted small d-block">STYLE PRESET</span>
                            <span class="fw-bold fs-6">{$prompt.style|escape}</span>
                        </div>
                    </div>
                    {/if}
                </div>
            </div>
        </div>
        {/if}
    </div>

    <div class="col-lg-4">
        {if $prompt.image_url}
        <div class="card border-0 shadow-sm mb-4 overflow-hidden">
            <div class="position-relative">
                <img src="{$prompt.image_url|escape}" alt="{$prompt.title|escape}" class="card-img-top" style="height: 240px; object-fit: cover;">
                {if $prompt.is_video}
                    <span class="position-absolute bottom-0 start-0 m-2 badge bg-dark bg-opacity-75 text-white px-2 py-1"><i class="bi bi-play-circle-fill text-warning me-1"></i>Video Poster Frame</span>
                {else}
                    <span class="position-absolute bottom-0 start-0 m-2 badge bg-dark bg-opacity-75 text-white px-2 py-1"><i class="bi bi-image me-1"></i>Preview Image</span>
                {/if}
            </div>
            <div class="card-body py-2 px-3 bg-light border-top">
                <small class="text-muted text-break">{$prompt.image_url|escape}</small>
            </div>
        </div>
        {/if}

        <!-- Engagement Metrics Card -->
        <div class="card border-0 shadow-sm mb-4">
            <div class="card-body">
                <h6 class="card-title fw-bold mb-3">Engagement & Popularity</h6>
                <div class="row text-center">
                    <div class="col-6 border-end">
                        <div class="fs-4 fw-bold text-danger"><i class="bi bi-heart-fill me-1"></i>{$prompt.favourite_count|default:0}</div>
                        <span class="text-muted small">Favorites</span>
                    </div>
                    <div class="col-6">
                        <div class="fs-4 fw-bold text-primary"><i class="bi bi-clipboard-check me-1"></i>{$prompt.copy_count|default:0}</div>
                        <span class="text-muted small">Prompt Copies</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="card border-0 shadow-sm mb-4">
            <div class="card-body">
                <h6 class="card-title fw-bold">Details</h6>
                <table class="table table-sm table-borderless mb-0">
                    <tr>
                        <td class="text-muted" style="width:40%">Category</td>
                        <td>
                            {if $prompt.category_name}
                                <span class="badge bg-info">{$prompt.category_name|escape}</span>
                            {else}
                                <span class="text-muted">-</span>
                            {/if}
                        </td>
                    </tr>
                    <tr>
                        <td class="text-muted">Type</td>
                        <td>{if $prompt.is_video}<span class="badge bg-danger">Video</span>{else}<span class="badge bg-primary">Photo</span>{/if}</td>
                    </tr>
                    <tr>
                        <td class="text-muted">Input Req.</td>
                        <td>{$prompt.input_requirement|escape|ucfirst}</td>
                    </tr>
                    <tr>
                        <td class="text-muted">Best Models</td>
                        <td>{$prompt.best_models|default:'-'|escape}</td>
                    </tr>
                    <tr>
                        <td class="text-muted">Created</td>
                        <td>{$prompt.created_at|date_format:"%b %d, %Y %H:%M"}</td>
                    </tr>
                    <tr>
                        <td class="text-muted">Updated</td>
                        <td>{$prompt.updated_at|date_format:"%b %d, %Y %H:%M"}</td>
                    </tr>
                </table>
            </div>
        </div>

        {if $prompt.input_notes}
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <h6 class="card-title fw-bold">Input Notes</h6>
                <p class="mb-0">{$prompt.input_notes|escape}</p>
            </div>
        </div>
        {/if}
    </div>
</div>
{/block}
