{extends file="layouts/main.tpl"}

{block name="title"}Add Category - {$app_name}{/block}

{block name="page_title"}Add Category{/block}

{block name="content"}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
                <li class="breadcrumb-item"><a href="/admin/dashboard">Dashboard</a></li>
                <li class="breadcrumb-item"><a href="/admin/categories">Categories</a></li>
                <li class="breadcrumb-item active">Add New</li>
            </ol>
        </nav>
    </div>
</div>

<div class="row">
    <div class="col-lg-8">
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <form method="POST" action="/admin/categories">
                    <input type="hidden" name="csrf_token" value="{$csrf_token}">

                    <div class="mb-3">
                        <label for="name" class="form-label">Category Name <span class="text-danger">*</span></label>
                        <input type="text" class="form-control {if isset($errors.name)}is-invalid{/if}" id="name" name="name" value="{$old.name|default:''|escape}" required maxlength="255">
                        {if isset($errors.name)}
                            <div class="invalid-feedback">{$errors.name}</div>
                        {/if}
                    </div>

                    <div class="mb-3">
                        <label for="description" class="form-label">Description</label>
                        <textarea class="form-control" id="description" name="description" rows="3">{$old.description|default:''|escape}</textarea>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label for="icon" class="form-label">Icon (Bootstrap Icon class)</label>
                            <input type="text" class="form-control" id="icon" name="icon" value="{$old.icon|default:''|escape}" placeholder="e.g. bi-lightbulb">
                            <div class="form-text">Use Bootstrap Icons class names like <code>bi-lightbulb</code></div>
                        </div>
                        <div class="col-md-6">
                            <label for="sort_order" class="form-label">Sort Order</label>
                            <input type="number" class="form-control" id="sort_order" name="sort_order" value="{$old.sort_order|default:'0'}" min="0">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="status" class="form-label">Status</label>
                        <select class="form-select" id="status" name="status">
                            <option value="active" {if ($old.status|default:'active') === 'active'}selected{/if}>Active</option>
                            <option value="inactive" {if ($old.status|default:'') === 'inactive'}selected{/if}>Inactive</option>
                        </select>
                    </div>

                    <div class="d-flex gap-2">
                        <button type="submit" class="btn btn-primary"><i class="bi bi-check-lg"></i> Create Category</button>
                        <a href="/admin/categories" class="btn btn-outline-secondary">Cancel</a>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
{/block}
