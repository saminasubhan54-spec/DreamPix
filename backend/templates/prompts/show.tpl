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
    </div>

    <div class="col-lg-4">
        {if $prompt.image_url}
        <div class="card border-0 shadow-sm mb-4 overflow-hidden">
            <img src="{$prompt.image_url|escape}" alt="{$prompt.title|escape}" class="card-img-top" style="height: 220px; object-fit: cover;">
            <div class="card-body py-2 px-3 bg-light border-top">
                <small class="text-muted text-break">{$prompt.image_url|escape}</small>
            </div>
        </div>
        {/if}

        <div class="card border-0 shadow-sm mb-4">
            <div class="card-body">
                <h6 class="card-title">Details</h6>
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
                        <td class="text-muted">Input Req.</td>
                        <td>{$prompt.input_requirement|escape|ucfirst}</td>
                    </tr>
                    <tr>
                        <td class="text-muted">Models</td>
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
                <h6 class="card-title">Input Notes</h6>
                <p class="mb-0">{$prompt.input_notes|escape}</p>
            </div>
        </div>
        {/if}
    </div>
</div>
{/block}
