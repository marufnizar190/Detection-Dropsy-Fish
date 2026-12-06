/**
 * AquaHealth 3.0 — UI Manager (ui.js)
 * ====================================
 * Mengelola seluruh antarmuka, animasi transisi, dan pemisahan halaman:
 *   - Halaman Pembuka Beranimasi (Welcome Gate)
 *   - Halaman Khusus Tamu (Guest), Member (Portal), dan Admin (Command Center)
 *   - Split-Screen Upload, Circular Gauge & Softmax 4-Kelas
 *   - Tab Resep Medis vs Dokter AI AquaBot
 *   - Dashboard Admin (Statistik, Human-in-the-Loop, Manajemen User, Laporan PDF)
 *   - Sistem Notifikasi Toast & Modal Koreksi Pakar
 */

const UI = (() => {
    "use strict";

    // ── Referensi Elemen DOM ──────────────────────────────────────────
    const els = {
        // Welcome Gate & App Shell
        welcomeGate:      () => document.getElementById("welcome-gate"),
        btnGateGuest:     () => document.getElementById("btn-gate-guest"),
        btnGateMember:    () => document.getElementById("btn-gate-member"),
        btnGateAdmin:     () => document.getElementById("btn-gate-admin"),
        appShell:         () => document.getElementById("app-shell"),
        toastContainer:   () => document.getElementById("toast-container"),

        // Navbar
        btnBrandHome:        () => document.getElementById("btn-brand-home"),
        navRolePill:         () => document.getElementById("nav-role-pill"),
        navGuestLinks:       () => document.getElementById("nav-guest-links"),
        btnOpenHistory:      () => document.getElementById("btn-open-history"),
        btnOpenEncyclopedia: () => document.getElementById("btn-open-encyclopedia"),
        navAuthContainer:    () => document.getElementById("nav-auth-container"),

        // Main Views
        viewScannerWorkspace: () => document.getElementById("view-scanner-workspace"),
        viewAdmin:            () => document.getElementById("view-admin"),

        // Banners & Member Portal Header
        guestBanner:         () => document.getElementById("guest-banner"),
        btnGuestUpgrade:     () => document.getElementById("btn-guest-upgrade"),
        adminReturnBanner:   () => document.getElementById("admin-return-banner"),
        btnBackToAdmin:      () => document.getElementById("btn-back-to-admin"),
        memberPortalHeader:  () => document.getElementById("member-portal-header"),
        memberGreetingName:  () => document.getElementById("member-greeting-name"),
        memberStatTotal:     () => document.getElementById("member-stat-total"),
        memberStatHealthy:   () => document.getElementById("member-stat-healthy"),

        // Member Tabs & Panels
        memberTabScanner:       () => document.getElementById("member-tab-scanner"),
        memberTabRecords:       () => document.getElementById("member-tab-records"),
        memberTabWiki:          () => document.getElementById("member-tab-wiki"),
        memberTabSettings:      () => document.getElementById("member-tab-settings"),
        panelScanner:           () => document.getElementById("panel-scanner"),
        panelMemberRecords:     () => document.getElementById("panel-member-records"),
        panelMemberWiki:        () => document.getElementById("panel-member-wiki"),
        panelMemberSettings:    () => document.getElementById("panel-member-settings"),
        formProfileInfo:        () => document.getElementById("form-profile-info"),
        profileName:            () => document.getElementById("profile-name"),
        profileEmail:           () => document.getElementById("profile-email"),
        profilePhone:           () => document.getElementById("profile-phone"),
        formProfilePassword:    () => document.getElementById("form-profile-password"),
        profileCurrPass:        () => document.getElementById("profile-curr-pass"),
        profileNewPass:         () => document.getElementById("profile-new-pass"),
        btnRefreshMemberRecords:() => document.getElementById("btn-refresh-member-records"),
        btnMemberPrintSummary:  () => document.getElementById("btn-member-print-summary"),
        memberSearchInput:      () => document.getElementById("member-search-input"),
        memberSeverityFilter:   () => document.getElementById("member-severity-filter"),
        memSumTotal:            () => document.getElementById("mem-sum-total"),
        memSumSehat:            () => document.getElementById("mem-sum-sehat"),
        memSumRingan:           () => document.getElementById("mem-sum-ringan"),
        memSumSedang:           () => document.getElementById("mem-sum-sedang"),
        memSumBerat:            () => document.getElementById("mem-sum-berat"),
        memberRecordsTbody:     () => document.getElementById("member-records-tbody"),

        // Upload & Scanner
        uploadUserBadge:  () => document.getElementById("upload-user-badge"),
        uploadSection:    () => document.getElementById("upload-section"),
        dropZone:         () => document.getElementById("drop-zone"),
        dropZoneDefault:  () => document.getElementById("drop-zone-default"),
        previewContainer: () => document.getElementById("preview-container"),
        imagePreview:     () => document.getElementById("image-preview"),
        fileName:         () => document.getElementById("file-name"),
        actionButtons:    () => document.getElementById("action-buttons"),
        btnAnalyze:       () => document.getElementById("btn-analyze"),
        btnReset:         () => document.getElementById("btn-reset"),
        btnBrowse:        () => document.getElementById("btn-browse"),
        fileInput:        () => document.getElementById("file-input"),
        cameraInput:      () => document.getElementById("camera-input"),

        // Loading & Error
        loadingSection:   () => document.getElementById("loading-section"),
        errorSection:     () => document.getElementById("error-section"),
        errorMessage:     () => document.getElementById("error-message"),
        btnRetry:         () => document.getElementById("btn-retry"),

        // Results Dashboard
        resultsSection:        () => document.getElementById("results-section"),
        resultFishPreviewBox:  () => document.getElementById("result-fish-preview-box"),
        resultFishPreview:     () => document.getElementById("result-fish-preview"),
        resultFishFilename:    () => document.getElementById("result-fish-filename"),
        dbStorageStatusText:   () => document.getElementById("db-storage-status-text"),
        btnPrintMedicalRecord: () => document.getElementById("btn-print-medical-record"),
        btnNewAnalysis:        () => document.getElementById("btn-new-analysis"),
        confidenceValue:       () => document.getElementById("confidence-value"),
        confidenceCircle:      () => document.getElementById("confidence-circle"),
        severityBadge:         () => document.getElementById("severity-badge"),
        modelVersion:          () => document.getElementById("model-version"),
        conditionSummary:      () => document.getElementById("condition-summary"),
        symptomsContainer:     () => document.getElementById("symptoms-container"),
        treatmentList:         () => document.getElementById("treatment-list"),
        preventionList:        () => document.getElementById("prevention-list"),
        resTabTreatment:       () => document.getElementById("res-tab-treatment"),
        resTabChat:            () => document.getElementById("res-tab-chat"),
        resPanelTreatment:     () => document.getElementById("res-panel-treatment"),
        resPanelChat:          () => document.getElementById("res-panel-chat"),

        // Admin Command Center
        adminSidebarName:       () => document.getElementById("admin-sidebar-name"),
        adminSidebarEmail:      () => document.getElementById("admin-sidebar-email"),
        adminNavOverview:       () => document.getElementById("admin-nav-overview"),
        adminNavValidations:    () => document.getElementById("admin-nav-validations"),
        adminNavUsers:          () => document.getElementById("admin-nav-users"),
        adminNavReports:        () => document.getElementById("admin-nav-reports"),
        btnAdminTryScanner:     () => document.getElementById("btn-admin-try-scanner"),
        btnAdminRefresh:        () => document.getElementById("btn-admin-refresh"),
        btnGotoAllValidations:  () => document.getElementById("btn-goto-all-validations"),
        btnAdminPrintBatch:     () => document.getElementById("btn-admin-print-batch"),
        btnAdminExportCsv:      () => document.getElementById("btn-admin-export-csv"),
        adminSearchInput:       () => document.getElementById("admin-search-input"),
        adminSeverityFilter:    () => document.getElementById("admin-severity-filter"),
        btnExportZipAll:        () => document.getElementById("btn-export-zip-all"),
        btnExportZipValid:      () => document.getElementById("btn-export-zip-valid"),
        btnAdminAddUser:        () => document.getElementById("btn-admin-add-user"),
        adminPanelOverview:     () => document.getElementById("admin-panel-overview"),
        adminPanelValidations:  () => document.getElementById("admin-panel-validations"),
        adminPanelUsers:        () => document.getElementById("admin-panel-users"),
        adminPanelReports:      () => document.getElementById("admin-panel-reports"),
        statTotalDetections:    () => document.getElementById("stat-total-detections"),
        statTotalUsers:         () => document.getElementById("stat-total-users"),
        statValidatedCount:     () => document.getElementById("stat-validated-count"),
        statSickCount:          () => document.getElementById("stat-sick-count"),
        adminSeverityBars:      () => document.getElementById("admin-severity-bars"),
        adminRecentTbody:       () => document.getElementById("admin-recent-tbody"),
        adminDetectionsTbody:   () => document.getElementById("admin-detections-tbody"),
        adminUsersTbody:        () => document.getElementById("admin-users-tbody"),

        // Auth Modal (+ Lupa Sandi)
        authModal:         () => document.getElementById("auth-modal"),
        authModalIcon:     () => document.getElementById("auth-modal-icon"),
        authModalTitle:    () => document.getElementById("auth-modal-title"),
        authModalSubtitle: () => document.getElementById("auth-modal-subtitle"),
        authTabBar:        () => document.getElementById("auth-tab-bar"),
        btnCloseAuth:      () => document.getElementById("btn-close-auth"),
        tabAuthLogin:      () => document.getElementById("tab-auth-login"),
        tabAuthRegister:   () => document.getElementById("tab-auth-register"),
        authAlert:         () => document.getElementById("auth-alert"),
        formLogin:         () => document.getElementById("form-login"),
        loginEmail:        () => document.getElementById("login-email"),
        loginPassword:     () => document.getElementById("login-password"),
        btnOpenForgot:     () => document.getElementById("btn-open-forgot"),
        formRegister:      () => document.getElementById("form-register"),
        btnRegModeEmail:   () => document.getElementById("btn-reg-mode-email"),
        btnRegModePhone:   () => document.getElementById("btn-reg-mode-phone"),
        regEmailGroup:     () => document.getElementById("reg-email-group"),
        regPhoneGroup:     () => document.getElementById("reg-phone-group"),
        regName:           () => document.getElementById("reg-name"),
        regEmail:          () => document.getElementById("reg-email"),
        regPhone:          () => document.getElementById("reg-phone"),
        regPassword:       () => document.getElementById("reg-password"),
        formForgot:        () => document.getElementById("form-forgot"),
        forgotEmail:       () => document.getElementById("forgot-email"),
        forgotName:        () => document.getElementById("forgot-name"),
        forgotNewPassword: () => document.getElementById("forgot-new-password"),
        btnBackToLogin:    () => document.getElementById("btn-back-to-login"),
        btnDemoAdmin:      () => document.getElementById("btn-demo-admin"),
        btnDemoMember:     () => document.getElementById("btn-demo-member"),

        // Admin User CRUD Modal
        adminUserModal:      () => document.getElementById("admin-user-modal"),
        adminUserModalTitle: () => document.getElementById("admin-user-modal-title"),
        btnCloseAdminUser:   () => document.getElementById("btn-close-admin-user"),
        btnCancelAdminUser:  () => document.getElementById("btn-cancel-admin-user"),
        formAdminUser:       () => document.getElementById("form-admin-user"),
        adminUserId:         () => document.getElementById("admin-user-id"),
        adminUserName:       () => document.getElementById("admin-user-name"),
        adminUserEmail:      () => document.getElementById("admin-user-email"),
        adminUserPhone:      () => document.getElementById("admin-user-phone"),
        adminUserRole:       () => document.getElementById("admin-user-role"),
        adminUserPassLabel:  () => document.getElementById("admin-user-pass-label"),
        adminUserPassword:   () => document.getElementById("admin-user-password"),

        // Lightbox Preview Modal
        imageLightboxModal: () => document.getElementById("image-lightbox-modal"),
        btnCloseLightbox:   () => document.getElementById("btn-close-lightbox"),
        lightboxTitle:      () => document.getElementById("lightbox-title"),
        lightboxMeta:       () => document.getElementById("lightbox-meta"),
        lightboxImg:        () => document.getElementById("lightbox-img"),
        lightboxDownload:   () => document.getElementById("lightbox-download"),

        // Inspection & Validation Modal (Admin + Member Read-Only)
        correctionModal:            () => document.getElementById("correction-modal"),
        correctionModalTitle:       () => document.getElementById("correction-modal-title"),
        correctionRecordInfo:       () => document.getElementById("correction-record-info"),
        correctionRecordId:         () => document.getElementById("correction-record-id"),
        correctionSeverity:         () => document.getElementById("correction-severity"),
        correctionNotes:            () => document.getElementById("correction-notes"),
        formCorrection:             () => document.getElementById("form-correction"),
        btnModalAgreeAi:            () => document.getElementById("btn-modal-agree-ai"),
        btnCloseCorrection:         () => document.getElementById("btn-close-correction"),
        btnCancelCorrection:        () => document.getElementById("btn-cancel-correction"),
        inspectPhotoImg:            () => document.getElementById("inspect-photo-img"),
        inspectPhotoEmpty:          () => document.getElementById("inspect-photo-empty"),
        inspectFilename:            () => document.getElementById("inspect-filename"),
        inspectDownloadBtn:         () => document.getElementById("inspect-download-btn"),
        inspectAiBadge:             () => document.getElementById("inspect-ai-badge"),
        inspectAiConfidence:        () => document.getElementById("inspect-ai-confidence"),
        inspectSoftmaxBars:         () => document.getElementById("inspect-softmax-bars"),
        inspectSymptomsList:        () => document.getElementById("inspect-symptoms-list"),
        inspectRecommendationsList: () => document.getElementById("inspect-recommendations-list"),
        inspectReadonlyStatus:      () => document.getElementById("inspect-readonly-status"),
        inspectReadonlyText:        () => document.getElementById("inspect-readonly-text"),

        // Guest Modals
        historyModal:         () => document.getElementById("history-modal"),
        btnCloseHistory:      () => document.getElementById("btn-close-history"),
        historyList:          () => document.getElementById("history-list"),
        historyEmpty:         () => document.getElementById("history-empty"),
        historyFooter:        () => document.getElementById("history-footer"),
        historyCount:         () => document.getElementById("history-count"),
        btnClearHistory:      () => document.getElementById("btn-clear-history"),
        encyclopediaModal:    () => document.getElementById("encyclopedia-modal"),
        btnCloseEncyclopedia: () => document.getElementById("btn-close-encyclopedia"),

        // Chatbot
        chatMessages: () => document.getElementById("chat-messages"),
        chatForm:     () => document.getElementById("chat-form"),
        chatInput:    () => document.getElementById("chat-input"),
        btnSendChat:  () => document.getElementById("btn-send-chat"),
        quickPrompts: () => document.getElementById("quick-prompts"),

        // Print
        printDocBadge:      () => document.getElementById("print-doc-badge"),
        printDate:          () => document.getElementById("print-date"),
        printReportBody:    () => document.getElementById("print-report-body"),
        printValidatorName: () => document.getElementById("print-validator-name"),
    };


    // ── Palet Status Klinis ────────────────────────────────────────────
    const SEVERITY_STYLES = {
        Sehat: {
            label: "Sehat (Normal)", sublabel: "Bebas Dropsy",
            bg: "bg-emerald-50", text: "text-emerald-700", border: "border border-emerald-200", stroke: "#10b981",
            icon: `<svg class="w-5 h-5 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
        },
        Ringan: {
            label: "Gejala Ringan", sublabel: "Tahap Awal",
            bg: "bg-sky-50", text: "text-sky-700", border: "border border-sky-200", stroke: "#0284c7",
            icon: `<svg class="w-5 h-5 text-sky-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
        },
        Sedang: {
            label: "Tingkat Sedang", sublabel: "Perlu Tindakan",
            bg: "bg-amber-50", text: "text-amber-800", border: "border border-amber-200", stroke: "#f59e0b",
            icon: `<svg class="w-5 h-5 text-amber-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>`,
        },
        Berat: {
            label: "Stadium Berat", sublabel: "Kondisi Kritis",
            bg: "bg-rose-50", text: "text-rose-700", border: "border border-rose-200", stroke: "#f43f5e",
            icon: `<svg class="w-5 h-5 text-rose-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
        },
    };


    // ── Toast Notification System ──────────────────────────────────────

    function showToast(message, type = "info") {
        const container = els.toastContainer();
        if (!container) return;

        const styles = {
            success: "bg-emerald-50/95 border-emerald-200 text-emerald-900",
            error:   "bg-rose-50/95 border-rose-200 text-rose-900",
            info:    "bg-white/95 border-ocean-200 text-slate-800",
        };
        const icons = { success: "✅", error: "⚠️", info: "🌊" };

        const toast = document.createElement("div");
        toast.className = `toast-item pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-lg text-xs font-semibold ${styles[type] || styles.info}`;
        toast.innerHTML = `<span class="text-sm">${icons[type] || icons.info}</span><span class="flex-1">${escapeHTML(message)}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(-12px) scale(0.97)";
            toast.style.transition = "all 0.3s ease";
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }


    // ── Welcome Gate & Role View Routing ───────────────────────────────

    function showWelcomeGate() {
        const gate = els.welcomeGate();
        const shell = els.appShell();
        if (!gate || !shell) return;
        shell.classList.add("hidden");
        gate.classList.remove("hidden", "welcome-gate-exit");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function enterAppShell(immediate = false) {
        const gate = els.welcomeGate();
        const shell = els.appShell();
        if (!gate || !shell) return;

        if (immediate || gate.classList.contains("hidden")) {
            gate.classList.add("hidden");
            shell.classList.remove("hidden");
            return;
        }

        gate.classList.add("welcome-gate-exit");
        setTimeout(() => {
            gate.classList.add("hidden");
            gate.classList.remove("welcome-gate-exit");
            shell.classList.remove("hidden");
            window.scrollTo({ top: 0, behavior: "instant" });
        }, 380);
    }

    function setRolePill(text, colorClass) {
        const pill = els.navRolePill();
        if (!pill) return;
        pill.textContent = text;
        pill.className = `hidden sm:inline-block text-[10px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full border ${colorClass}`;
    }

    function switchToGuestView() {
        enterAppShell();
        els.viewAdmin()?.classList.add("hidden");
        els.viewScannerWorkspace()?.classList.remove("hidden");
        els.guestBanner()?.classList.remove("hidden");
        els.memberPortalHeader()?.classList.add("hidden");
        els.adminReturnBanner()?.classList.add("hidden");
        els.navGuestLinks()?.classList.remove("hidden");

        // Pastikan panel scanner aktif
        els.panelScanner()?.classList.remove("hidden");
        els.panelMemberRecords()?.classList.add("hidden");
        els.panelMemberWiki()?.classList.add("hidden");
        els.panelMemberSettings()?.classList.add("hidden");

        setRolePill("Mode Tamu", "bg-slate-100 text-slate-600 border-slate-200");
        if (els.uploadUserBadge()) {
            els.uploadUserBadge().innerHTML = `<span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">🌊 Mode Tamu</span>`;
        }
        showSection("upload", false);
    }

    function switchToMemberView(user) {
        enterAppShell();
        els.viewAdmin()?.classList.add("hidden");
        els.viewScannerWorkspace()?.classList.remove("hidden");
        els.guestBanner()?.classList.add("hidden");
        els.adminReturnBanner()?.classList.add("hidden");
        els.memberPortalHeader()?.classList.remove("hidden");
        els.navGuestLinks()?.classList.add("hidden");

        if (els.memberGreetingName()) els.memberGreetingName().textContent = user.name;
        setRolePill("Portal Member", "bg-ocean-50 text-ocean-700 border-ocean-200");
        if (els.uploadUserBadge()) {
            els.uploadUserBadge().innerHTML = `<span class="text-[11px] font-bold text-ocean-700 bg-ocean-50 px-3 py-1 rounded-full border border-ocean-200">👤 Member: ${escapeHTML(user.name)}</span>`;
        }
        switchMemberTab("scanner");
        showSection("upload", false);
    }

    function switchToAdminView(user) {
        enterAppShell();
        els.viewScannerWorkspace()?.classList.add("hidden");
        els.viewAdmin()?.classList.remove("hidden");
        els.navGuestLinks()?.classList.add("hidden");

        if (els.adminSidebarName()) els.adminSidebarName().textContent = user.name;
        if (els.adminSidebarEmail()) els.adminSidebarEmail().textContent = user.email;
        setRolePill("Admin Command Center", "bg-amber-50 text-amber-800 border-amber-200");
        switchAdminTab("overview");
    }

    function switchAdminToScannerTest(user) {
        enterAppShell();
        els.viewAdmin()?.classList.add("hidden");
        els.viewScannerWorkspace()?.classList.remove("hidden");
        els.guestBanner()?.classList.add("hidden");
        els.memberPortalHeader()?.classList.add("hidden");
        els.adminReturnBanner()?.classList.remove("hidden");
        els.navGuestLinks()?.classList.add("hidden");

        els.panelScanner()?.classList.remove("hidden");
        els.panelMemberRecords()?.classList.add("hidden");
        els.panelMemberWiki()?.classList.add("hidden");
        els.panelMemberSettings()?.classList.add("hidden");

        if (els.uploadUserBadge()) {
            els.uploadUserBadge().innerHTML = `<span class="text-[11px] font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">👑 Admin: ${escapeHTML(user.name)}</span>`;
        }
        showSection("upload", false);
    }

    // ── Tab Switchers ──────────────────────────────────────────────────

    function switchMemberTab(tabName) {
        const tabs = {
            scanner:  { btn: els.memberTabScanner(),  panel: els.panelScanner() },
            records:  { btn: els.memberTabRecords(),  panel: els.panelMemberRecords() },
            wiki:     { btn: els.memberTabWiki(),     panel: els.panelMemberWiki() },
            settings: { btn: els.memberTabSettings(), panel: els.panelMemberSettings() },
        };
        Object.entries(tabs).forEach(([key, obj]) => {
            if (obj.btn) obj.btn.classList.toggle("active", key === tabName);
            if (obj.panel) obj.panel.classList.toggle("hidden", key !== tabName);
        });
    }

    function switchResultsTab(tabName) {
        const isTreatment = tabName === "treatment";
        els.resTabTreatment()?.classList.toggle("active", isTreatment);
        els.resTabChat()?.classList.toggle("active", !isTreatment);
        els.resPanelTreatment()?.classList.toggle("hidden", !isTreatment);
        els.resPanelChat()?.classList.toggle("hidden", isTreatment);
    }

    function switchAdminTab(tabName) {
        const tabs = {
            overview:    { btn: els.adminNavOverview(),    panel: els.adminPanelOverview() },
            validations: { btn: els.adminNavValidations(), panel: els.adminPanelValidations() },
            users:       { btn: els.adminNavUsers(),       panel: els.adminPanelUsers() },
            reports:     { btn: els.adminNavReports(),     panel: els.adminPanelReports() },
        };
        Object.entries(tabs).forEach(([key, obj]) => {
            if (obj.btn) obj.btn.classList.toggle("active", key === tabName);
            if (obj.panel) obj.panel.classList.toggle("hidden", key !== tabName);
        });
    }


    // ── Navbar Auth Rendering ──────────────────────────────────────────

    function updateNavAuth(user, callbacks) {
        const container = els.navAuthContainer();
        if (!container) return;

        if (!user) {
            container.innerHTML = `
                <button id="btn-nav-login" type="button"
                        class="btn-tactile px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-ocean-600 rounded-xl">
                    Masuk
                </button>
                <button id="btn-nav-register" type="button"
                        class="btn-tactile btn-primary-glow px-3.5 py-1.5 text-xs font-bold rounded-xl shadow-xs">
                    Daftar
                </button>
            `;
            document.getElementById("btn-nav-login")?.addEventListener("click", () => callbacks.onLogin());
            document.getElementById("btn-nav-register")?.addEventListener("click", () => callbacks.onRegister());
        } else {
            const isAdmin = user.role === "admin";
            container.innerHTML = `
                <div class="flex items-center gap-2">
                    <div class="hidden sm:flex flex-col text-right">
                        <span class="text-xs font-extrabold text-slate-900 truncate max-w-[140px]">${escapeHTML(user.name)}</span>
                        <span class="text-[10px] font-bold ${isAdmin ? 'text-amber-700' : 'text-ocean-600'}">
                            ${isAdmin ? '👑 Administrator' : '👤 Member Aktif'}
                        </span>
                    </div>
                    ${isAdmin ? `
                        <button id="btn-nav-admin" type="button"
                                class="btn-tactile bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-xl text-xs font-bold">
                            Panel Admin
                        </button>
                    ` : ''}
                    <button id="btn-nav-logout" type="button"
                            class="btn-tactile px-3 py-1.5 text-xs text-rose-600 bg-rose-50/70 hover:bg-rose-100 rounded-xl font-bold border border-rose-200/70">
                        Keluar
                    </button>
                </div>
            `;
            if (isAdmin) {
                document.getElementById("btn-nav-admin")?.addEventListener("click", () => callbacks.onAdmin());
            }
            document.getElementById("btn-nav-logout")?.addEventListener("click", () => callbacks.onLogout());
        }
    }


    // ── Scanner States (Upload / Loading / Error / Results) ────────────

    function showSection(sectionName, shouldScroll = true) {
        const sections = {
            upload:  els.uploadSection(),
            loading: els.loadingSection(),
            error:   els.errorSection(),
            results: els.resultsSection(),
        };
        Object.entries(sections).forEach(([name, el]) => {
            if (el) el.classList.toggle("hidden", name !== sectionName);
        });
        if (shouldScroll && sections[sectionName]) {
            sections[sectionName].scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    function showUpload()  { showSection("upload");  }
    function showLoading() { showSection("loading"); }
    function showError(message) {
        if (els.errorMessage()) els.errorMessage().textContent = message || "Terjadi kesalahan. Silakan coba lagi.";
        showSection("error");
    }
    function showResults() { showSection("results"); }

    function showImagePreview(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            els.imagePreview().src = e.target.result;
            els.fileName().textContent = file.name;
            els.dropZoneDefault().classList.add("hidden");
            els.previewContainer().classList.remove("hidden");
            els.actionButtons().classList.remove("hidden");
        };
        reader.readAsDataURL(file);
    }

    function resetUpload() {
        if (els.imagePreview()) els.imagePreview().src = "";
        if (els.fileName()) els.fileName().textContent = "";
        if (els.fileInput()) els.fileInput().value = "";
        if (els.cameraInput()) els.cameraInput().value = "";
        if (els.resultFishPreview()) els.resultFishPreview().src = "";
        if (els.resultFishFilename()) els.resultFishFilename().textContent = "";
        els.resultFishPreviewBox()?.classList.add("hidden");
        els.dropZoneDefault()?.classList.remove("hidden");
        els.previewContainer()?.classList.add("hidden");
        els.actionButtons()?.classList.add("hidden");
    }

    function setDragOver(active) {
        els.dropZone()?.classList.toggle("drag-over", active);
    }


    // ── Render Results & Circular Gauge ────────────────────────────────

    function renderResults(data, currentUser = null, imageSrc = null, fileName = "") {
        if (!data) return;
        const style = SEVERITY_STYLES[data.severity_level] || SEVERITY_STYLES.Sedang;

        // Tampilkan Cuplikan Gambar yang Dideteksi di samping / atas persentase
        const previewBox = els.resultFishPreviewBox();
        const previewImg = els.resultFishPreview();
        const previewName = els.resultFishFilename();
        const fallbackSrc = imageSrc || (els.imagePreview() ? els.imagePreview().src : "");
        const fallbackName = fileName || (els.fileName() ? els.fileName().textContent : "");

        if (previewBox && previewImg) {
            if (fallbackSrc && fallbackSrc.startsWith("data:image")) {
                previewImg.src = fallbackSrc;
                if (previewName) previewName.textContent = fallbackName || "citra_ikan.jpg";
                previewBox.classList.remove("hidden");
            } else {
                previewBox.classList.add("hidden");
            }
        }

        // Update label tombol cetak PDF (Member = Rekapitulasi Keseluruhan, Guest = Hasil Cek)
        const printBtn = els.btnPrintMedicalRecord();
        if (printBtn) {
            if (currentUser && currentUser.role === "user") {
                printBtn.innerHTML = `<span>📄</span> Cetak Rekapitulasi PDF Saya`;
            } else {
                printBtn.innerHTML = `<span>📄</span> Cetak Hasil Diagnosa (PDF)`;
            }
        }

        const dbBanner = els.dbStorageStatusText();
        if (dbBanner) {
            if (currentUser) {
                dbBanner.innerHTML = `<strong class="text-teal-700">Tersimpan di Cloud SQLite:</strong> Rekam medis #${data.record_id || 'Auto'} tercatat di akun <strong>${escapeHTML(currentUser.name)}</strong>.`;
            } else {
                dbBanner.innerHTML = `<strong>Mode Tamu:</strong> Hasil diagnosa siap. <button type="button" onclick="UI.openAuthModal('register')" class="underline font-bold text-ocean-600">Daftar Member</button> untuk simpan permanen di Cloud.`;
            }
        }

        animateCircularGauge(data.confidence_score || 0, style.stroke);

        const probContainer = document.getElementById("prob-breakdown-container");
        if (probContainer && data.probabilities) {
            probContainer.innerHTML = "";
            ["Berat", "Sedang", "Ringan", "Sehat"].forEach((cls) => {
                const score = data.probabilities[cls] || 0.0;
                const isWinning = cls === data.severity_level;
                const clsStyle = SEVERITY_STYLES[cls] || SEVERITY_STYLES.Sedang;

                const item = document.createElement("div");
                item.className = `flex flex-col gap-1 p-1 rounded-lg transition-all ${isWinning ? 'bg-slate-100/90 font-semibold' : 'text-slate-600'}`;
                item.innerHTML = `
                    <div class="flex items-center justify-between text-[11px]">
                        <span class="flex items-center gap-1.5">
                            <span class="w-2 h-2 rounded-full flex-shrink-0" style="background-color: ${clsStyle.stroke}"></span>
                            <span>${cls}</span>
                            ${isWinning ? '<span class="text-[9px] px-1.5 rounded bg-ocean-100 text-ocean-700 font-bold">Terpilih</span>' : ''}
                        </span>
                        <span class="tabular-nums font-mono text-[11px]">${score.toFixed(1)}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
                        <div class="h-full rounded-full transition-all duration-1000 ease-out"
                             style="width: 0%; background-color: ${clsStyle.stroke}" data-target-width="${score}%"></div>
                    </div>
                `;
                probContainer.appendChild(item);
            });
            requestAnimationFrame(() => {
                probContainer.querySelectorAll("[data-target-width]").forEach((bar) => {
                    bar.style.width = bar.getAttribute("data-target-width");
                });
            });
        }

        const badge = els.severityBadge();
        if (badge) {
            badge.innerHTML = `${style.icon}<span>${escapeHTML(style.label)}</span><span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-white/70 border border-current opacity-90">${escapeHTML(style.sublabel)}</span>`;
            badge.className = `inline-flex flex-wrap items-center gap-2 px-5 py-2.5 rounded-2xl text-base sm:text-lg font-extrabold shadow-xs ${style.bg} ${style.text} ${style.border}`;
        }

        if (els.modelVersion()) els.modelVersion().textContent = data.model_version || "MobileNetV2";
        if (els.conditionSummary()) els.conditionSummary().textContent = (data.condition && data.condition.summary) || "";

        const sympContainer = els.symptomsContainer();
        if (sympContainer) {
            sympContainer.innerHTML = "";
            ((data.condition && data.condition.symptoms_detected) || []).forEach((s) => {
                const chip = document.createElement("span");
                chip.className = `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${style.bg} ${style.text} ${style.border}`;
                chip.textContent = s;
                sympContainer.appendChild(chip);
            });
        }

        const treatmentEl = els.treatmentList();
        if (treatmentEl) {
            treatmentEl.innerHTML = "";
            ((data.recommendations && data.recommendations.treatment_steps) || []).forEach((step, i) => {
                const li = document.createElement("li");
                li.className = "step-item";
                li.innerHTML = `<span class="step-number bg-rose-100 text-rose-700 font-bold">${i + 1}</span><span class="step-text">${escapeHTML(step)}</span>`;
                treatmentEl.appendChild(li);
            });
        }

        const preventionEl = els.preventionList();
        if (preventionEl) {
            preventionEl.innerHTML = "";
            ((data.recommendations && data.recommendations.prevention_tips) || []).forEach((tip) => {
                const li = document.createElement("li");
                li.className = "step-item";
                li.innerHTML = `<span class="step-number bg-teal-100 text-teal-700 font-bold">✓</span><span class="step-text">${escapeHTML(tip)}</span>`;
                preventionEl.appendChild(li);
            });
        }

        switchResultsTab("treatment");
        showResults();
    }

    function animateCircularGauge(targetScore, strokeColor) {
        const circle = els.confidenceCircle();
        const valueEl = els.confidenceValue();
        if (!circle || !valueEl) return;

        const circumference = 2 * Math.PI * 50;
        circle.style.stroke = strokeColor || "#0284c7";
        circle.style.strokeDasharray = `${circumference}`;
        circle.style.strokeDashoffset = `${circumference}`;

        const targetOffset = circumference - (targetScore / 100) * circumference;
        requestAnimationFrame(() => {
            circle.style.strokeDashoffset = `${targetOffset}`;
        });

        const duration = 1200;
        const startTime = performance.now();
        function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            valueEl.textContent = `${(easeOut * targetScore).toFixed(1)}%`;
            if (progress < 1) requestAnimationFrame(step);
            else valueEl.textContent = `${targetScore.toFixed(1)}%`;
        }
        requestAnimationFrame(step);
    }


    // ── Member Cloud Records Renderer ──────────────────────────────────

    function renderMemberCloudRecords(records, onDeleteItem = null, searchQuery = "", severityFilter = "all") {
        const tbody = els.memberRecordsTbody();
        if (!tbody) return;
        tbody.innerHTML = "";

        const list = records || [];
        const total = list.length;
        const counts = { Sehat: 0, Ringan: 0, Sedang: 0, Berat: 0 };
        list.forEach(r => {
            if (counts[r.severity_level] !== undefined) counts[r.severity_level]++;
        });

        if (els.memberStatTotal()) els.memberStatTotal().textContent = total;
        if (els.memberStatHealthy()) els.memberStatHealthy().textContent = counts.Sehat;
        if (els.memSumTotal()) els.memSumTotal().textContent = total;
        if (els.memSumSehat()) els.memSumSehat().textContent = counts.Sehat;
        if (els.memSumRingan()) els.memSumRingan().textContent = counts.Ringan;
        if (els.memSumSedang()) els.memSumSedang().textContent = counts.Sedang;
        if (els.memSumBerat()) els.memSumBerat().textContent = counts.Berat;

        if (total === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada rekam medis tersimpan di akun Anda. Mulai pindai foto ikan pertama Anda!</td></tr>`;
            return;
        }

        const q = (searchQuery || "").trim().toLowerCase();
        const filtered = list.filter(rec => {
            if (severityFilter && severityFilter !== "all" && rec.severity_level !== severityFilter) return false;
            if (q) {
                const hay = `#ah-${rec.id} ${rec.image_filename || ""}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">Tidak ada rekam medis yang cocok dengan pencarian/filter Anda.</td></tr>`;
            return;
        }

        filtered.forEach((rec) => {
            const style = SEVERITY_STYLES[rec.severity_level] || SEVERITY_STYLES.Sedang;
            const dateStr = rec.created_at ? new Date(rec.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "—";
            const tr = document.createElement("tr");
            tr.className = "hover:bg-slate-50/80 transition-colors";
            tr.innerHTML = `
                <td class="py-3 px-4 font-mono font-bold text-slate-500">#AH-${rec.id}</td>
                <td class="py-3 px-4 text-slate-600">${dateStr}</td>
                <td class="py-3 px-4 font-mono text-[11px] text-slate-500 truncate max-w-[150px]">${escapeHTML(rec.image_filename || 'citra_ikan.jpg')}</td>
                <td class="py-3 px-4">
                    <span class="inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-bold ${style.bg} ${style.text} ${style.border}">
                        ${escapeHTML(rec.severity_level)}
                    </span>
                </td>
                <td class="py-3 px-4 font-mono font-bold">${(rec.confidence_score || 0).toFixed(1)}%</td>
                <td class="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button type="button" class="btn-member-detail btn-tactile px-3 py-1 rounded-lg bg-ocean-50 hover:bg-ocean-100 text-ocean-700 border border-ocean-200 text-[11px] font-bold">
                        👁️ Detail CNN
                    </button>
                    <button type="button" class="btn-member-delete btn-tactile px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-bold" title="Hapus Riwayat Ini">
                        🗑️
                    </button>
                </td>
            `;
            tr.querySelector(".btn-member-detail").addEventListener("click", () => openCorrectionModal(rec, true));
            tr.querySelector(".btn-member-delete").addEventListener("click", () => onDeleteItem && onDeleteItem(rec));
            tbody.appendChild(tr);
        });
    }


    // ── Admin Command Center Renderers ─────────────────────────────────

    function renderAdminOverview(stats, detections) {
        if (stats) {
            if (els.statTotalDetections()) els.statTotalDetections().textContent = stats.total_detections || 0;
            if (els.statTotalUsers()) els.statTotalUsers().textContent = stats.total_users || 0;
            if (els.statValidatedCount()) els.statValidatedCount().textContent = stats.archived_images ?? stats.validated_count ?? 0;

            const dist = stats.severity_distribution || {};
            const sickTotal = (dist.Ringan || 0) + (dist.Sedang || 0) + (dist.Berat || 0);
            if (els.statSickCount()) els.statSickCount().textContent = sickTotal;

            // Animated horizontal bar chart
            const barsEl = els.adminSeverityBars();
            if (barsEl) {
                barsEl.innerHTML = "";
                const total = Math.max(stats.total_detections || 0, 1);
                ["Sehat", "Ringan", "Sedang", "Berat"].forEach((cls) => {
                    const count = dist[cls] || 0;
                    const pct = ((count / total) * 100).toFixed(1);
                    const st = SEVERITY_STYLES[cls];
                    const row = document.createElement("div");
                    row.className = "space-y-1";
                    row.innerHTML = `
                        <div class="flex items-center justify-between text-xs font-semibold">
                            <span class="flex items-center gap-2 text-slate-700">
                                <span class="w-2.5 h-2.5 rounded-full" style="background:${st.stroke}"></span>
                                ${st.label}
                            </span>
                            <span class="font-mono text-slate-600">${count} kasus (${pct}%)</span>
                        </div>
                        <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-1000 ease-out" style="width: 0%; background:${st.stroke}" data-bar-w="${pct}%"></div>
                        </div>
                    `;
                    barsEl.appendChild(row);
                });
                requestAnimationFrame(() => {
                    barsEl.querySelectorAll("[data-bar-w]").forEach(el => {
                        el.style.width = el.getAttribute("data-bar-w");
                    });
                });
            }
        }

        // Recent 5 detections
        const recentTbody = els.adminRecentTbody();
        if (recentTbody) {
            recentTbody.innerHTML = "";
            const list = (detections || []).slice(0, 5);
            if (list.length === 0) {
                recentTbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400">Belum ada aktivitas pemeriksaan.</td></tr>`;
                return;
            }
            list.forEach((d) => {
                const st = SEVERITY_STYLES[d.severity_level] || SEVERITY_STYLES.Sedang;
                const tr = document.createElement("tr");
                tr.className = "hover:bg-slate-50/70";
                tr.innerHTML = `
                    <td class="py-2.5 px-3.5 font-mono text-[11px] font-bold text-slate-500">#${d.id}</td>
                    <td class="py-2.5 px-3.5 text-slate-600">${d.created_at ? new Date(d.created_at).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "—"}</td>
                    <td class="py-2.5 px-3.5 font-semibold text-slate-800">${escapeHTML(d.user_name || "Tamu")}</td>
                    <td class="py-2.5 px-3.5"><span class="px-2 py-0.5 rounded text-[11px] font-bold ${st.bg} ${st.text} ${st.border}">${d.severity_level}</span></td>
                    <td class="py-2.5 px-3.5 font-mono font-bold text-slate-700">${(d.confidence_score || 0).toFixed(1)}%</td>
                `;
                recentTbody.appendChild(tr);
            });
        }
    }

    function renderAdminValidations(detections, filter, callbacks, searchQuery = "", severityFilter = "all") {
        const tbody = els.adminDetectionsTbody();
        if (!tbody) return;
        tbody.innerHTML = "";

        let filtered = detections || [];
        if (filter === "pending") filtered = filtered.filter(d => !d.expert_validated);
        if (filter === "validated") filtered = filtered.filter(d => d.expert_validated);
        if (severityFilter && severityFilter !== "all") {
            filtered = filtered.filter(d => d.severity_level === severityFilter);
        }
        const q = (searchQuery || "").trim().toLowerCase();
        if (q) {
            filtered = filtered.filter(d => {
                const hay = `#${d.id} #ah-${d.id} ${d.user_name || "tamu"} ${d.image_filename || ""}`.toLowerCase();
                return hay.includes(q);
            });
        }

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400">Tidak ada data pemeriksaan pada filter ini.</td></tr>`;
            return;
        }

        filtered.forEach((item) => {
            const st = SEVERITY_STYLES[item.severity_level] || SEVERITY_STYLES.Sedang;
            const dateStr = item.created_at ? new Date(item.created_at).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "—";
            const hasImg = Boolean(item.image_url);
            const tr = document.createElement("tr");
            tr.className = "hover:bg-slate-50/80 transition-colors";
            tr.innerHTML = `
                <td class="py-3 px-3 font-mono text-[11px] font-bold text-slate-500">#${item.id}</td>
                <td class="py-2.5 px-3">
                    ${hasImg
                        ? `<button type="button" class="btn-view-photo group relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 block shadow-2xs" title="Klik untuk inspeksi foto & hasil CNN">
                               <img src="${item.image_url}" alt="Foto" class="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                           </button>`
                        : `<span class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-[9px] text-slate-400 text-center leading-tight px-1" title="Foto diunggah sebelum fitur arsip aktif">Arsip Lama</span>`}
                </td>
                <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${dateStr}</td>
                <td class="py-3 px-3 font-semibold text-slate-800">${escapeHTML(item.user_name || "Tamu")}</td>
                <td class="py-3 px-3">
                    <span class="inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-bold ${st.bg} ${st.text} ${st.border}">${item.severity_level}</span>
                    <span class="text-[10px] font-mono text-slate-400 ml-1">${(item.confidence_score || 0).toFixed(1)}%</span>
                    ${item.corrected_severity ? `<span class="text-[9px] text-amber-600 font-semibold block mt-0.5">Koreksi Dataset (AI: ${item.original_severity})</span>` : ""}
                </td>
                <td class="py-3 px-3">
                    ${item.expert_validated
                        ? `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">📌 Terkurasi</span>`
                        : `<span class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">🤖 Otomatis CNN</span>`}
                </td>
                <td class="py-3 px-3 text-right space-x-1 whitespace-nowrap">
                    <button type="button" class="btn-correct btn-tactile px-2.5 py-1 rounded-lg bg-ocean-50 hover:bg-ocean-100 text-ocean-700 border border-ocean-200 text-[11px] font-bold" title="Inspeksi Foto, Hasil CNN & Kurasi Dataset">👁️ Inspeksi</button>
                    <button type="button" class="btn-delete-det btn-tactile px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-bold" title="Hapus Data / Foto Spam">🗑️</button>
                </td>
            `;
            tr.querySelector(".btn-view-photo")?.addEventListener("click", () => callbacks.onOpenCorrection(item));
            tr.querySelector(".btn-correct").addEventListener("click", () => callbacks.onOpenCorrection(item));
            tr.querySelector(".btn-delete-det").addEventListener("click", () => callbacks.onDeleteDetection(item));
            tbody.appendChild(tr);
        });
    }

    function renderAdminUsers(users, currentAdminId, callbacks) {
        const tbody = els.adminUsersTbody();
        if (!tbody) return;
        tbody.innerHTML = "";

        if (!users || users.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada pengguna terdaftar.</td></tr>`;
            return;
        }

        users.forEach((u) => {
            const isAdmin = u.role === "admin";
            const isSelf = u.id === currentAdminId;
            const tr = document.createElement("tr");
            tr.className = "hover:bg-slate-50/80";
            tr.innerHTML = `
                <td class="py-3 px-3.5 font-mono text-[11px] font-bold text-slate-500">#${u.id}</td>
                <td class="py-3 px-3.5 font-bold text-slate-900">
                    ${escapeHTML(u.name)} ${isSelf ? '<span class="text-[9px] ml-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">Anda</span>' : ''}
                </td>
                <td class="py-3 px-3.5 font-mono text-slate-600 text-[11px]">
                    ${u.email ? `<div>${escapeHTML(u.email)}</div>` : ''}
                    ${u.phone ? `<div class="text-ocean-700">📱 ${escapeHTML(u.phone)}</div>` : ''}
                    ${!u.email && !u.phone ? '—' : ''}
                </td>
                <td class="py-3 px-3.5">
                    <span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold ${isAdmin ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-ocean-50 text-ocean-700 border border-ocean-200'}">
                        ${isAdmin ? '👑 Admin' : '👤 Member'}
                    </span>
                </td>
                <td class="py-3 px-3.5 font-mono font-bold text-slate-700">${u.detection_count || 0}x</td>
                <td class="py-3 px-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <button type="button" class="btn-edit-user btn-tactile px-2.5 py-1 rounded-lg bg-ocean-50 hover:bg-ocean-100 text-ocean-700 border border-ocean-200 text-[11px] font-bold">
                        ✎ Edit / Sandi
                    </button>
                    ${!isSelf ? `
                        <button type="button" class="btn-delete-user btn-tactile px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-bold">
                            🗑️ Hapus
                        </button>
                    ` : ''}
                </td>
            `;
            tr.querySelector(".btn-edit-user").addEventListener("click", () => callbacks.onEditUser(u));
            tr.querySelector(".btn-delete-user")?.addEventListener("click", () => callbacks.onDeleteUser(u));
            tbody.appendChild(tr);
        });
    }


    // ── Modals (Auth, Forgot Password, Admin User CRUD, Lightbox) ──────

    let currentAuthMode = "member"; // "member" atau "admin"

    function openAuthModal(tab = "login", mode = "member") {
        currentAuthMode = mode;
        const isAdminMode = mode === "admin";

        // Sembunyikan tab Daftar Member & Lupa Sandi saat masuk ke Portal Admin!
        els.authTabBar()?.classList.toggle("hidden", isAdminMode);
        els.btnOpenForgot()?.classList.toggle("hidden", isAdminMode);

        // Sesuaikan tombol demo cepat sesuai portal
        els.btnDemoMember()?.classList.toggle("hidden", isAdminMode);
        els.btnDemoAdmin()?.classList.toggle("hidden", !isAdminMode);
        if (els.btnDemoMember()?.parentElement) {
            els.btnDemoMember().parentElement.className = "grid grid-cols-1 gap-2";
        }

        if (els.authModalIcon()) {
            els.authModalIcon().textContent = isAdminMode ? "👑" : "🔐";
            els.authModalIcon().className = isAdminMode
                ? "w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-base border border-amber-200"
                : "w-9 h-9 rounded-xl bg-ocean-50 text-ocean-600 flex items-center justify-center font-bold text-base border border-ocean-100";
        }
        if (els.authModalSubtitle()) {
            els.authModalSubtitle().textContent = isAdminMode
                ? "Khusus akun Administrator & pengelola sistem."
                : "Masuk atau daftar untuk menyimpan rekam medis Cloud.";
        }

        switchAuthTab(isAdminMode ? "login" : tab);
        clearAuthAlert();
        els.authModal()?.classList.remove("hidden");
        document.body.classList.add("modal-open");
    }

    function closeAuthModal() {
        els.authModal()?.classList.add("hidden");
        document.body.classList.remove("modal-open");
    }

    function switchAuthTab(tab) {
        const isAdminMode = currentAuthMode === "admin";
        const isLogin = isAdminMode ? true : tab === "login";
        const isRegister = !isAdminMode && tab === "register";
        const isForgot = !isAdminMode && tab === "forgot";

        els.tabAuthLogin()?.classList.toggle("bg-white", isLogin);
        els.tabAuthLogin()?.classList.toggle("shadow-2xs", isLogin);
        els.tabAuthLogin()?.classList.toggle("text-slate-900", isLogin);
        els.tabAuthLogin()?.classList.toggle("text-slate-500", !isLogin);

        els.tabAuthRegister()?.classList.toggle("bg-white", isRegister);
        els.tabAuthRegister()?.classList.toggle("shadow-2xs", isRegister);
        els.tabAuthRegister()?.classList.toggle("text-slate-900", isRegister);
        els.tabAuthRegister()?.classList.toggle("text-slate-500", !isRegister);

        els.formLogin()?.classList.toggle("hidden", !isLogin);
        els.formRegister()?.classList.toggle("hidden", !isRegister);
        els.formForgot()?.classList.toggle("hidden", !isForgot);

        if (els.authModalTitle()) {
            if (isAdminMode) els.authModalTitle().textContent = "Masuk Portal Admin";
            else if (isForgot) els.authModalTitle().textContent = "Reset Kata Sandi";
            else if (isRegister) els.authModalTitle().textContent = "Daftar Akun Member";
            else els.authModalTitle().textContent = "Masuk Portal Member";
        }
        clearAuthAlert();
    }

    function switchRegisterMode(mode) {
        const isPhone = mode === "phone";
        els.btnRegModeEmail()?.classList.toggle("bg-white", !isPhone);
        els.btnRegModeEmail()?.classList.toggle("text-ocean-700", !isPhone);
        els.btnRegModeEmail()?.classList.toggle("shadow-2xs", !isPhone);
        els.btnRegModeEmail()?.classList.toggle("text-slate-500", isPhone);

        els.btnRegModePhone()?.classList.toggle("bg-white", isPhone);
        els.btnRegModePhone()?.classList.toggle("text-ocean-700", isPhone);
        els.btnRegModePhone()?.classList.toggle("shadow-2xs", isPhone);
        els.btnRegModePhone()?.classList.toggle("text-slate-500", !isPhone);

        els.regEmailGroup()?.classList.toggle("hidden", isPhone);
        els.regPhoneGroup()?.classList.toggle("hidden", !isPhone);

        if (els.regEmail()) {
            els.regEmail().required = !isPhone;
            if (isPhone) els.regEmail().value = "";
        }
        if (els.regPhone()) {
            els.regPhone().required = isPhone;
            if (!isPhone) els.regPhone().value = "";
        }
    }

    function openAdminUserModal(user = null) {
        const isEdit = Boolean(user);
        if (els.adminUserModalTitle()) els.adminUserModalTitle().textContent = isEdit ? `✎ Edit Akun: ${user.name}` : "+ Tambah Pengguna Baru";
        if (els.adminUserId()) els.adminUserId().value = isEdit ? user.id : "";
        if (els.adminUserName()) els.adminUserName().value = isEdit ? user.name : "";
        if (els.adminUserEmail()) els.adminUserEmail().value = isEdit ? (user.email || "") : "";
        if (els.adminUserPhone()) els.adminUserPhone().value = isEdit ? (user.phone || "") : "";
        if (els.adminUserRole()) els.adminUserRole().value = isEdit ? user.role : "user";
        if (els.adminUserPassword()) {
            els.adminUserPassword().value = "";
            els.adminUserPassword().required = !isEdit;
            els.adminUserPassword().placeholder = isEdit ? "Kosongkan jika tidak ganti sandi" : "Minimal 6 karakter";
        }
        if (els.adminUserPassLabel()) {
            els.adminUserPassLabel().textContent = isEdit ? "Reset Kata Sandi Baru (Opsional)" : "Kata Sandi Akun";
        }
        els.adminUserModal()?.classList.remove("hidden");
        document.body.classList.add("modal-open");
    }

    function closeAdminUserModal() {
        els.adminUserModal()?.classList.add("hidden");
        document.body.classList.remove("modal-open");
    }

    function openImageLightbox(record) {
        if (!record || !record.image_url) return;
        if (els.lightboxTitle()) els.lightboxTitle().textContent = `Foto Rekam Medis #${record.id} — ${record.severity_level} (${(record.confidence_score || 0).toFixed(1)}%)`;
        if (els.lightboxMeta()) els.lightboxMeta().textContent = `Pengunggah: ${record.user_name || 'Tamu'} • File: ${record.image_filename || 'citra.jpg'}`;
        if (els.lightboxImg()) els.lightboxImg().src = record.image_url;
        if (els.lightboxDownload()) {
            els.lightboxDownload().href = record.image_url;
            els.lightboxDownload().download = `${record.severity_level}_rec${record.id}_${record.image_filename || 'ikan.jpg'}`;
        }
        els.imageLightboxModal()?.classList.remove("hidden");
        document.body.classList.add("modal-open");
    }

    function closeImageLightbox() {
        els.imageLightboxModal()?.classList.add("hidden");
        document.body.classList.remove("modal-open");
    }

    function showAuthAlert(message, isError = true) {
        const alertEl = els.authAlert();
        if (!alertEl) return;
        alertEl.textContent = message;
        alertEl.className = `mb-4 p-3 rounded-xl text-xs font-semibold ${isError ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`;
        alertEl.classList.remove("hidden");
    }

    function clearAuthAlert() {
        els.authAlert()?.classList.add("hidden");
    }

    function openCorrectionModal(record, isReadOnly = false) {
        if (!record) return;

        // 1. Header & Metadata
        const dateStr = record.created_at
            ? new Date(record.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })
            : "—";
        if (els.correctionModalTitle()) {
            els.correctionModalTitle().textContent = isReadOnly
                ? `Detail Rekam Medis CNN #AH-${record.id}`
                : "Inspeksi Citra & Validasi Hasil CNN";
        }
        if (els.correctionRecordInfo()) {
            els.correctionRecordInfo().textContent = `Rekam Medis #AH-${record.id} • Pengunggah: ${record.user_name || 'Tamu'} • ${dateStr}`;
        }

        // 2. Foto Asli Citra Ikan
        const imgEl = els.inspectPhotoImg();
        const emptyEl = els.inspectPhotoEmpty();
        const dlBtn = els.inspectDownloadBtn();
        if (els.inspectFilename()) els.inspectFilename().textContent = record.image_filename || "citra_ikan.jpg";

        if (record.image_url && imgEl && emptyEl) {
            imgEl.src = record.image_url;
            imgEl.classList.remove("hidden");
            emptyEl.classList.add("hidden");
            if (dlBtn) {
                dlBtn.href = record.image_url;
                dlBtn.download = `${record.severity_level}_rec${record.id}_${record.image_filename || 'ikan.jpg'}`;
                dlBtn.classList.remove("hidden");
            }
        } else if (imgEl && emptyEl) {
            imgEl.src = "";
            imgEl.classList.add("hidden");
            emptyEl.classList.remove("hidden");
            dlBtn?.classList.add("hidden");
        }

        // 3. Output Prediksi Asli CNN & Softmax 4 Kelas
        const origLabel = record.original_severity || record.severity_level || "Sedang";
        const origStyle = SEVERITY_STYLES[origLabel] || SEVERITY_STYLES.Sedang;
        if (els.inspectAiBadge()) {
            els.inspectAiBadge().textContent = `AI: ${origLabel}`;
            els.inspectAiBadge().className = `px-2.5 py-0.5 rounded-md text-xs font-extrabold ${origStyle.bg} ${origStyle.text} ${origStyle.border}`;
        }
        if (els.inspectAiConfidence()) {
            els.inspectAiConfidence().textContent = `${(record.confidence_score || 0).toFixed(1)}%`;
        }

        const softmaxEl = els.inspectSoftmaxBars();
        if (softmaxEl) {
            softmaxEl.innerHTML = "";
            let probs = record.probabilities || {};
            if (typeof probs === "string") {
                try { probs = JSON.parse(probs); } catch { probs = {}; }
            }
            const hasProbs = Object.keys(probs).length > 0;
            if (!hasProbs) {
                softmaxEl.innerHTML = `<p class="text-[11px] text-slate-400 italic">Data probabilitas 4 kelas tidak tercatat pada rekaman lama.</p>`;
            } else {
                ["Berat", "Sedang", "Ringan", "Sehat"].forEach((cls) => {
                    const val = Number(probs[cls] || 0);
                    const st = SEVERITY_STYLES[cls] || SEVERITY_STYLES.Sedang;
                    const row = document.createElement("div");
                    row.className = "space-y-0.5";
                    row.innerHTML = `
                        <div class="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                            <span class="flex items-center gap-1.5">
                                <span class="w-2 h-2 rounded-full" style="background:${st.stroke}"></span>${cls}
                            </span>
                            <span class="font-mono">${val.toFixed(1)}%</span>
                        </div>
                        <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div class="h-full rounded-full" style="width:${val}%; background:${st.stroke}"></div>
                        </div>
                    `;
                    softmaxEl.appendChild(row);
                });
            }
        }

        // 4. Gejala Klinis Teridentifikasi Model
        const sympEl = els.inspectSymptomsList();
        if (sympEl) {
            sympEl.innerHTML = "";
            const syms = Array.isArray(record.symptoms) ? record.symptoms : [];
            if (syms.length === 0) {
                sympEl.innerHTML = `<span class="text-xs text-slate-400 italic">Tidak ada rincian gejala tercatat.</span>`;
            } else {
                syms.forEach((s) => {
                    const chip = document.createElement("span");
                    chip.className = `px-2.5 py-1 rounded-lg text-[11px] font-semibold ${origStyle.bg} ${origStyle.text} ${origStyle.border}`;
                    chip.textContent = s;
                    sympEl.appendChild(chip);
                });
            }
        }

        // 5. Rekomendasi Pengobatan dari Model
        const recEl = els.inspectRecommendationsList();
        if (recEl) {
            recEl.innerHTML = "";
            const recs = Array.isArray(record.recommendations) ? record.recommendations : [];
            if (recs.length === 0) {
                recEl.innerHTML = `<li class="text-slate-400 italic list-none -ml-4">Tidak ada rincian langkah pengobatan tercatat.</li>`;
            } else {
                recs.forEach((step) => {
                    const li = document.createElement("li");
                    li.textContent = step;
                    recEl.appendChild(li);
                });
            }
        }

        // 6. Toggle Form Kurasi Admin vs Tampilan Bersih Member
        const formEl = els.formCorrection();
        const roBox = els.inspectReadonlyStatus();

        if (isReadOnly) {
            formEl?.classList.add("hidden");
            roBox?.classList.add("hidden");
        } else {
            roBox?.classList.add("hidden");
            formEl?.classList.remove("hidden");
            if (els.correctionRecordId()) els.correctionRecordId().value = record.id;
            if (els.correctionSeverity()) els.correctionSeverity().value = record.severity_level || "Sedang";
            if (els.correctionNotes()) els.correctionNotes().value = record.expert_notes || "";
        }

        els.correctionModal()?.classList.remove("hidden");
        document.body.classList.add("modal-open");
    }

    function closeCorrectionModal() {
        els.correctionModal()?.classList.add("hidden");
        document.body.classList.remove("modal-open");
    }

    function openHistoryModal() {
        els.historyModal()?.classList.remove("hidden");
        document.body.classList.add("modal-open");
    }
    function closeHistoryModal() {
        els.historyModal()?.classList.add("hidden");
        document.body.classList.remove("modal-open");
    }
    function openEncyclopediaModal() {
        els.encyclopediaModal()?.classList.remove("hidden");
        document.body.classList.add("modal-open");
    }
    function closeEncyclopediaModal() {
        els.encyclopediaModal()?.classList.add("hidden");
        document.body.classList.remove("modal-open");
    }

    function renderHistory(items, onViewDetail, onDeleteItem) {
        const listEl = els.historyList();
        const emptyEl = els.historyEmpty();
        const footerEl = els.historyFooter();
        const countEl = els.historyCount();
        if (!listEl || !emptyEl || !footerEl) return;

        listEl.innerHTML = "";
        if (!items || items.length === 0) {
            emptyEl.classList.remove("hidden");
            footerEl.classList.add("hidden");
            return;
        }
        emptyEl.classList.add("hidden");
        footerEl.classList.remove("hidden");
        if (countEl) countEl.textContent = `Menampilkan ${items.length} riwayat lokal`;

        items.forEach((item) => {
            const st = SEVERITY_STYLES[item.severity] || SEVERITY_STYLES.Sedang;
            const card = document.createElement("div");
            card.className = "history-card";
            card.innerHTML = `
                <div class="flex items-center gap-3 min-w-0">
                    ${item.thumbnail ? `<img src="${item.thumbnail}" alt="Thumb" class="w-11 h-11 rounded-xl object-cover border border-slate-200 flex-shrink-0" />` : `<div class="w-11 h-11 rounded-xl bg-ocean-50 text-ocean-600 flex items-center justify-center font-bold text-sm flex-shrink-0">🐟</div>`}
                    <div class="min-w-0">
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded-md text-xs font-bold ${st.bg} ${st.text} ${st.border}">${escapeHTML(item.severity)}</span>
                            <span class="text-xs text-slate-400 font-mono">${(item.confidence || 0).toFixed(1)}%</span>
                        </div>
                        <p class="text-[11px] text-slate-400 mt-1">${escapeHTML(item.date || "")}</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0">
                    <button type="button" class="btn-history-view btn-tactile px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl">Lihat</button>
                    <button type="button" class="btn-history-delete btn-tactile p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-xl">✕</button>
                </div>
            `;
            card.querySelector(".btn-history-view").addEventListener("click", () => onViewDetail && onViewDetail(item));
            card.querySelector(".btn-history-delete").addEventListener("click", (e) => { e.stopPropagation(); onDeleteItem && onDeleteItem(item.id); });
            listEl.appendChild(card);
        });
    }


    // ── PDF Print Templates (A4) ───────────────────────────────────────

    function preparePrintMedicalRecord(data, currentUser) {
        const bodyEl = els.printReportBody();
        const badgeEl = els.printDocBadge();
        const dateEl = els.printDate();
        if (!bodyEl) return;

        badgeEl.textContent = "LEMBAR REKAM MEDIS INDIVIDUAL";
        badgeEl.style.background = "#e0f2fe";
        badgeEl.style.color = "#0369a1";

        const now = new Date();
        dateEl.textContent = `Tanggal Terbit: ${now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}`;

        const st = SEVERITY_STYLES[data.severity_level] || SEVERITY_STYLES.Sedang;
        const symptoms = (data.condition && data.condition.symptoms_detected) || [];
        const treatments = (data.recommendations && data.recommendations.treatment_steps) || [];
        const preventions = (data.recommendations && data.recommendations.prevention_tips) || [];

        bodyEl.innerHTML = `
            <table style="width:100%; border-collapse:collapse; margin-bottom:18px; font-size:11px;">
                <tr>
                    <td style="width:22%; padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">No. Rekam Medis:</td>
                    <td style="width:28%; padding:6px; font-family:monospace; font-weight:bold; border-bottom:1px solid #e2e8f0;">#AH-${data.record_id || Date.now().toString().slice(-6)}</td>
                    <td style="width:22%; padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">Pemilik / Pelapor:</td>
                    <td style="width:28%; padding:6px; font-weight:bold; border-bottom:1px solid #e2e8f0;">${escapeHTML(currentUser ? currentUser.name : "Tamu / Umum")}</td>
                </tr>
                <tr>
                    <td style="padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">Model AI:</td>
                    <td style="padding:6px; border-bottom:1px solid #e2e8f0;">MobileNetV2 CNN</td>
                    <td style="padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">Status Akun:</td>
                    <td style="padding:6px; border-bottom:1px solid #e2e8f0;">${currentUser ? "Member Terdaftar" : "Pengunjung Publik"}</td>
                </tr>
            </table>
            <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:14px; margin-bottom:18px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <div>
                        <span style="font-size:10px; text-transform:uppercase; font-weight:bold; color:#64748b;">Kesimpulan Klinis:</span>
                        <h2 style="font-size:17px; font-weight:800; color:#0f172a; margin:3px 0 0 0;">Penyakit Sisik Nanas — Stadium ${(data.severity_level || "").toUpperCase()}</h2>
                    </div>
                    <div style="text-align:right;">
                        <span style="font-size:10px; color:#64748b; font-weight:bold;">Keyakinan AI:</span>
                        <div style="font-size:21px; font-weight:800; color:${st.stroke}; font-family:monospace;">${(data.confidence_score || 0).toFixed(1)}%</div>
                    </div>
                </div>
                <p style="font-size:11px; color:#334155; line-height:1.5; margin:0;">${escapeHTML((data.condition && data.condition.summary) || "Hasil pemeriksaan citra ikan air tawar oleh model CNN MobileNetV2.")}</p>
            </div>
            ${symptoms.length ? `<div style="margin-bottom:16px;"><h3 style="font-size:11px; font-weight:800; text-transform:uppercase; border-bottom:1px solid #cbd5e1; padding-bottom:4px; margin-bottom:6px;">Gejala Teridentifikasi</h3><ul style="font-size:11px; color:#334155; padding-left:18px; line-height:1.55;">${symptoms.map(s => `<li>${escapeHTML(s)}</li>`).join("")}</ul></div>` : ""}
            ${treatments.length ? `<div style="margin-bottom:16px;"><h3 style="font-size:11px; font-weight:800; text-transform:uppercase; border-bottom:1px solid #cbd5e1; padding-bottom:4px; margin-bottom:6px;">Langkah Pengobatan &amp; Karantina</h3><ol style="font-size:11px; color:#334155; padding-left:18px; line-height:1.55;">${treatments.map(t => `<li style="margin-bottom:3px;">${escapeHTML(t)}</li>`).join("")}</ol></div>` : ""}
            ${preventions.length ? `<div><h3 style="font-size:11px; font-weight:800; text-transform:uppercase; border-bottom:1px solid #cbd5e1; padding-bottom:4px; margin-bottom:6px;">Sanitasi Air &amp; Pencegahan</h3><ul style="font-size:11px; color:#334155; padding-left:18px; line-height:1.55;">${preventions.map(p => `<li>${escapeHTML(p)}</li>`).join("")}</ul></div>` : ""}
        `;
        window.print();
    }

    function preparePrintBatchReport(stats, detections, adminUser) {
        const bodyEl = els.printReportBody();
        const badgeEl = els.printDocBadge();
        const dateEl = els.printDate();
        if (!bodyEl) return;

        badgeEl.textContent = "LAPORAN REKAPITULASI KESEHATAN FARM";
        badgeEl.style.background = "#fef3c7";
        badgeEl.style.color = "#92400e";

        const now = new Date();
        dateEl.textContent = `Periode Cetak: ${now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`;
        if (els.printValidatorName() && adminUser) els.printValidatorName().textContent = adminUser.name;

        const dist = (stats && stats.severity_distribution) || {};
        const total = (stats && stats.total_detections) || 0;

        bodyEl.innerHTML = `
            <p style="font-size:11px; color:#475569; margin:0 0 12px 0;">
                Laporan rekapitulasi hasil pemindaian penyakit Sisik Nanas (Dropsy) untuk keperluan evaluasi pimpinan / pemilik farm perikanan.
            </p>
            <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:11px; text-align:center;">
                <tr style="background:#f1f5f9;">
                    <th style="padding:8px; border:1px solid #cbd5e1;">Total Diperiksa</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#059669;">Sehat</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#0284c7;">Ringan</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#d97706;">Sedang</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#dc2626;">Berat</th>
                </tr>
                <tr style="font-size:14px; font-weight:bold;">
                    <td style="padding:8px; border:1px solid #cbd5e1;">${total} Ekor</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#059669;">${dist.Sehat || 0}</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#0284c7;">${dist.Ringan || 0}</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#d97706;">${dist.Sedang || 0}</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#dc2626;">${dist.Berat || 0}</td>
                </tr>
            </table>
            <h3 style="font-size:11px; font-weight:800; text-transform:uppercase; border-bottom:1px solid #cbd5e1; padding-bottom:4px; margin-bottom:8px;">Rincian Riwayat Diagnosa</h3>
            <table style="width:100%; border-collapse:collapse; font-size:10px; text-align:left;">
                <thead>
                    <tr style="background:#f8fafc;">
                        <th style="padding:6px; border:1px solid #e2e8f0;">ID</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Tanggal</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Pengguna</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Diagnosa</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Keyakinan</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Status Dataset</th>
                    </tr>
                </thead>
                <tbody>
                    ${(detections || []).slice(0, 35).map(d => `
                        <tr>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-family:monospace;">#${d.id}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0;">${d.created_at ? new Date(d.created_at).toLocaleDateString("id-ID") : "—"}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-weight:bold;">${escapeHTML(d.user_name || "Tamu")}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-weight:bold;">${d.severity_level}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-family:monospace;">${(d.confidence_score || 0).toFixed(1)}%</td>
                            <td style="padding:5px; border:1px solid #e2e8f0;">${d.expert_validated ? "Terkurasi Pakar" : "Otomatis CNN"}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        `;
        window.print();
    }

    function preparePrintMemberSummaryReport(records, memberUser) {
        const bodyEl = els.printReportBody();
        const badgeEl = els.printDocBadge();
        const dateEl = els.printDate();
        if (!bodyEl) return;

        badgeEl.textContent = "LAPORAN REKAPITULASI REKAM MEDIS MEMBER";
        badgeEl.style.background = "#e0f2fe";
        badgeEl.style.color = "#0369a1";

        const now = new Date();
        dateEl.textContent = `Tanggal Cetak: ${now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}`;
        if (els.printValidatorName()) {
            els.printValidatorName().textContent = "Sistem Pakar AquaHealth FishDoc AI";
        }

        const list = records || [];
        const total = list.length;
        const counts = { Sehat: 0, Ringan: 0, Sedang: 0, Berat: 0 };
        list.forEach(r => {
            if (counts[r.severity_level] !== undefined) counts[r.severity_level]++;
        });
        const sickTotal = counts.Ringan + counts.Sedang + counts.Berat;
        const sickPct = total > 0 ? ((sickTotal / total) * 100).toFixed(1) : "0.0";

        bodyEl.innerHTML = `
            <table style="width:100%; border-collapse:collapse; margin-bottom:16px; font-size:11px;">
                <tr>
                    <td style="width:22%; padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">Nama Pemilik / Member:</td>
                    <td style="width:28%; padding:6px; font-weight:bold; border-bottom:1px solid #e2e8f0;">${escapeHTML(memberUser ? memberUser.name : "Member")}</td>
                    <td style="width:22%; padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">Email Terdaftar:</td>
                    <td style="width:28%; padding:6px; font-family:monospace; border-bottom:1px solid #e2e8f0;">${escapeHTML(memberUser ? (memberUser.email || memberUser.phone || "—") : "—")}</td>
                </tr>
                <tr>
                    <td style="padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">Total Pemeriksaan:</td>
                    <td style="padding:6px; font-weight:bold; border-bottom:1px solid #e2e8f0;">${total} Kali Deteksi</td>
                    <td style="padding:6px; font-weight:bold; color:#475569; border-bottom:1px solid #e2e8f0;">Rasio Terinfeksi Dropsy:</td>
                    <td style="padding:6px; font-weight:bold; color:${sickTotal > 0 ? '#dc2626' : '#059669'}; border-bottom:1px solid #e2e8f0;">${sickTotal} Kasus (${sickPct}%)</td>
                </tr>
            </table>

            <p style="font-size:11px; color:#475569; margin:0 0 12px 0;">
                Berikut adalah rangkuman menyeluruh dari seluruh riwayat pemeriksaan citra ikan hias yang pernah dilakukan oleh akun Member pada sistem AquaHealth FishDoc AI.
            </p>

            <!-- Ringkasan Statistik Keseluruhan Member -->
            <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:11px; text-align:center;">
                <tr style="background:#f1f5f9;">
                    <th style="padding:8px; border:1px solid #cbd5e1;">Total Dicek</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#059669;">Sehat</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#0284c7;">Ringan</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#d97706;">Sedang</th>
                    <th style="padding:8px; border:1px solid #cbd5e1; color:#dc2626;">Berat</th>
                </tr>
                <tr style="font-size:14px; font-weight:bold;">
                    <td style="padding:8px; border:1px solid #cbd5e1;">${total}</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#059669;">${counts.Sehat}</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#0284c7;">${counts.Ringan}</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#d97706;">${counts.Sedang}</td>
                    <td style="padding:8px; border:1px solid #cbd5e1; color:#dc2626;">${counts.Berat}</td>
                </tr>
            </table>

            <!-- Tabel Lengkap Seluruh Riwayat Member -->
            <h3 style="font-size:11px; font-weight:800; text-transform:uppercase; border-bottom:1px solid #cbd5e1; padding-bottom:4px; margin-bottom:8px;">
                Daftar Lengkap Riwayat Pemeriksaan Ikan
            </h3>
            <table style="width:100%; border-collapse:collapse; font-size:10px; text-align:left;">
                <thead>
                    <tr style="background:#f8fafc;">
                        <th style="padding:6px; border:1px solid #e2e8f0;">No. RM</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Tanggal &amp; Jam</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">File Citra</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Hasil Diagnosa CNN</th>
                        <th style="padding:6px; border:1px solid #e2e8f0;">Keyakinan</th>
                    </tr>
                </thead>
                <tbody>
                    ${list.map(d => `
                        <tr>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-family:monospace; font-weight:bold;">#AH-${d.id}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0;">${d.created_at ? new Date(d.created_at).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "—"}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-family:monospace;">${escapeHTML(d.image_filename || "citra_ikan.jpg")}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-weight:bold;">${escapeHTML(d.severity_level)}</td>
                            <td style="padding:5px; border:1px solid #e2e8f0; font-family:monospace;">${(d.confidence_score || 0).toFixed(1)}%</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        `;
        window.print();
    }


    // ── Chatbot AquaBot ────────────────────────────────────────────────

    function appendChatMessage(sender, text) {
        const container = els.chatMessages();
        if (!container) return;
        const bubble = document.createElement("div");
        if (sender === "user") {
            bubble.className = "chat-bubble-user text-xs sm:text-sm animate-slide-up";
            bubble.textContent = text;
        } else {
            bubble.className = "chat-bubble-bot text-xs sm:text-sm animate-slide-up";
            const formatted = escapeHTML(text)
                .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                .replace(/\*(.*?)\*/g, "<em>$1</em>")
                .replace(/\n\n/g, "<br><br>")
                .replace(/\n- (.*?)/g, "<br>&bull; $1")
                .replace(/\n/g, "<br>");
            bubble.innerHTML = `<p class="font-bold text-ocean-700 text-xs mb-1">AquaBot &middot; Dokter Ikan</p><div>${formatted}</div>`;
        }
        container.appendChild(bubble);
        container.scrollTop = container.scrollHeight;
    }

    function showChatTypingIndicator() {
        const container = els.chatMessages();
        if (!container) return;
        const indicator = document.createElement("div");
        indicator.id = "chat-typing";
        indicator.className = "chat-bubble-bot text-xs text-slate-500 flex items-center gap-2";
        indicator.innerHTML = `<span class="font-semibold text-ocean-700">AquaBot sedang mengetik</span><div class="flex gap-1"><span class="typing-dot w-1.5 h-1.5 bg-ocean-600 rounded-full"></span><span class="typing-dot w-1.5 h-1.5 bg-teal-600 rounded-full"></span><span class="typing-dot w-1.5 h-1.5 bg-ocean-600 rounded-full"></span></div>`;
        container.appendChild(indicator);
        container.scrollTop = container.scrollHeight;
    }

    function removeChatTypingIndicator() {
        document.getElementById("chat-typing")?.remove();
    }

    function escapeHTML(str) {
        if (!str) return "";
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    return {
        els,
        showToast,
        showWelcomeGate,
        enterAppShell,
        switchToGuestView,
        switchToMemberView,
        switchToAdminView,
        switchAdminToScannerTest,
        switchMemberTab,
        switchResultsTab,
        switchAdminTab,
        updateNavAuth,
        showUpload,
        showLoading,
        showError,
        showResults,
        showImagePreview,
        resetUpload,
        setDragOver,
        renderResults,
        renderMemberCloudRecords,
        renderAdminOverview,
        renderAdminValidations,
        renderAdminUsers,
        openAuthModal,
        closeAuthModal,
        switchAuthTab,
        switchRegisterMode,
        showAuthAlert,
        clearAuthAlert,
        openCorrectionModal,
        closeCorrectionModal,
        openAdminUserModal,
        closeAdminUserModal,
        openImageLightbox,
        closeImageLightbox,
        openHistoryModal,
        closeHistoryModal,
        openEncyclopediaModal,
        closeEncyclopediaModal,
        renderHistory,
        preparePrintMedicalRecord,
        preparePrintMemberSummaryReport,
        preparePrintBatchReport,
        appendChatMessage,
        showChatTypingIndicator,
        removeChatTypingIndicator,
    };
})();
