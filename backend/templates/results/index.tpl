{extends file="layouts/main.tpl"}

{block name="title"}Result Approvals - {$app_name}{/block}

{block name="page_title"}Result Approvals{/block}

{block name="styles"}
<style>
    /* Filter Tabs */
    .filter-tabs {
        background: #f1f5f9;
        padding: 4px;
        border-radius: 12px;
        display: inline-flex;
        gap: 4px;
    }
    .filter-tabs .nav-link {
        color: #64748b;
        font-weight: 500;
        font-size: 0.85rem;
        padding: 8px 16px;
        border-radius: 9px;
        transition: all 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        text-decoration: none;
    }
    .filter-tabs .nav-link:hover {
        color: #0f172a;
    }
    .filter-tabs .nav-link.active {
        background: #ffffff;
        color: #2563eb;
        font-weight: 600;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
    }
    .badge-count {
        font-size: 0.72rem;
        padding: 2px 7px;
        border-radius: 10px;
    }

    /* Pending Approval IN GREEN */
    .badge-status-pending {
        background-color: #dcfce7;
        color: #15803d;
        border: 1px solid #86efac;
        font-weight: 700;
        font-size: 0.75rem;
        padding: 5px 12px;
        border-radius: 20px;
        display: inline-flex;
        align-items: center;
        box-shadow: 0 1px 2px rgba(22, 163, 74, 0.12);
    }
    .badge-status-approved {
        background-color: #eff6ff;
        color: #1d4ed8;
        border: 1px solid #bfdbfe;
        font-weight: 600;
        font-size: 0.75rem;
        padding: 5px 12px;
        border-radius: 20px;
        display: inline-flex;
        align-items: center;
    }
    .badge-status-rejected {
        background-color: #fff1f2;
        color: #be123c;
        border: 1px solid #fecdd3;
        font-weight: 600;
        font-size: 0.75rem;
        padding: 5px 12px;
        border-radius: 20px;
        display: inline-flex;
        align-items: center;
    }

    /* Image Thumbnail Box */
    .result-thumb-wrapper {
        position: relative;
        width: 56px;
        height: 56px;
        border-radius: 10px;
        overflow: hidden;
        background: #e2e8f0;
        border: 1px solid #cbd5e1;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .result-thumb-wrapper:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    .result-thumb-wrapper img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .result-thumb-overlay {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        opacity: 0;
        transition: opacity 0.15s ease;
        font-size: 14px;
    }
    .result-thumb-wrapper:hover .result-thumb-overlay {
        opacity: 1;
    }

    /* Creator Cell Styling */
    .creator-cell {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .creator-avatar-chip {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
        color: #ffffff;
        font-weight: 700;
        font-size: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 2px 6px rgba(79, 70, 229, 0.25);
    }
    .creator-text-box {
        overflow: hidden;
        max-width: 180px;
    }
    .creator-name {
        font-weight: 600;
        color: #0f172a;
        font-size: 0.88rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .creator-email-sub {
        font-size: 0.78rem;
        color: #64748b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* High-End Actions Deck */
    .table-actions-deck {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #f8fafc;
        padding: 4px 8px;
        border-radius: 10px;
        border: 1px solid #e2e8f0;
    }
    .action-btn {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        font-size: 14px;
        transition: all 0.15s ease-in-out;
        cursor: pointer;
        text-decoration: none;
        padding: 0;
    }
    .action-btn-view {
        color: #2563eb;
    }
    .action-btn-view:hover {
        background: #eff6ff;
        color: #1d4ed8;
        border-color: #93c5fd;
        transform: translateY(-1px);
        box-shadow: 0 2px 6px rgba(37, 99, 235, 0.18);
    }
    .action-btn-approve {
        color: #059669;
    }
    .action-btn-approve:hover {
        background: #ecfdf5;
        color: #047857;
        border-color: #86efac;
        transform: translateY(-1px);
        box-shadow: 0 2px 6px rgba(5, 150, 105, 0.2);
    }
    .action-btn-reject {
        color: #d97706;
    }
    .action-btn-reject:hover {
        background: #fffbeb;
        color: #b45309;
        border-color: #fde68a;
        transform: translateY(-1px);
        box-shadow: 0 2px 6px rgba(217, 119, 6, 0.2);
    }
    .action-btn-delete {
        color: #dc2626;
    }
    .action-btn-delete:hover {
        background: #fef2f2;
        color: #b91c1c;
        border-color: #fca5a5;
        transform: translateY(-1px);
        box-shadow: 0 2px 6px rgba(220, 38, 38, 0.2);
    }
</style>
{/block}

{block name="content"}
<!-- Page Breadcrumb & Header -->
<div class="d-flex justify-content-between align-items-center mb-3">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1 small">
                <li class="breadcrumb-item"><a href="/admin/dashboard" class="text-decoration-none text-secondary">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="#" class="text-decoration-none text-secondary">Content</a></li>
                <li class="breadcrumb-item active text-dark fw-semibold">Result Approvals</li>
            </ol>
        </nav>
        <h4 class="fw-bold mb-0 text-dark"><i class="bi bi-images text-primary me-2"></i>User Uploaded Results</h4>
    </div>
</div>

<div class="card border-0 shadow-sm rounded-3">
    <div class="card-body p-4">
        <!-- Filter Tabs & Search Header -->
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
            <div class="filter-tabs">
                <a class="nav-link {if $filter_status === 'pending'}active{/if}" href="/admin/results?status=pending&search={$search|escape}">
                    <i class="bi bi-hourglass-split text-success"></i> Pending Approval
                    <span class="badge bg-success text-white badge-count">{$pending_count}</span>
                </a>
                <a class="nav-link {if $filter_status === 'approved'}active{/if}" href="/admin/results?status=approved&search={$search|escape}">
                    <i class="bi bi-check-circle text-primary"></i> Approved
                    <span class="badge bg-primary text-white badge-count">{$approved_count}</span>
                </a>
                <a class="nav-link {if $filter_status === 'rejected'}active{/if}" href="/admin/results?status=rejected&search={$search|escape}">
                    <i class="bi bi-x-circle text-danger"></i> Rejected
                    <span class="badge bg-danger text-white badge-count">{$rejected_count}</span>
                </a>
                <a class="nav-link {if $filter_status === '' || $filter_status === 'all'}active{/if}" href="/admin/results?status=all&search={$search|escape}">
                    <i class="bi bi-collection"></i> All Results
                    <span class="badge bg-secondary text-white badge-count">{$all_count}</span>
                </a>
            </div>

            <!-- Search Form -->
            <form method="GET" action="/admin/results" class="d-flex gap-2" style="max-width: 400px; width: 100%;">
                <input type="hidden" name="status" value="{$filter_status|escape}">
                <div class="input-group">
                    <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-search"></i></span>
                    <input type="text" name="search" class="form-control border-start-0 ps-0" placeholder="Search prompt, creator, caption..." value="{$search|escape}">
                    <button type="submit" class="btn btn-primary px-3">Search</button>
                    {if $search}
                    <a href="/admin/results?status={$filter_status|escape}" class="btn btn-outline-secondary"><i class="bi bi-x-lg"></i></a>
                    {/if}
                </div>
            </form>
        </div>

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

        <!-- Modern Data Table -->
        <div class="table-responsive">
            <table class="table align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th style="width: 50px;">#</th>
                        <th style="width: 80px;">Image</th>
                        <th style="width: 220px;">Prompt</th>
                        <th style="width: 220px;">Creator</th>
                        <th>Caption / Details</th>
                        <th style="width: 170px;">Status</th>
                        <th style="width: 130px;">Uploaded</th>
                        <th style="width: 180px;" class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {if $results}
                        {foreach $results as $res}
                        <tr>
                            <td class="text-muted fw-bold">{$res.id}</td>
                            <td>
                                {if $res.image_url}
                                <div class="result-thumb-wrapper" data-bs-toggle="modal" data-bs-target="#imgModal{$res.id}" title="Click to preview">
                                    <img src="{$res.image_url|escape}" alt="Result #{$res.id}">
                                    <div class="result-thumb-overlay"><i class="bi bi-arrows-fullscreen"></i></div>
                                </div>
                                
                                <!-- Image Preview Lightbox Modal -->
                                <div class="modal fade" id="imgModal{$res.id}" tabindex="-1" aria-hidden="true">
                                    <div class="modal-dialog modal-dialog-centered modal-lg">
                                        <div class="modal-content border-0 shadow-lg bg-dark text-white">
                                            <div class="modal-header border-0 pb-0">
                                                <h6 class="modal-title text-white">Result #{$res.id} &mdash; {$res.creator_handle|escape}</h6>
                                                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                                            </div>
                                            <div class="modal-body text-center p-3">
                                                <img src="{$res.image_url|escape}" alt="Result #{$res.id}" class="img-fluid rounded" style="max-height: 75vh; object-fit: contain;">
                                                {if $res.caption}
                                                <p class="mt-3 mb-0 text-light lead fs-6">"{$res.caption|escape}"</p>
                                                {/if}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {else}
                                <div class="prompt-thumb-box text-muted"><i class="bi bi-image"></i></div>
                                {/if}
                            </td>
                            <td>
                                {if $res.prompt_title}
                                <a href="/admin/prompts/{$res.prompt_id}" class="fw-bold text-decoration-none text-dark d-block text-truncate" style="max-width: 210px;" title="{$res.prompt_title|escape}">
                                    {$res.prompt_title|escape}
                                </a>
                                <small class="text-muted">Prompt #{$res.prompt_id}</small>
                                {else}
                                <span class="text-muted">Prompt #{$res.prompt_id}</span>
                                {/if}
                            </td>
                            <td>
                                <!-- Clean Single-Display Creator Info (No Duplicate Email) -->
                                <div class="creator-cell">
                                    <div class="creator-avatar-chip">
                                        {$res.creator_handle|default:'A'|ltrim:'@'|substr:0:1|upper}
                                    </div>
                                    <div class="creator-text-box">
                                        <div class="creator-name" title="{$res.creator_handle|escape}">
                                            {$res.creator_handle|escape}
                                        </div>
                                        {* Only show email if it is distinct from creator_handle *}
                                        {if $res.user_email && $res.user_email !== $res.creator_handle && $res.user_email !== $res.creator_handle|ltrim:'@'}
                                            <div class="creator-email-sub" title="{$res.user_email|escape}">
                                                {$res.user_email|escape}
                                            </div>
                                        {/if}
                                    </div>
                                </div>
                            </td>
                            <td>
                                {if $res.caption}
                                <div class="text-dark small fw-medium text-truncate" style="max-width: 260px;" title="{$res.caption|escape}">
                                    "{$res.caption|escape}"
                                </div>
                                {else}
                                <span class="text-muted small fst-italic">No caption</span>
                                {/if}

                                {if $res.rejection_reason}
                                <div class="mt-1 p-2 rounded bg-danger bg-opacity-10 text-danger small">
                                    <strong>Rejection Reason:</strong> {$res.rejection_reason|escape}
                                </div>
                                {/if}
                            </td>
                            <td>
                                {if $res.status === 'approved'}
                                    <span class="badge-status-approved">
                                        <i class="bi bi-check-circle-fill me-1"></i> Approved
                                    </span>
                                {elseif $res.status === 'rejected'}
                                    <span class="badge-status-rejected">
                                        <i class="bi bi-x-circle-fill me-1"></i> Rejected
                                    </span>
                                {else}
                                    <!-- Pending Approval shown in green -->
                                    <span class="badge-status-pending">
                                        <i class="bi bi-clock-history me-1"></i> Pending Approval
                                    </span>
                                {/if}
                            </td>
                            <td class="text-muted small">{$res.created_at|date_format:"%b %d, %Y"}</td>
                            <td class="text-end">
                                <!-- Professional Table Actions Deck -->
                                <div class="table-actions-deck">
                                    <a href="/admin/results/{$res.id}" class="action-btn action-btn-view" title="View Details" data-bs-toggle="tooltip">
                                        <i class="bi bi-eye-fill"></i>
                                    </a>

                                    {if $res.status !== 'approved'}
                                    <form method="POST" action="/admin/results/{$res.id}/approve" class="d-inline m-0">
                                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                        <input type="hidden" name="redirect_status" value="{$filter_status|escape}">
                                        <button type="submit" class="action-btn action-btn-approve" title="Approve Result" data-bs-toggle="tooltip">
                                            <i class="bi bi-check-lg"></i>
                                        </button>
                                    </form>
                                    {/if}

                                    {if $res.status !== 'rejected'}
                                    <button type="button" class="action-btn action-btn-reject" data-bs-toggle="modal" data-bs-target="#rejectModal{$res.id}" title="Reject Result" data-bs-toggle="tooltip">
                                        <i class="bi bi-x-lg"></i>
                                    </button>
                                    {/if}

                                    <form method="POST" action="/admin/results/{$res.id}/delete" class="d-inline m-0" onsubmit="return confirm('Permanently delete Result #{$res.id}?')">
                                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                        <input type="hidden" name="redirect_status" value="{$filter_status|escape}">
                                        <button type="submit" class="action-btn action-btn-delete" title="Delete Result" data-bs-toggle="tooltip">
                                            <i class="bi bi-trash3-fill"></i>
                                        </button>
                                    </form>
                                </div>

                                <!-- Reject Modal -->
                                {if $res.status !== 'rejected'}
                                <div class="modal fade" id="rejectModal{$res.id}" tabindex="-1" aria-hidden="true">
                                    <div class="modal-dialog modal-dialog-centered text-start">
                                        <div class="modal-content border-0 shadow">
                                            <form method="POST" action="/admin/results/{$res.id}/reject">
                                                <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                                <input type="hidden" name="redirect_status" value="{$filter_status|escape}">
                                                <div class="modal-header border-bottom-0 pb-0">
                                                    <h5 class="modal-title fw-bold">Reject Result #{$res.id}</h5>
                                                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                                </div>
                                                <div class="modal-body py-3">
                                                    <div class="d-flex align-items-center gap-3 mb-3 p-2 bg-light rounded">
                                                        <img src="{$res.image_url|escape}" alt="" class="rounded" style="width: 50px; height: 50px; object-fit: cover;">
                                                        <div>
                                                            <div class="fw-bold">Creator: {$res.creator_handle|escape}</div>
                                                            <div class="text-muted small">Prompt #{$res.prompt_id}</div>
                                                        </div>
                                                    </div>
                                                    <div class="mb-2">
                                                        <label class="form-label fw-semibold small text-muted">Rejection Reason (Optional):</label>
                                                        <textarea name="rejection_reason" class="form-control" rows="3" placeholder="Why is this result rejected (e.g. low quality, inappropriate content, off-topic)?"></textarea>
                                                    </div>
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
                            </td>
                        </tr>
                        {/foreach}
                    {else}
                        <tr>
                            <td colspan="8" class="text-center text-muted py-5">
                                <i class="bi bi-images fs-1 d-block mb-2 text-secondary opacity-50"></i>
                                No results found under <strong>{if $filter_status}{$filter_status}{else}all{/if}</strong> status.
                            </td>
                        </tr>
                    {/if}
                </tbody>
            </table>
        </div>

        {if $total_pages > 1}
        <div class="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
            <div class="text-muted small">Showing {if $total > 0}{($page-1)*$per_page+1}{else}0{/if}-{min($page*$per_page, $total)} of {$total} results</div>
            <nav>
                <ul class="pagination pagination-sm mb-0">
                    <li class="page-item {if $page <= 1}disabled{/if}">
                        <a class="page-link" href="?page={$page-1}&status={$filter_status|escape}&search={$search|escape}">Previous</a>
                    </li>
                    {for $p=1 to $total_pages}
                        {if $p == $page}
                            <li class="page-item active"><span class="page-link">{$p}</span></li>
                        {elseif abs($p - $page) <= 2 || $p == 1 || $p == $total_pages}
                            <li class="page-item"><a class="page-link" href="?page={$p}&status={$filter_status|escape}&search={$search|escape}">{$p}</a></li>
                        {elseif abs($p - $page) == 3}
                            <li class="page-item disabled"><span class="page-link">...</span></li>
                        {/if}
                    {/for}
                    <li class="page-item {if $page >= $total_pages}disabled{/if}">
                        <a class="page-link" href="?page={$page+1}&status={$filter_status|escape}&search={$search|escape}">Next</a>
                    </li>
                </ul>
            </nav>
        </div>
        {/if}
    </div>
</div>
{/block}
