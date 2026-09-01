{extends file="layouts/main.tpl"}

{block name="title"}Edit Category - {$app_name}{/block}

{block name="page_title"}Edit Category{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/categories">Categories</a></li>
                <li class="breadcrumb-item active">Edit: {$category.name|escape}</li>
            </ol>
        </nav>
    </div>
</div>

<div class="row">
    <div class="col-lg-8">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <form method="POST" action="/admin/categories/{$category.id}/update">
                    <input type="hidden" name="csrf_token" value="{$csrf_token}">

                    <div class="mb-3">
                        <label for="name" class="form-label">Category Name <span class="text-danger">*</span></label>
                        <input type="text" class="form-control {if isset($errors.name)}is-invalid{/if}" id="name" name="name" value="{if !empty($old.name)}{$old.name|escape}{else}{$category.name|escape}{/if}" required maxlength="255">
                        {if isset($errors.name)}
                            <div class="invalid-feedback">{$errors.name}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="description" class="form-label">Description</label>
                        <textarea class="form-control" id="description" name="description" rows="3">{if !empty($old.description)}{$old.description|escape}{else}{$category.description|escape}{/if}</textarea>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label for="icon" class="form-label">Icon (Bootstrap Icon class)</label>
                            <input type="text" class="form-control" id="icon" name="icon" value="{if !empty($old.icon)}{$old.icon|escape}{else}{$category.icon|escape}{/if}" placeholder="e.g. bi-lightbulb">
                        </div>
                        <div class="col-md-6">
                            <label for="sort_order" class="form-label">Sort Order</label>
                            <input type="number" class="form-control" id="sort_order" name="sort_order" value="{if isset($old.sort_order)}{$old.sort_order}{else}{$category.sort_order}{/if}" min="0">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="status" class="form-label">Status</label>
                        <select class="form-select" id="status" name="status">
                            <option value="active" {if ($old.status|default:$category.status) === 'active'}selected{/if}>Active</option>
                            <option value="inactive" {if ($old.status|default:$category.status) === 'inactive'}selected{/if}>Inactive</option>
                        </select>
                    </div>

                    <div class="d-flex gap-2">
                        <button type="submit" class="btn btn-primary"><i class="bi bi-check-lg"></i> Update Category</button>
                        <a href="/admin/categories" class="btn btn-outline-secondary">Cancel</a>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div class="col-lg-4">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <h6 class="card-title">Category Info</h6>
                <ul class="list-unstyled small text-muted">
                    <li class="mb-2"><strong>Slug:</strong> <code>{$category.slug|escape}</code></li>
                    <li class="mb-2"><strong>Created:</strong> {$category.created_at|date_format:"%b %d, %Y %H:%M"}</li>
                    <li class="mb-2"><strong>Updated:</strong> {$category.updated_at|date_format:"%b %d, %Y %H:%M"}</li>
                </ul>
            </div>
        </div>
    </div>
</div>
{/block}
