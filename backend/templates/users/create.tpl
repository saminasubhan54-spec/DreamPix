{extends file="layouts/main.tpl"}

{block name="title"}Add User - {$app_name}{/block}

{block name="page_title"}Add New User{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/users">Users</a></li>
                <li class="breadcrumb-item active">Add New User</li>
            </ol>
        </nav>
    </div>
</div>

<div class="row">
    <div class="col-lg-8">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <h5 class="card-title fw-bold mb-4">Create New User Account</h5>

                <form method="POST" action="/admin/users">
                    <input type="hidden" name="csrf_token" value="{$csrf_token}">

                    <div class="mb-3">
                        <label for="name" class="form-label">Full Name <span class="text-danger">*</span></label>
                        <input type="text" class="form-control {if isset($errors.name)}is-invalid{/if}" id="name" name="name" value="{$old.name|default:''|escape}" required placeholder="e.g. Sarah Connor">
                        {if isset($errors.name)}
                            <div class="invalid-feedback">{$errors.name}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="email" class="form-label">Email Address <span class="text-danger">*</span></label>
                        <input type="email" class="form-control {if isset($errors.email)}is-invalid{/if}" id="email" name="email" value="{$old.email|default:''|escape}" required placeholder="user@example.com">
                        {if isset($errors.email)}
                            <div class="invalid-feedback">{$errors.email}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="password" class="form-label">Password <span class="text-danger">*</span></label>
                        <input type="password" class="form-control {if isset($errors.password)}is-invalid{/if}" id="password" name="password" required placeholder="Choose password (min 6 chars)">
                        {if isset($errors.password)}
                            <div class="invalid-feedback">{$errors.password}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="bio" class="form-label">Bio / Description (Optional)</label>
                        <textarea class="form-control" id="bio" name="bio" rows="3" placeholder="Tell us about this user...">{$old.bio|default:''|escape}</textarea>
                    </div>

                    <div class="mb-4">
                        <label for="status" class="form-label">Status</label>
                        <select class="form-select" id="status" name="status">
                            <option value="active" {if ($old.status|default:'active') === 'active'}selected{/if}>Active</option>
                            <option value="inactive" {if ($old.status|default:'') === 'inactive'}selected{/if}>Inactive (Blocked)</option>
                        </select>
                    </div>

                    <div class="d-flex gap-2">
                        <button type="submit" class="btn btn-primary"><i class="bi bi-check-lg me-1"></i> Create User</button>
                        <a href="/admin/users" class="btn btn-outline-secondary">Cancel</a>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
{/block}
