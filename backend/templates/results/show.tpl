{extends file="layouts/main.tpl"}

{block name="title"}Result #{$item.id} - Result Approvals - {$app_name}{/block}

{block name="page_title"}Result Approvals{/block}

{block name="styles"}
<style>
    /* Professional Layout & Breadcrumbs */
    .breadcrumb-nav {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.84rem;
        color: #64748b;
        margin-bottom: 0.5rem;
    }
    .breadcrumb-nav a {
        color: #64748b;
        text-decoration: none;
        transition: color 0.15s ease;
    }
    .breadcrumb-nav a:hover {
        color: #0f172a;
    }
    .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        flex-wrap: wrap;
        gap: 1rem;
    }
    .header-title-box h4 {
        font-weight: 700;
        color: #0f172a;
        margin-bottom: 0.2rem;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    /* Modern Showcase Card */
    .showcase-card {
        background: #ffffff;
        border-radius: 16px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05);
        overflow: hidden;
    }
    .showcase-header {
        padding: 16px 20px;
        border-bottom: 1px solid #f1f5f9;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: #ffffff;
    }
    .showcase-header h6 {
        font-weight: 600;
        color: #1e293b;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .image-stage {
        background: radial-gradient(circle at center, #1e293b 0%, #0f172a 100%);
        padding: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 480px;
        position: relative;
    }
    .image-stage img {
        max-height: 560px;
        max-width: 100%;
        border-radius: 12px;
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.6);
        transition: transform 0.25s ease, box-shadow 0.25s ease;
        object-fit: contain;
    }
    .image-stage img:hover {
        transform: scale(1.01);
    }
    .stage-tools {
        position: absolute;
        top: 16px;
        right: 16px;
        display: flex;
        gap: 8px;
        background: rgba(15, 23, 42, 0.65);
        backdrop-filter: blur(8px);
        padding: 6px 10px;
        border-radius: 30px;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .stage-tool-btn {
        background: transparent;
        border: none;
        color: #f8fafc;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        cursor: pointer;
        transition: background 0.15s, transform 0.1s;
        text-decoration: none;
    }
    .stage-tool-btn:hover {
        background: rgba(255, 255, 255, 0.2);
        color: #ffffff;
        transform: translateY(-1px);
    }

    /* Caption & Quotes */
    .caption-banner {
        padding: 16px 20px;
        background: #f8fafc;
        border-top: 1px solid #f1f5f9;
        display: flex;
        align-items: flex-start;
        gap: 14px;
    }
    .caption-icon-badge {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: #e2e8f0;
        color: #475569;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        flex-shrink: 0;
    }
    .caption-content small {
        font-size: 0.72rem;
        text-transform: uppercase;
        letter-spacing: 0.6px;
        font-weight: 700;
        color: #64748b;
        display: block;
        margin-bottom: 2px;
    }
    .caption-content p {
        margin: 0;
        color: #1e293b;
        font-size: 0.95rem;
        font-style: italic;
        font-weight: 500;
    }

    /* Side Panel Cards */
    .panel-card {
        background: #ffffff;
        border-radius: 16px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 2px 12px -2px rgba(15, 23, 42, 0.04);
        margin-bottom: 1.25rem;
        overflow: hidden;
    }
    .panel-header {
        padding: 14px 18px;
        border-bottom: 1px solid #f1f5f9;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    .panel-header h6 {
        font-weight: 700;
        font-size: 0.9rem;
        color: #1e293b;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .panel-body {
        padding: 18px;
    }

    /* Status Badges */
    .status-badge-hero {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 16px;
        border-radius: 12px;
        margin-bottom: 16px;
    }
    .status-badge-hero.status-pending {
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        color: #065f46;
    }
    .status-badge-hero.status-approved {
        background: #eff6ff;
        border: 1px solid #bfdbfe;
        color: #1e40af;
    }
    .status-badge-hero.status-rejected {
        background: #fff1f2;
        border: 1px solid #fecdd3;
        color: #9f1239;
    }
    .status-icon-circle {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
    }
    .status-pending .status-icon-circle {
        background: #10b981;
        color: #ffffff;
    }
    .status-approved .status-icon-circle {
        background: #3b82f6;
        color: #ffffff;
    }
    .status-rejected .status-icon-circle {
        background: #f43f5e;
        color: #ffffff;
    }

    /* Meta Details Grid */
    .meta-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-bottom: 18px;
    }
    .meta-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.85rem;
        padding-bottom: 8px;
        border-bottom: 1px dashed #f1f5f9;
    }
    .meta-item:last-child {
        border-bottom: none;
        padding-bottom: 0;
    }
    .meta-label {
        color: #64748b;
        display: flex;
        align-items: center;
        gap: 6px;
    }
    .meta-value {
        font-weight: 600;
        color: #1e293b;
    }

    /* Action Buttons */
    .btn-approve-hero {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        border: none;
        color: #ffffff;
        font-weight: 600;
        padding: 10px 16px;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
        transition: all 0.2s ease;
    }
    .btn-approve-hero:hover {
        background: linear-gradient(135deg, #059669 0%, #047857 100%);
        color: #ffffff;
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(16, 185, 129, 0.35);
    }
    .btn-reject-hero {
        background: #fffbeb;
        border: 1px solid #fde68a;
        color: #b45309;
        font-weight: 600;
        padding: 9px 16px;
        border-radius: 10px;
        transition: all 0.15s ease;
    }
    .btn-reject-hero:hover {
        background: #fef3c7;
        color: #92400e;
    }
    .btn-delete-hero {
        background: #ffffff;
        border: 1px solid #fee2e2;
        color: #ef4444;
        font-weight: 500;
        padding: 9px 16px;
        border-radius: 10px;
        transition: all 0.15s ease;
    }
    .btn-delete-hero:hover {
        background: #fef2f2;
        color: #dc2626;
        border-color: #fca5a5;
    }

    /* Creator Profile Box */
    .creator-profile-box {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px;
        border-radius: 12px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
    }
    .creator-avatar-lg {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
        color: #ffffff;
        font-weight: 700;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25);
        flex-shrink: 0;
    }
    .creator-info-title {
        font-weight: 700;
        font-size: 0.95rem;
        color: #0f172a;
        margin-bottom: 2px;
    }
    .creator-info-sub {
        font-size: 0.82rem;
        color: #64748b;
    }

    /* Prompt Box */
    .prompt-box {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 14px;
    }
    .prompt-box-text {
        font-family: inherit;
        font-size: 0.85rem;
        line-height: 1.5;
        color: #334155;
        max-height: 110px;
        overflow-y: auto;
        white-space: pre-wrap;
    }
