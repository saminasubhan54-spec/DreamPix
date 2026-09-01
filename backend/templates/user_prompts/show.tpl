{extends file="layouts/main.tpl"}

{block name="title"}User Prompt Details - {$app_name}{/block}

{block name="page_title"}User Prompt #{$prompt.id}{/block}

{block name="styles"}
<style>
    .badge-status {
        font-size: 0.8rem;
        font-weight: 600;
        padding: 6px 12px;
        border-radius: 20px;
        display: inline-flex;
        align-items: center;
    }
    .badge-status-pending {
        background-color: #fef3c7;
        color: #b45309;
        border: 1px solid #fde68a;
    }
    .badge-status-approved {
        background-color: #d1fae5;
        color: #047857;
        border: 1px solid #a7f3d0;
    }
    .badge-status-rejected {
        background-color: #ffe4e6;
        color: #be123c;
        border: 1px solid #fecdd3;
    }
    .content-box {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 16px;
        font-family: inherit;
        white-space: pre-wrap;
        color: #334155;
    }
</style>
{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/user-prompts">User Prompts</a></li>
                <li class="breadcrumb-item active">Prompt #{$prompt.id}</li>
            </ol>
        </nav>
        <h4 class="fw-bold mb-0">Prompt Details #{$prompt.id}</h4>
    </div>
    <div>
        <a href="/admin/user-prompts" class="btn btn-outline-secondary btn-sm">
            <i class="bi bi-arrow-left me-1"></i> Back to Prompts
        </a>
    </div>
</div>

<div class="row g-4">
    <div class="col-lg-8">
        <div class="card border-0 shadow-sm rounded-3 mb-4">
            <div class="card-header bg-white py-3 border-bottom-0">
                <h5 class="card-title fw-bold mb-0 text-dark">{$prompt.title|escape}</h5>
            </div>
            <div class="card-body pt-0">
                <div class="mb-4">
                    <label class="form-label text-muted fw-semibold small text-uppercase">Prompt Body</label>
                    <div class="content-box">{$prompt.prompt_body|escape}</div>
                </div>

                {if $prompt.negative_prompt}
                <div class="mb-4">
                    <label class="form-label text-muted fw-semibold small text-uppercase">Negative Prompt</label>
                    <div class="content-box">{$prompt.negative_prompt|escape}</div>
                </div>
                {/if}

                <div class="row g-3 p-3 bg-light rounded-3 border">
                    <div class="col-md-6">
                        <small class="text-muted d-block">Category</small>
                        <strong class="text-dark">{$prompt.category_name|default:'Uncategorized'|escape}</strong>
                    </div>
                    <div class="col-md-6">
                        <small class="text-muted d-block">Difficulty</small>
                        <strong class="text-dark">{$prompt.difficulty|capitalize|escape}</strong>
                    </div>
                    <div class="col-md-6">
                        <small class="text-muted d-block">Input Requirement</small>
                        <strong class="text-dark">{$prompt.input_requirement|escape}</strong>
                    </div>
                    <div class="col-md-6">
                        <small class="text-muted d-block">Best Models</small>
                        <strong class="text-dark">{$prompt.best_models|default:'-'|escape}</strong>
                    </div>
                    <div class="col-md-12">
                        <small class="text-muted d-block">Tags</small>
                        <span class="text-dark">{$prompt.tags|default:'-'|escape}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="col-lg-4">
        <div class="card border-0 shadow-sm rounded-3 mb-4">
            <div class="card-header bg-white py-3 border-bottom-0">
                <h5 class="card-title fw-bold mb-0 text-dark">Creator & Moderation</h5>
            </div>
            <div class="card-body pt-0">
                <div class="p-3 bg-light rounded-3 mb-4">
                    <div class="d-flex align-items-center gap-3">
                        <div class="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-flex align-items-center justify-content-center" style="width: 44px; height: 44px; font-size: 18px;">
                            {$prompt.user_name|default:'U'|substr:0:1|upper}
                        </div>
                        <div>
                            <div class="fw-bold text-dark">{$prompt.user_name|default:'User'|escape}</div>
                            <div class="text-muted small">{$prompt.user_email|default:'N/A'|escape}</div>
                        </div>
                    </div>
                </div>

                <div class="mb-3">
                    <label class="form-label text-muted fw-semibold small text-uppercase d-block">Current Status</label>
                    {if $prompt.status === 'approved'}
                        <span class="badge-status badge-status-approved">
                            <i class="bi bi-check-circle-fill me-1"></i> Approved
                        </span>
                    {elseif $prompt.status === 'rejected'}
                        <span class="badge-status badge-status-rejected">
                            <i class="bi bi-x-circle-fill me-1"></i> Rejected
                        </span>
                    {else}
                        <span class="badge-status badge-status-pending">
                            <i class="bi bi-clock-history me-1"></i> Pending Approval
                        </span>
                    {/if}
                </div>

                {if $prompt.rejection_reason}
                <div class="mb-3 p-3 bg-danger bg-opacity-10 rounded border border-danger border-opacity-25 text-danger small">
                    <strong>Rejection Reason:</strong>
                    <div class="mt-1">{$prompt.rejection_reason|escape}</div>
                </div>
                {/if}

                <div class="mb-4">
                    <small class="text-muted d-block">Submitted On</small>
                    <span class="fw-semibold text-dark">{$prompt.created_at|date_format:"%b %d, %Y at %H:%M"}</span>
                </div>

                <hr class="my-4">

                <div class="d-grid gap-2">
                    {if $prompt.status !== 'approved'}
                    <form method="POST" action="/admin/user-prompts/{$prompt.id}/approve">
                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                        <button type="submit" class="btn btn-success w-100 py-2 fw-semibold">
                            <i class="bi bi-check-circle-fill me-1"></i> Approve Prompt
                        </button>
                    </form>
                    {/if}

                    {if $prompt.status !== 'rejected'}
                    <button type="button" class="btn btn-outline-warning text-dark w-100 py-2 fw-semibold" data-bs-toggle="modal" data-bs-target="#rejectModalDetail">
                        <i class="bi bi-x-circle-fill me-1"></i> Reject Prompt
                    </button>
                    {/if}

                    <form method="POST" action="/admin/user-prompts/{$prompt.id}/delete" onsubmit="return confirm('Delete this prompt permanently?')">
                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                        <button type="submit" class="btn btn-light border text-danger w-100 py-2">
                            <i class="bi bi-trash me-1"></i> Delete Prompt
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal for Reject -->
{if $prompt.status !== 'rejected'}
<div class="modal fade" id="rejectModalDetail" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
            <form method="POST" action="/admin/user-prompts/{$prompt.id}/reject">
                <input type="hidden" name="csrf_token" value="{$csrf_token}">
                <div class="modal-header border-bottom-0 pb-0">
                    <h5 class="modal-title fw-bold">Reject Prompt #{$prompt.id}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body py-3">
                    <p class="text-secondary mb-3">Provide an optional rejection reason for the user:</p>
                    <textarea name="rejection_reason" class="form-control" rows="3" placeholder="Reason for rejection..."></textarea>
                </div>
                <div class="modal-footer border-top-0 pt-0">
                    <button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-danger px-3">Confirm Rejection</button>
                </div>
            </form>
        </div>
    </div>
</div>
{/if}
{/block}
