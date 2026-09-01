{extends file="layouts/main.tpl"}

{block name="title"}Settings - {$app_name}{/block}

{block name="page_title"}Settings{/block}

{block name="content"}
<div class="card border-0 shadow-sm">
    <div class="card-body">
        <h5 class="card-title">Application Settings</h5>
        <p class="text-muted">Settings management will be implemented in later phases.</p>
        <div class="row g-3">
            <div class="col-md-6">
                <label class="form-label">Application Name</label>
                <input type="text" class="form-control" value="PromptDeck" disabled>
            </div>
            <div class="col-md-6">
                <label class="form-label">Application URL</label>
                <input type="text" class="form-control" value="{$app_url}" disabled>
            </div>
        </div>
    </div>
</div>
{/block}