</style>
{/block}

{block name="content"}
<!-- Breadcrumbs & Header -->
<div class="breadcrumb-nav">
    <a href="/admin/dashboard"><i class="bi bi-house-door me-1"></i>Dashboard</a>
    <i class="bi bi-chevron-right text-muted" style="font-size: 10px;"></i>
    <a href="/admin/results">Result Approvals</a>
    <i class="bi bi-chevron-right text-muted" style="font-size: 10px;"></i>
    <span class="text-dark fw-semibold">Result #{$item.id}</span>
</div>

<div class="page-header">
    <div class="header-title-box">
        <h4>
            <i class="bi bi-images text-primary"></i> Result #{$item.id} Moderation
            {if $item.status === 'pending'}
                <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 fs-6 fw-semibold px-2 py-1 ms-2">Pending Approval</span>
            {elseif $item.status === 'approved'}
                <span class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 fs-6 fw-semibold px-2 py-1 ms-2">Approved</span>
            {elseif $item.status === 'rejected'}
                <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 fs-6 fw-semibold px-2 py-1 ms-2">Rejected</span>
            {/if}
        </h4>
        <div class="text-muted small">Submitted on {$item.created_at|date_format:"%A, %B %d, %Y at %I:%M %p"}</div>
    </div>
    <div class="d-flex align-items-center gap-2">
        <a href="/admin/results" class="btn btn-outline-secondary btn-sm px-3 rounded-2 fw-medium">
            <i class="bi bi-arrow-left me-1"></i> Back to Queue
        </a>
        <a href="{$item.image_url|escape}" target="_blank" class="btn btn-light border btn-sm px-3 rounded-2 fw-medium text-dark">
            <i class="bi bi-box-arrow-up-right me-1"></i> Open Raw Image
        </a>
    </div>
