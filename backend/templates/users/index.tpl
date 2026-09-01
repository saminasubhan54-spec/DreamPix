{extends file="layouts/main.tpl"}

{block name="title"}Users - {$app_name}{/block}

{block name="page_title"}Users{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <h4 class="fw-bold mb-1">User Management</h4>
        <p class="text-muted small mb-0">View, search, edit, block, or delete users</p>
    </div>
    <a href="/admin/users/create" class="btn btn-primary">
        <i class="bi bi-person-plus-fill me-1"></i> Add New User
    </a>
</div>

{if isset($success) && $success}
    <div class="alert alert-success alert-dismissible fade show mb-4" role="alert">
        <i class="bi bi-check-circle-fill me-2"></i>{$success|escape}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
{/if}

{if isset($error) && $error}
    <div class="alert alert-danger alert-dismissible fade show mb-4" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>{$error|escape}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
{/if}

<div class="card border-0 shadow-sm">
    <div class="card-body">
        <form method="GET" action="/admin/users" class="row g-2 mb-4">
            <div class="col-md-5">
                <div class="input-group">
                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-search text-muted"></i></span>
                    <input type="text" name="search" class="form-control border-start-0" placeholder="Search by name, email, or bio..." value="{$search|escape}">
                </div>
            </div>
            <div class="col-md-3">
                <select name="status" class="form-select" onchange="this.form.submit()">
                    <option value="">All Statuses</option>
                    <option value="active" {if $filter_status === 'active'}selected{/if}>Active</option>
                    <option value="inactive" {if $filter_status === 'inactive'}selected{/if}>Inactive</option>
                </select>
            </div>
            <div class="col-md-4 d-flex gap-2">
                <button type="submit" class="btn btn-secondary">Filter</button>
                {if $search || $filter_status}
                    <a href="/admin/users" class="btn btn-outline-secondary">Reset</a>
                {/if}
            </div>
        </form>

        <div class="table-responsive">
            <table class="table table-hover align-middle">
                <thead class="table-light">
                    <tr>
                        <th style="width: 50px;">#</th>
                        <th>User</th>
                        <th>Email</th>
                        <th>Bio</th>
                        <th>Status</th>
                        <th>Joined</th>
                        <th style="width: 160px;" class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {foreach $users as $user}
                    <tr>
                        <td class="fw-semibold">{$user.id}</td>
                        <td>
                            <div class="d-flex align-items-center">
                                <div class="avatar-sm bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2" style="width: 36px; height: 36px; font-weight: bold;">
                                    {$user.name|substr:0:1|upper}
                                </div>
                                <div>
                                    <div class="fw-bold">{$user.name|escape}</div>
                                </div>
                            </div>
                        </td>
                        <td>{$user.email|escape}</td>
                        <td>
                            <span class="text-muted small">{$user.bio|default:'—'|truncate:40|escape}</span>
                        </td>
                        <td>
                            {if ($user.status|default:'active') === 'active'}
                                <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">Active</span>
                            {else}
                                <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1">Inactive</span>
                            {/if}
                        </td>
                        <td>{$user.created_at|date_format:"%b %d, %Y"}</td>
                        <td class="text-end">
                            <div class="btn-action-group">
                                <!-- Edit Button -->
                                <a href="/admin/users/{$user.id}/edit" class="btn-action-icon btn-edit" title="Edit User" data-bs-toggle="tooltip">
                                    <i class="bi bi-pencil"></i>
                                </a>

                                <!-- Toggle Status Button -->
                                <form method="POST" action="/admin/users/{$user.id}/toggle-status" class="d-inline">
                                    <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                    {if ($user.status|default:'active') === 'active'}
                                        <button type="submit" class="btn-action-icon btn-image" title="Deactivate User" data-bs-toggle="tooltip" onclick="return confirm('Are you sure you want to deactivate {$user.name|escape}?');">
                                            <i class="bi bi-slash-circle"></i>
                                        </button>
                                    {else}
                                        <button type="submit" class="btn-action-icon btn-view" title="Activate User" data-bs-toggle="tooltip">
                                            <i class="bi bi-check-circle"></i>
                                        </button>
                                    {/if}
                                </form>

                                <!-- Delete Button -->
                                <form method="POST" action="/admin/users/{$user.id}/delete" class="d-inline">
                                    <input type="hidden" name="csrf_token" value="{$csrf_token}">
                                    <button type="submit" class="btn-action-icon btn-delete" title="Delete User" data-bs-toggle="tooltip" onclick="return confirm('Are you sure you want to permanently delete {$user.name|escape}?');">
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </form>
                            </div>
                        </td>
                    </tr>
                    {foreachelse}
                    <tr>
                        <td colspan="7" class="text-center text-muted py-5">
                            <i class="bi bi-people fs-1 d-block mb-2 text-secondary opacity-50"></i>
                            No users found matching your query.
                        </td>
                    </tr>
                    {/foreach}
                </tbody>
            </table>
        </div>
    </div>
</div>
{/block}
