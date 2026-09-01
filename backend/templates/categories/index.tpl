{extends file="layouts/main.tpl"}

{block name="title"}Categories - {$app_name}{/block}

{block name="page_title"}Categories{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item active">Categories</li>
            </ol>
        </nav>
    </div>
    <a href="/admin/categories/create" class="btn btn-primary">
        <i class="bi bi-plus-lg"></i> Add Category
    </a>
</div>

<div class="card border-0 shadow-sm">
    <div class="card-body">
        <form method="GET" action="/admin/categories" class="row g-2 mb-3">
            <div class="col-md-5">
                <input type="text" name="search" class="form-control" placeholder="Search categories..." value="{$search}">
            </div>
            <div class="col-md-3">
                <select name="status" class="form-select">
                    <option value="">All Status</option>
                    <option value="active" {if $filter_status === 'active'}selected{/if}>Active</option>
                    <option value="inactive" {if $filter_status === 'inactive'}selected{/if}>Inactive</option>
                </select>
            </div>
            <div class="col-md-2">
                <button type="submit" class="btn btn-outline-primary w-100"><i class="bi bi-search"></i> Filter</button>
            </div>
            <div class="col-md-2">
                <a href="/admin/categories" class="btn btn-outline-secondary w-100"><i class="bi bi-x-lg"></i> Clear</a>
            </div>
        </form>

        {if isset($success) && $success}
        <div class="alert alert-success alert-dismissible fade show" role="alert">
            {$success}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
        {/if}

        {if isset($error) && $error}
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
            {$error}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
        {/if}

        <div class="table-responsive">
            <table class="table table-hover align-middle">
                <thead class="table-light">
                    <tr>
                        <th style="width:50px">#</th>
                        <th>Name</th>
                        <th>Slug</th>
                        <th>Status</th>
                        <th>Sort</th>
                        <th>Created</th>
                        <th style="width:200px">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {if $categories}
                        {foreach $categories as $cat}
                        <tr>
                            <td>{$cat.id}</td>
                            <td>
                                {if $cat.icon}<i class="bi {$cat.icon} me-1"></i>{/if}
                                <strong>{$cat.name|escape}</strong>
                            </td>
                            <td><code>{$cat.slug|escape}</code></td>
                            <td>
                                {if $cat.status === 'active'}
                                    <span class="badge bg-success">Active</span>
                                {else}
                                    <span class="badge bg-secondary">Inactive</span>
                                {/if}
                            </td>
                            <td>{$cat.sort_order}</td>
                            <td>{$cat.created_at|date_format:"%b %d, %Y"}</td>
                            <td class="text-end">
                                <div class="btn-action-group">
                                    <a href="/admin/categories/{$cat.id}/edit" class="btn-action-icon btn-edit" title="Edit Category" data-bs-toggle="tooltip">
                                        <i class="bi bi-pencil"></i>
                                    </a>
                                    <form method="POST" action="/admin/categories/{$cat.id}/toggle-status" class="d-inline">
                                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                        <button type="submit" class="btn-action-icon btn-view" title="Toggle Active Status" data-bs-toggle="tooltip">
                                            <i class="bi bi-{if $cat.status === 'active'}pause-circle{else}play-circle{/if}"></i>
                                        </button>
                                    </form>
                                    <form method="POST" action="/admin/categories/{$cat.id}/delete" class="d-inline" onsubmit="return confirm('Are you sure you want to delete this category?')">
                                        <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                        <button type="submit" class="btn-action-icon btn-delete" title="Delete Category" data-bs-toggle="tooltip">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                        {/foreach}
                    {else}
                        <tr>
                            <td colspan="7" class="text-center text-muted py-4">No categories found.</td>
                        </tr>
                    {/if}
                </tbody>
            </table>
        </div>

        {if $total_pages > 1}
        <nav>
            <ul class="pagination justify-content-center mb-0">
                <li class="page-item {if $page <= 1}disabled{/if}">
                    <a class="page-link" href="?page={$page-1}&search={$search}&status={$filter_status}">Previous</a>
                </li>
                {for $p=1 to $total_pages}
                    {if $p == $page}
                        <li class="page-item active"><span class="page-link">{$p}</span></li>
                    {elseif abs($p - $page) <= 2 || $p == 1 || $p == $total_pages}
                        <li class="page-item"><a class="page-link" href="?page={$p}&search={$search}&status={$filter_status}">{$p}</a></li>
                    {elseif abs($p - $page) == 3}
                        <li class="page-item disabled"><span class="page-link">...</span></li>
                    {/if}
                {/for}
                <li class="page-item {if $page >= $total_pages}disabled{/if}">
                    <a class="page-link" href="?page={$page+1}&search={$search}&status={$filter_status}">Next</a>
                </li>
            </ul>
        </nav>
        {/if}

        <div class="text-muted small mt-2">Showing {if $total > 0}{($page-1)*$per_page+1}{else}0{/if}-{min($page*$per_page, $total)} of {$total} categories</div>
    </div>
</div>
{/block}