</div>

<div class="row g-4">
    <!-- Main Showcase Column -->
    <div class="col-lg-7 col-xl-8">
        <div class="showcase-card">
            <div class="showcase-header">
                <h6><i class="bi bi-card-image text-primary"></i> High-Resolution Render</h6>
                <div class="d-flex align-items-center gap-2">
                    <button type="button" class="btn btn-outline-secondary btn-sm py-1 px-2 rounded-2" onclick="navigator.clipboard.writeText('{$item.image_url|escape}')" title="Copy Image URL">
                        <i class="bi bi-clipboard me-1"></i> Copy URL
                    </button>
                    <a href="{$item.image_url|escape}" download class="btn btn-outline-secondary btn-sm py-1 px-2 rounded-2" title="Download">
                        <i class="bi bi-download"></i>
                    </a>
                </div>
            </div>

            <!-- Image Viewport Stage -->
            <div class="image-stage">
                <div class="stage-tools">
                    <button type="button" class="stage-tool-btn" data-bs-toggle="modal" data-bs-target="#zoomModal" title="Full Screen Preview">
                        <i class="bi bi-arrows-fullscreen"></i>
                    </button>
                    <a href="{$item.image_url|escape}" target="_blank" class="stage-tool-btn" title="Open in New Tab">
                        <i class="bi bi-box-arrow-up-right"></i>
                    </a>
                </div>
                <img src="{$item.image_url|escape}" alt="Result #{$item.id}" data-bs-toggle="modal" data-bs-target="#zoomModal" style="cursor: pointer;">
            </div>

            <!-- Optional Caption -->
            {if $item.caption}
            <div class="caption-banner">
                <div class="caption-icon-badge">
                    <i class="bi bi-chat-quote-fill"></i>
                </div>
                <div class="caption-content">
                    <small>User Caption</small>
                    <p>"{$item.caption|escape}"</p>
                </div>
            </div>
            {/if}

            <div class="p-3 bg-white border-top d-flex justify-content-between align-items-center flex-wrap gap-2">
                <span class="text-muted small"><i class="bi bi-file-earmark-image me-1"></i> Path: <code class="text-secondary small">{$item.image_url|escape}</code></span>
                <span class="badge bg-light text-secondary border px-2 py-1"><i class="bi bi-hand-thumbs-up me-1 text-primary"></i> {$item.upvotes|default:0} Upvotes</span>
            </div>
        </div>
    </div>

    <!-- Sidebar Moderation Controls -->
    <div class="col-lg-5 col-xl-4">
        <!-- Moderation Decision Card -->
        <div class="panel-card">
            <div class="panel-header">
                <h6><i class="bi bi-shield-check text-primary"></i> Moderation Decision</h6>
                <span class="text-muted small">ID #{$item.id}</span>
            </div>
            <div class="panel-body">
                <!-- Status Banner -->
                {if $item.status === 'approved'}
                    <div class="status-badge-hero status-approved">
                        <div class="status-icon-circle"><i class="bi bi-check-lg"></i></div>
                        <div>
                            <div class="fw-bold fs-6">Approved & Public</div>
                            <div class="small opacity-75">Visible to all users in the gallery</div>
                        </div>
                    </div>
                {elseif $item.status === 'rejected'}
                    <div class="status-badge-hero status-rejected">
                        <div class="status-icon-circle"><i class="bi bi-x-lg"></i></div>
                        <div>
                            <div class="fw-bold fs-6">Rejected</div>
                            <div class="small opacity-75">Hidden from public gallery</div>
                        </div>
                    </div>
                {else}
                    <div class="status-badge-hero status-pending">
                        <div class="status-icon-circle"><i class="bi bi-hourglass-split"></i></div>
                        <div>
                            <div class="fw-bold fs-6">Pending Approval</div>
                            <div class="small opacity-75">Awaiting review from moderator</div>
                        </div>
                    </div>
                {/if}

                {if $item.rejection_reason}
                <div class="mb-3 p-3 bg-danger bg-opacity-10 rounded-3 border border-danger border-opacity-25 text-danger small">
                    <strong class="d-block mb-1"><i class="bi bi-exclamation-circle me-1"></i> Rejection Reason:</strong>
                    {$item.rejection_reason|escape}
                </div>
                {/if}

                <!-- Timeline / Details -->
                <div class="meta-list">
                    <div class="meta-item">
                        <span class="meta-label"><i class="bi bi-calendar3"></i> Submitted</span>
                        <span class="meta-value">{$item.created_at|date_format:"%b %d, %Y %H:%M"}</span>
                    </div>
                    {if $item.approved_at}
                    <div class="meta-item">
                        <span class="meta-label"><i class="bi bi-person-check"></i> Moderated By</span>
                        <span class="meta-value">{$item.reviewer_name|default:'Admin'|escape}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label"><i class="bi bi-clock-history"></i> Moderated On</span>
                        <span class="meta-value">{$item.approved_at|date_format:"%b %d, %Y %H:%M"}</span>
                    </div>
                    {/if}
                    <div class="meta-item">
                        <span class="meta-label"><i class="bi bi-hand-thumbs-up"></i> Community Votes</span>
                        <span class="meta-value">{$item.upvotes|default:0}</span>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="d-grid gap-2">
                    {if $item.status !== 'approved'}
                    <form method="POST" action="/admin/results/{$item.id}/approve">
                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                        <button type="submit" class="btn btn-approve-hero w-100 py-2">
                            <i class="bi bi-check2-circle me-1 fs-5 align-middle"></i> Approve & Publish Result
                        </button>
                    </form>
                    {/if}

                    {if $item.status !== 'rejected'}
                    <button type="button" class="btn btn-reject-hero w-100 py-2" data-bs-toggle="modal" data-bs-target="#rejectModalDetail">
                        <i class="bi bi-x-circle me-1 align-middle"></i> {if $item.status === 'approved'}Revoke & Reject Result{else}Reject Result{/if}
                    </button>
                    {/if}

                    <form method="POST" action="/admin/results/{$item.id}/delete" onsubmit="return confirm('Are you sure you want to permanently delete this result?')">
                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                        <button type="submit" class="btn btn-delete-hero w-100 py-2 mt-1">
                            <i class="bi bi-trash3 me-1 align-middle"></i> Delete Result
                        </button>
                    </form>
                </div>
            </div>
        </div>

        <!-- Creator Profile Card (No Duplicate Email) -->
        <div class="panel-card">
            <div class="panel-header">
                <h6><i class="bi bi-person-badge text-primary"></i> Creator Information</h6>
            </div>
            <div class="panel-body">
                <div class="creator-profile-box">
                    <div class="creator-avatar-lg">
                        {$item.creator_handle|default:'A'|ltrim:'@'|substr:0:1|upper}
                    </div>
                    <div class="overflow-hidden">
                        <div class="creator-info-title text-truncate">
                            {$item.creator_handle|escape}
                        </div>
                        {* Only display email if it is different from creator_handle *}
                        {if $item.user_email && $item.user_email !== $item.creator_handle && $item.user_email !== $item.creator_handle|ltrim:'@'}
                            <div class="creator-info-sub text-truncate">
                                <i class="bi bi-envelope me-1"></i>{$item.user_email|escape}
                            </div>
                        {else}
                            <div class="creator-info-sub text-truncate">Community Creator</div>
                        {/if}
                    </div>
                </div>

                {* Only show registered name if distinct from creator_handle *}
                {if $item.user_name && $item.user_name !== $item.creator_handle && $item.user_name !== $item.creator_handle|ltrim:'@'}
                <div class="mt-3 pt-2 border-top">
                    <div class="d-flex justify-content-between small text-muted">
                        <span>Full Name:</span>
                        <span class="text-dark fw-semibold">{$item.user_name|escape}</span>
                    </div>
                </div>
                {/if}
            </div>
        </div>

        <!-- Associated Prompt Context Card -->
        <div class="panel-card">
            <div class="panel-header">
                <h6><i class="bi bi-chat-left-quote text-primary"></i> Source Prompt</h6>
                <a href="/admin/prompts/{$item.prompt_id}" class="btn btn-outline-primary btn-sm py-0 px-2 rounded-2" style="font-size: 0.75rem;">
                    View Prompt <i class="bi bi-arrow-right ms-1"></i>
                </a>
            </div>
            <div class="panel-body">
                <div class="fw-bold text-dark mb-2 fs-6">
                    <a href="/admin/prompts/{$item.prompt_id}" class="text-decoration-none text-dark hover-primary">
                        {$item.prompt_title|escape}
                    </a>
                </div>

                {if $item.prompt_body}
                <div class="prompt-box mb-3">
                    <div class="prompt-box-text">{$item.prompt_body|escape}</div>
                </div>
                {/if}

                <div class="d-flex gap-2">
                    <a href="/admin/prompts/{$item.prompt_id}" class="btn btn-light border btn-sm w-100 fw-medium">
                        <i class="bi bi-pencil-square me-1"></i> Edit Prompt
                    </a>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal: Image Zoom Preview -->
