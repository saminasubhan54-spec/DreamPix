<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{block name="title"}{$app_name}{/block}</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        :root {
            --bs-body-bg: #f4f6f9;
            --bs-font-sans-serif: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif;
        }
        body { 
            background-color: var(--bs-body-bg); 
            color: #1e293b;
        }
        .sidebar {
            min-height: 100vh;
            background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
            width: 250px;
            position: fixed;
            top: 0;
            left: 0;
            z-index: 100;
            padding-top: 56px;
            box-shadow: 2px 0 10px rgba(0,0,0,0.05);
        }
        .sidebar .nav-link {
            color: #94a3b8;
            padding: 0.75rem 1.25rem;
            font-weight: 500;
            border-radius: 8px;
            margin: 2px 12px;
            transition: all 0.2s ease;
        }
        .sidebar .nav-link:hover,
        .sidebar .nav-link.active {
            color: #ffffff;
            background-color: rgba(255,255,255,0.1);
        }
        .sidebar .nav-link i {
            margin-right: 0.75rem;
            width: 20px;
            text-align: center;
        }
        .main-content {
            margin-left: 250px;
            padding-top: 70px;
        }
        .top-navbar {
            position: fixed;
            top: 0;
            right: 0;
            left: 250px;
            z-index: 99;
            background-color: #ffffff;
            border-bottom: 1px solid #e2e8f0;
            height: 56px;
            display: flex;
            align-items: center;
            padding: 0 1.5rem;
            box-shadow: 0 1px 3px rgba(0,0,0,0.02);
        }

        /* Professional Table & Action Styling */
        .card {
            border-radius: 12px;
        }
        .table {
            vertical-align: middle;
        }
        .table th {
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.6px;
            color: #64748b;
            font-weight: 700;
            border-bottom-width: 1px;
            padding: 12px 16px;
        }
        .table td {
            padding: 12px 16px;
        }
        
        /* Action Button Bar & Dropdowns */
        .btn-action-group {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            background: #f8fafc;
            padding: 3px 6px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
        }
        .btn-action-icon {
            width: 32px;
            height: 32px;
            padding: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 6px;
            color: #475569;
            border: none;
            background: transparent;
            transition: all 0.15s ease-in-out;
            text-decoration: none;
        }
        .btn-action-icon:hover {
            background-color: #ffffff;
            box-shadow: 0 1px 4px rgba(0,0,0,0.1);
        }
        .btn-action-icon.btn-view:hover { color: #0284c7; }
        .btn-action-icon.btn-edit:hover { color: #2563eb; }
        .btn-action-icon.btn-image:hover { color: #7c3aed; }
        .btn-action-icon.btn-delete:hover { color: #dc2626; }
        .btn-action-icon.btn-more:hover { color: #0f172a; }

        .dropdown-menu {
            font-size: 0.875rem;
            border-radius: 10px;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
            padding: 6px;
        }
        .dropdown-item {
            border-radius: 6px;
            padding: 6px 12px;
            font-weight: 500;
        }
        .dropdown-item i {
            width: 20px;
        }

        /* Image Thumbnail preview in table */
        .prompt-thumb-box {
            width: 44px;
            height: 44px;
            border-radius: 8px;
            overflow: hidden;
            background-color: #f1f5f9;
            border: 1px solid #e2e8f0;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }
        .prompt-thumb-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        @media (max-width: 768px) {
            .sidebar { display: none; }
            .main-content { margin-left: 0; }
            .top-navbar { left: 0; }
        }
    </style>
    {block name="styles"}{/block}
</head>
<body>
    {include file="partials/sidebar.tpl"}

    <nav class="top-navbar d-flex justify-content-between align-items-center">
        <div>
            <h6 class="mb-0 fw-bold">{block name="page_title"}Dashboard{/block}</h6>
        </div>
        <div class="d-flex align-items-center">
            <span class="me-3 text-secondary small fw-medium"><i class="bi bi-person-circle me-1"></i>{$admin_name}</span>
            <a href="/admin/logout" class="btn btn-outline-secondary btn-sm rounded-2"><i class="bi bi-box-arrow-right me-1"></i>Logout</a>
        </div>
    </nav>

    <main class="main-content">
        <div class="container-fluid p-4">
            {include file="partials/flash.tpl"}
            {block name="content"}{/block}
            {include file="partials/footer.tpl"}
        </div>
    </main>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function () {
            var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
            var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
                return new bootstrap.Tooltip(tooltipTriggerEl);
            });

            // Automatically dismiss success and alert banners after 3 seconds (3000ms)
            var alerts = document.querySelectorAll('.alert.alert-success, .alert.alert-dismissible');
            if (alerts.length > 0) {
                setTimeout(function () {
                    alerts.forEach(function (alertEl) {
                        alertEl.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                        alertEl.style.opacity = '0';
                        alertEl.style.transform = 'translateY(-8px)';
                        setTimeout(function () {
                            try {
                                var bsAlert = bootstrap.Alert.getOrCreateInstance(alertEl);
                                bsAlert.close();
                            } catch (e) {
                                alertEl.remove();
                            }
                        }, 400);
                    });

                    // Remove success/error query params from browser URL so refresh doesn't reshow
                    if (window.history.replaceState && (window.location.search.includes('success=') || window.location.search.includes('error='))) {
                        var cleanUrl = window.location.protocol + '//' + window.location.host + window.location.pathname;
                        var params = new URLSearchParams(window.location.search);
                        params.delete('success');
                        params.delete('error');
                        var qs = params.toString();
                        if (qs) {
                            cleanUrl += '?' + qs;
                        }
                        window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
                    }
                }, 3000);
            }
        });
    </script>
    {block name="scripts"}{/block}
</body>
</html>
