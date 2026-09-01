{if isset($flash_success) && $flash_success}
<div class="alert alert-success alert-dismissible fade show" role="alert">
    {$flash_success}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
</div>
{/if}

{if isset($flash_error) && $flash_error}
<div class="alert alert-danger alert-dismissible fade show" role="alert">
    {$flash_error}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
</div>
{/if}