<div class="modal fade" id="zoomModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-xl">
        <div class="modal-content border-0 shadow-lg bg-dark">
            <div class="modal-header border-0 py-2 px-3">
                <span class="text-white fw-medium small">{$item.creator_handle|escape} &mdash; Result #{$item.id}</span>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body text-center p-2">
                <img src="{$item.image_url|escape}" alt="" class="img-fluid rounded" style="max-height: 85vh; object-fit: contain;">
                {if $item.caption}
                <div class="text-light small mt-2">"{$item.caption|escape}"</div>
                {/if}
            </div>
        </div>
    </div>
</div>

<!-- Modal: Rejection Reason -->
{if $item.status !== 'rejected'}
<div class="modal fade" id="rejectModalDetail" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-3">
            <form method="POST" action="/admin/results/{$item.id}/reject">
                <input type="hidden" name="csrf_token" value="{$csrf_token}">
                <div class="modal-header border-bottom pb-3">
                    <h5 class="modal-title fw-bold text-dark"><i class="bi bi-shield-x text-danger me-2"></i>Reject Result #{$item.id}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body py-4">
                    <p class="text-secondary mb-3">Rejecting this creation will keep it hidden from the public prompt results gallery.</p>
                    <div class="mb-3">
                        <label class="form-label fw-semibold small text-muted">Reason for Rejection (Optional):</label>
                        <textarea name="rejection_reason" class="form-control" rows="3" placeholder="e.g. Low resolution, inappropriate content, does not reflect the prompt..."></textarea>
                    </div>
                </div>
                <div class="modal-footer border-top pt-3">
                    <button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-danger px-3 fw-semibold">Confirm Rejection</button>
                </div>
            </form>
        </div>
    </div>
</div>
{/if}
{/block}
