{extends file="layouts/main.tpl"}

{block name="title"}User Submitted Prompts - {$app_name}{/block}

{block name="page_title"}User Submitted Prompts{/block}

{block name="styles"}
<style>
    .filter-tabs {
        background: #f1f5f9;
        padding: 4px;
        border-radius: 10px;
        display: inline-flex;
        gap: 4px;
    }
    .filter-tabs .nav-link {
        color: #64748b;
        font-weight: 500;
        font-size: 0.875rem;
        padding: 8px 16px;
        border-radius: 8px;
        transition: all 0.15s ease;
    }
    .filter-tabs .nav-link:hover {
        color: #0f172a;
    }
    .filter-tabs .nav-link.active {
        background: #ffffff;
        color: #2563eb;
        font-weight: 600;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .user-avatar-badge {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: #e2e8f0;
        color: #334155;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
    }
    .badge-status {
        font-size: 0.75rem;
        font-weight: 600;
        padding: 4px 10px;
        border-radius: 20px;
        display: inline-flex;
        align-items: center;
        letter-spacing: 0.2px;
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
    .action-btn-group {
        display: flex;
        align-items: center;
        gap: 6px;
    }
    .action-btn-group .btn {
        border-radius: 6px;
        font-weight: 500;
        font-size: 0.8rem;
    }
    .prompt-table th {
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: #64748b;
        font-weight: 600;
        border-bottom-width: 1px;
    }
</style>
{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-3">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="#">Content</a></li>
                <li class="breadcrumb-item active">User Submitted Prompts</li>
            </ol>
        </nav>
        <h4 class="fw-bold mb-0">User Submitted Prompts</h4>
    </div>
</div>

<div class="card border-0 shadow-sm rounded-3">
    <div class="card-body p-4">
        <!-- Filter Tabs -->
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
            <div class="filter-tabs">
                <a class="nav-link {if $filter_status === '' || $filter_status === 'all'}active{/if}" href="/admin/user-prompts?status=all&search={$search|escape}">All</a>
                <a class="nav-link {if $filter_status === 'pending'}active{/if}" href="/admin/user-prompts?status=pending&search={$search|escape}">
                    <i class="bi bi-clock-history me-1"></i> Pending
                </a>
                <a class="nav-link {if $filter_status === 'approved'}active{/if}" href="/admin/user-prompts?status=approved&search={$search|escape}">
                    <i class="bi bi-check-circle me-1"></i> Approved
                </a>
                <a class="nav-link {if $filter_status === 'rejected'}active{/if}" href="/admin/user-prompts?status=rejected&search={$search|escape}">
                    <i class="bi bi-x-circle me-1"></i> Rejected
                </a>
            </div>

            <!-- Search Form -->
            <form method="GET" action="/admin/user-prompts" class="d-flex gap-2" style="max-width: 420px; width: 100%;">
                <input type="hidden" name="status" value="{$filter_status|escape}">
                <div class="input-group">
                    <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-search"></i></span>
                    <input type="text" name="search" class="form-control border-start-0 ps-0" placeholder="Search prompts or users..." value="{$search|escape}">
                    <button type="submit" class="btn btn-primary px-3">Search</button>
                    {if $search}
                    <a href="/admin/user-prompts?status={$filter_status|escape}" class="btn btn-outline-secondary"><i class="bi bi-x-lg"></i></a>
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

        <!-- Table -->
        <div class="table-responsive">
            <table class="table align-middle prompt-table mb-0">
                <thead class="table-light">
                    <tr>
                        <th style="width: 50px;">#</th>
                        <th style="width: 220px;">Creator</th>
                        <th>Title & Content</th>
                        <th style="width: 140px;">Category</th>
                        <th style="width: 160px;">Status</th>
                        <th style="width: 140px;">Date</th>
                        <th style="width: 220px;" class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {if $prompts}
                        {foreach $prompts as $prompt}
                        <tr>
                            <td class="text-muted fw-bold">{$prompt.id}</td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="user-avatar-badge">
                                        {$prompt.user_name|default:'U'|substr:0:1|upper}
                                    </div>
                                    <div class="text-truncate" style="max-width: 160px;">
                                        <div class="fw-bold text-dark text-truncate">{$prompt.user_name|default:'User'|escape}</div>
                                        <div class="text-muted small text-truncate">{$prompt.user_email|default:'N/A'|escape}</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <div class="fw-bold text-dark mb-1">{$prompt.title|escape}</div>
                                <div class="text-muted small text-truncate" style="max-width: 380px;">{$prompt.prompt_body|escape}</div>
                                {if $prompt.rejection_reason}
                                <div class="mt-1 p-2 rounded bg-danger bg-opacity-10 text-danger small">
                                    <strong>Rejection Reason:</strong> {$prompt.rejection_reason|escape}
                                </div>
                                {/if}
                            </td>
                            <td>
                                {if $prompt.category_name}
                                    <span class="badge bg-secondary bg-opacity-10 text-secondary border px-2 py-1">{$prompt.category_name|escape}</span>
                                {else}
                                    <span class="text-muted small">-</span>
                                {/if}
                            </td>
                            <td>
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
                            </td>
                            <td class="text-muted small">{$prompt.created_at|date_format:"%b %d, %Y"}</td>
                            <td class="text-end">
                                <div class="btn-action-group">
                                    <a href="/admin/user-prompts/{$prompt.id}" class="btn-action-icon btn-view" title="View Details" data-bs-toggle="tooltip">
                                        <i class="bi bi-eye"></i>
                                    </a>

                                    {if $prompt.status !== 'approved'}
                                    <form method="POST" action="/admin/user-prompts/{$prompt.id}/approve" class="d-inline">
                                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                        <button type="submit" class="btn-action-icon btn-edit" title="Approve Prompt" data-bs-toggle="tooltip">
                                            <i class="bi bi-check-lg text-success"></i>
                                        </button>
                                    </form>
                                    {/if}

                                    {if $prompt.status !== 'rejected'}
                                    <button type="button" class="btn-action-icon btn-image" data-bs-toggle="modal" data-bs-target="#rejectModal{$prompt.id}" title="Reject Prompt" data-bs-toggle="tooltip">
                                        <i class="bi bi-x-lg text-warning"></i>
                                    </button>
                                    {/if}

                                    <form method="POST" action="/admin/user-prompts/{$prompt.id}/delete" class="d-inline" onsubmit="return confirm('Are you sure you want to delete this prompt?')">
                                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                        <button type="submit" class="btn-action-icon btn-delete" title="Delete" data-bs-toggle="tooltip">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </form>
                                </div>

                                <!-- Reject Modal -->
                                {if $prompt.status !== 'rejected'}
                                <div class="modal fade" id="rejectModal{$prompt.id}" tabindex="-1" aria-hidden="true">
                                    <div class="modal-dialog modal-dialog-centered">
                                        <div class="modal-content border-0 shadow">
                                            <form method="POST" action="/admin/user-prompts/{$prompt.id}/reject">
                                                <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                                <div class="modal-header border-bottom-0 pb-0">
                                                    <h5 class="modal-title fw-bold">Reject Prompt #{$prompt.id}</h5>
                                                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                                </div>
                                                <div class="modal-body py-3">
                                                    <p class="text-secondary mb-3">Rejecting <strong>{$prompt.title|escape}</strong> will keep it hidden from public listings.</p>
                                                    <div class="mb-2">
                                                        <label class="form-label fw-semibold small text-muted">Rejection Reason (Optional):</label>
                                                        <textarea name="rejection_reason" class="form-control" rows="3" placeholder="Explain why this prompt was rejected..."></textarea>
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
                            <td colspan="7" class="text-center text-muted py-5">
                                <i class="bi bi-inbox fs-1 d-block mb-2 text-secondary opacity-50"></i>
                                No user submitted prompts found.
                            </td>
                        </tr>
                    {/if}
                </tbody>
            </table>
        </div>

        {if $total_pages > 1}
        <div class="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
            <div class="text-muted small">Showing {if $total > 0}{($page-1)*$per_page+1}{else}0{/if}-{min($page*$per_page, $total)} of {$total} prompts</div>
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
