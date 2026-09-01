{extends file="layouts/main.tpl"}

{block name="title"}Edit User - {$app_name}{/block}

{block name="page_title"}Edit User{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/users">Users</a></li>
                <li class="breadcrumb-item active">Edit User #{$user.id}</li>
            </ol>
        </nav>
    </div>
</div>

<div class="row">
    <div class="col-lg-8">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="d-flex align-items-center mb-4">
                    <div class="avatar-md bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style="width: 48px; height: 48px; font-size: 20px; font-weight: bold;">
                        {$user.name|substr:0:1|upper}
                    </div>
                    <div>
                        <h5 class="fw-bold mb-0">Edit User: {$user.name|escape}</h5>
                        <span class="text-muted small">ID: #{$user.id} &bull; Joined: {$user.created_at|date_format:"%b %d, %Y"}</span>
                    </div>
                </div>

                <form method="POST" action="/admin/users/{$user.id}/update">
                    <input type="hidden" name="csrf_token" value="{$csrf_token}">

                    <div class="mb-3">
                        <label for="name" class="form-label">Full Name <span class="text-danger">*</span></label>
                        <input type="text" class="form-control {if isset($errors.name)}is-invalid{/if}" id="name" name="name" value="{$old.name|default:$user.name|escape}" required>
                        {if isset($errors.name)}
                            <div class="invalid-feedback">{$errors.name}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="email" class="form-label">Email Address <span class="text-danger">*</span></label>
                        <input type="email" class="form-control {if isset($errors.email)}is-invalid{/if}" id="email" name="email" value="{$old.email|default:$user.email|escape}" required>
                        {if isset($errors.email)}
                            <div class="invalid-feedback">{$errors.email}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="password" class="form-label">New Password (Leave blank to keep unchanged)</label>
                        <input type="password" class="form-control {if isset($errors.password)}is-invalid{/if}" id="password" name="password" placeholder="Enter new password (optional)">
                        {if isset($errors.password)}
                            <div class="invalid-feedback">{$errors.password}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="bio" class="form-label">Bio / Description</label>
                        <textarea class="form-control" id="bio" name="bio" rows="3">{$old.bio|default:$user.bio|escape}</textarea>
                    </div>

                    <div class="mb-4">
                        <label for="status" class="form-label">Status</label>
                        <select class="form-select" id="status" name="status">
                            <option value="active" {if ($old.status|default:$user.status) === 'active'}selected{/if}>Active</option>
                            <option value="inactive" {if ($old.status|default:$user.status) === 'inactive'}selected{/if}>Inactive (Blocked)</option>
                        </select>
                    </div>

                    <div class="d-flex gap-2">
                        <button type="submit" class="btn btn-primary"><i class="bi bi-save me-1"></i> Update User</button>
                        <a href="/admin/users" class="btn btn-outline-secondary">Cancel</a>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
{/block}
