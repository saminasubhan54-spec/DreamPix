{extends file="layouts/main.tpl"}

{block name="title"}Dashboard - {$app_name}{/block}

{block name="page_title"}Dashboard{/block}

{block name="content"}
<div class="row g-4 mb-4">
    <div class="col-md-3">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex align-items-center">
                    <div class="flex-shrink-0 me-3">
                        <div class="bg-primary bg-opacity-10 rounded p-3">
                            <i class="bi bi-chat-left-text text-primary fs-4"></i>
                        </div>
                    </div>
                    <div>
                        <h6 class="text-muted mb-1">Total Prompts</h6>
                        <h3 class="mb-0 fw-bold">{$total_prompts}</h3>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex align-items-center">
                    <div class="flex-shrink-0 me-3">
                        <div class="bg-success bg-opacity-10 rounded p-3">
                            <i class="bi bi-check-circle text-success fs-4"></i>
                        </div>
                    </div>
                    <div>
                        <h6 class="text-muted mb-1">Published</h6>
                        <h3 class="mb-0 fw-bold">{$published_prompts}</h3>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex align-items-center">
                    <div class="flex-shrink-0 me-3">
                        <div class="bg-info bg-opacity-10 rounded p-3">
                            <i class="bi bi-tags text-info fs-4"></i>
                        </div>
                    </div>
                    <div>
                        <h6 class="text-muted mb-1">Categories</h6>
                        <h3 class="mb-0 fw-bold">{$total_categories}</h3>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex align-items-center">
                    <div class="flex-shrink-0 me-3">
                        <div class="bg-warning bg-opacity-10 rounded p-3">
                            <i class="bi bi-pencil-square text-warning fs-4"></i>
                        </div>
                    </div>
                    <div>
                        <h6 class="text-muted mb-1">Drafts</h6>
                        <h3 class="mb-0 fw-bold">{$draft_prompts}</h3>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="row">
    <div class="col-md-6">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <h5 class="card-title">Quick Actions</h5>
                <div class="d-grid gap-2">
                    <a href="/admin/prompts/create" class="btn btn-primary text-start"><i class="bi bi-plus-lg me-2"></i> New Prompt</a>
                    <a href="/admin/results?status=pending" class="btn btn-outline-success text-start d-flex justify-content-between align-items-center">
                        <span><i class="bi bi-images me-2"></i> Review Result Approvals</span>
                        {if $pending_results > 0}<span class="badge bg-success rounded-pill">{$pending_results} pending</span>{/if}
                    </a>
                    <a href="/admin/categories/create" class="btn btn-outline-primary text-start"><i class="bi bi-plus-lg me-2"></i> New Category</a>
                    <a href="/admin/prompts" class="btn btn-outline-secondary text-start"><i class="bi bi-list me-2"></i> Manage Prompts</a>
                    <a href="/admin/categories" class="btn btn-outline-secondary text-start"><i class="bi bi-list me-2"></i> Manage Categories</a>
                </div>
            </div>
        </div>
    </div>
    <div class="col-md-6">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <h5 class="card-title">Getting Started</h5>
                <p class="text-muted mb-3">Welcome to PromptDeck Admin. Here's what you can do:</p>
                <ul class="list-unstyled">
                    <li class="mb-2"><i class="bi bi-check2 text-success me-2"></i> Create and manage prompt categories</li>
                    <li class="mb-2"><i class="bi bi-check2 text-success me-2"></i> Add new prompts with full metadata</li>
                    <li class="mb-2"><i class="bi bi-check2 text-success me-2"></i> Publish, unpublish, or archive prompts</li>
                    <li class="mb-2"><i class="bi bi-check2 text-success me-2"></i> Search and filter content</li>
                </ul>
            </div>
        </div>
    </div>
</div>
{/block}
