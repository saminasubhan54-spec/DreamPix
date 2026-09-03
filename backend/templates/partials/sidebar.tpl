<nav class="sidebar">
    <div class="px-3 py-3 mb-2">
        <a href="/admin/dashboard" class="text-decoration-none">
            <h5 class="text-white mb-0"><i class="bi bi-lightning-charge-fill text-warning"></i> {$app_name}</h5>
        </a>
    </div>
    <ul class="nav flex-column">
        <li class="nav-item">
            <a class="nav-link {if $current_page === 'dashboard'}active{/if}" href="/admin/dashboard">
                <i class="bi bi-speedometer2"></i> Dashboard
            </a>
        </li>
        <li class="nav-item">
            <a class="nav-link {if $current_page === 'prompts' || $current_page === 'user_prompts' || $current_page === 'results' || $current_page === 'categories'}active{/if}" href="#contentMenu" data-bs-toggle="collapse" role="button" aria-expanded="{if $current_page === 'prompts' || $current_page === 'user_prompts' || $current_page === 'results' || $current_page === 'categories'}true{else}false{/if}">
                <i class="bi bi-file-earmark-text"></i> Content <i class="bi bi-chevron-down float-end mt-1"></i>
            </a>
            <div class="collapse {if $current_page === 'prompts' || $current_page === 'user_prompts' || $current_page === 'results' || $current_page === 'categories'}show{/if}" id="contentMenu">
                <ul class="nav flex-column ms-3">
                    <li class="nav-item">
                        <a class="nav-link {if $current_page === 'prompts'}active{/if}" href="/admin/prompts">
                            <i class="bi bi-chat-left-text"></i> Prompts
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link {if $current_page === 'user_prompts'}active{/if}" href="/admin/user-prompts">
                            <i class="bi bi-inbox-fill"></i> User Prompts
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link {if $current_page === 'results'}active{/if}" href="/admin/results">
                            <i class="bi bi-images"></i> Result Approvals
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link {if $current_page === 'categories'}active{/if}" href="/admin/categories">
                            <i class="bi bi-tags"></i> Categories
                        </a>
                    </li>
                </ul>
            </div>
        </li>
        <li class="nav-item">
            <a class="nav-link {if $current_page === 'users'}active{/if}" href="/admin/users">
                <i class="bi bi-people"></i> Users
            </a>
        </li>
        <li class="nav-item">
            <a class="nav-link {if $current_page === 'settings'}active{/if}" href="/admin/settings">
                <i class="bi bi-gear"></i> Settings
            </a>
        </li>
    </ul>
</nav>
