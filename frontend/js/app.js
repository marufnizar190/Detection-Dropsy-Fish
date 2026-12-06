/**
 * AquaHealth 3.0 — Application Controller (app.js)
 * =================================================
 * Mengelola:
 *   - Routing Halaman Berdasarkan Peran: Welcome Gate, Tamu, Member, Admin
 *   - Autentikasi JWT (Login, Register, Logout, Restore Session)
 *   - Portal Member (Pindai AI + Rekam Medis Cloud SQLite + PDF)
 *   - Command Center Admin (Statistik, Validasi Human-in-the-Loop, Manajemen User, PDF Farm)
 *   - Deteksi CNN MobileNetV2 & Konsultasi Dokter AI AquaBot
 */

(() => {
    "use strict";

    // ── Konfigurasi Endpoint API ──────────────────────────────────────
    const API_BASE_URL = window.location.port === "8000" ? "" : "http://localhost:8000";
    const PREDICT_ENDPOINT       = `${API_BASE_URL}/api/v1/predict`;
    const CHAT_ENDPOINT          = `${API_BASE_URL}/api/v1/chat`;
    const HEALTH_ENDPOINT        = `${API_BASE_URL}/api/v1/health`;
    const AUTH_LOGIN_ENDPOINT    = `${API_BASE_URL}/api/v1/auth/login`;
    const AUTH_REGISTER_ENDPOINT = `${API_BASE_URL}/api/v1/auth/register`;
    const AUTH_ME_ENDPOINT       = `${API_BASE_URL}/api/v1/auth/me`;
    const AUTH_PROFILE_ENDPOINT  = `${API_BASE_URL}/api/v1/auth/profile`;
    const AUTH_FORGOT_ENDPOINT   = `${API_BASE_URL}/api/v1/auth/forgot-password`;
    const ADMIN_STATS_ENDPOINT   = `${API_BASE_URL}/api/v1/admin/stats`;
    const ADMIN_DETECTIONS_API   = `${API_BASE_URL}/api/v1/admin/detections`;
    const ADMIN_USERS_API        = `${API_BASE_URL}/api/v1/admin/users`;
    const ADMIN_EXPORT_ZIP_API   = `${API_BASE_URL}/api/v1/admin/dataset/export-zip`;
    const ADMIN_EXPORT_CSV_API   = `${API_BASE_URL}/api/v1/admin/detections/export-csv`;
    const USER_HISTORY_ENDPOINT  = `${API_BASE_URL}/api/v1/user/history`;

    const MAX_FILE_SIZE       = 10 * 1024 * 1024;
    const ALLOWED_TYPES       = new Set(["image/jpeg", "image/png", "image/webp"]);
    const STORAGE_KEY_TOKEN   = "aquahealth_auth_token";
    const STORAGE_KEY_HISTORY = "aquahealth_detection_history";
    const MAX_HISTORY_RECORDS = 30;


    // ── State Aplikasi ────────────────────────────────────────────────
    let selectedFile = null;
    let latestDetectionResult = null;
    let chatConversationHistory = [];
    let currentUser = null;

    // Cache data Member & Admin
    let memberCloudRecords = [];
    let adminCacheStats = null;
    let adminCacheDetections = [];
    let adminCacheUsers = [];
    let adminValidationFilter = "all";


    // ── Inisialisasi ──────────────────────────────────────────────────

    async function init() {
        bindWelcomeGateEvents();
        bindAuthEvents();
        bindMemberPortalEvents();
        bindAdminPortalEvents();
        bindUploadEvents();
        bindActionEvents();
        bindDragAndDrop();
        bindGuestModalEvents();
        bindChatEvents();
        bindPrintEvents();

        await restoreUserSession();
        checkBackendHealth();
    }


    // ── Sesi & Routing Peran ──────────────────────────────────────────

    function getToken() { return localStorage.getItem(STORAGE_KEY_TOKEN); }
    function setToken(token) {
        if (token) localStorage.setItem(STORAGE_KEY_TOKEN, token);
        else localStorage.removeItem(STORAGE_KEY_TOKEN);
    }

    async function restoreUserSession() {
        const token = getToken();
        if (!token) {
            currentUser = null;
            renderNavAuth();
            UI.showWelcomeGate();
            return;
        }

        try {
            const res = await fetch(AUTH_ME_ENDPOINT, {
                cache: "no-store",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                currentUser = await res.json();
                renderNavAuth();
                routeByRole(true);
                return;
            }
        } catch (e) {
            console.warn("Gagal merestorasi sesi:", e);
        }

        setToken(null);
        currentUser = null;
        renderNavAuth();
        UI.showWelcomeGate();
    }

    function routeByRole(immediate = false) {
        if (!currentUser) {
            UI.enterAppShell(immediate);
            UI.switchToGuestView();
            return;
        }

        if (currentUser.role === "admin") {
            UI.enterAppShell(immediate);
            UI.switchToAdminView(currentUser);
            loadAdminAllData();
        } else {
            UI.enterAppShell(immediate);
            UI.switchToMemberView(currentUser);
            loadMemberCloudRecords();
        }
    }

    function renderNavAuth() {
        UI.updateNavAuth(currentUser, {
            onLogin: () => UI.openAuthModal("login"),
            onRegister: () => UI.openAuthModal("register"),
            onLogout: () => handleLogout(),
            onAdmin: () => {
                UI.switchToAdminView(currentUser);
                loadAdminAllData();
            },
        });
    }

    function clearSessionState() {
        memberCloudRecords = [];
        adminCacheStats = null;
        adminCacheDetections = [];
        adminCacheUsers = [];
        adminValidationFilter = "all";

        // Reset input pencarian & filter
        if (UI.els.memberSearchInput()) UI.els.memberSearchInput().value = "";
        if (UI.els.memberSeverityFilter()) UI.els.memberSeverityFilter().value = "all";
        if (UI.els.adminSearchInput()) UI.els.adminSearchInput().value = "";
        if (UI.els.adminSeverityFilter()) UI.els.adminSeverityFilter().value = "all";

        // Bersihkan tabel rekam medis & hasil diagnosa sebelumnya di layar
        UI.renderMemberCloudRecords([], handleDeleteMemberHistory, "", "all");
        resetToStart();

        // Reset riwayat obrolan AquaBot di DOM
        const chatBox = UI.els.chatMessages();
        if (chatBox) {
            chatBox.innerHTML = `
                <div class="chat-bubble-bot">
                    <p class="font-bold text-ocean-700 text-xs mb-1">AquaBot &middot; Asisten Spesialis Ikan</p>
                    <p>Halo! Hasil diagnosa citra ikan Anda sudah tersinkronisasi dengan saya. Ada yang ingin Anda tanyakan seputar takaran obat, penggantian air, atau penanganan karantina?</p>
                </div>
            `;
        }

        try { localStorage.removeItem(STORAGE_KEY_HISTORY); } catch {}
    }

    function handleLogout() {
        setToken(null);
        currentUser = null;
        clearSessionState();
        renderNavAuth();
        UI.showToast("Anda telah berhasil keluar dari akun.", "info");
        UI.showWelcomeGate();
    }


    // ── Welcome Gate & Brand Home Events ──────────────────────────────

    function bindWelcomeGateEvents() {
        const { btnGateGuest, btnGateMember, btnGateAdmin, btnBrandHome, btnGuestUpgrade } = UI.els;

        btnGateGuest()?.addEventListener("click", () => {
            UI.switchToGuestView();
            UI.showToast("Selamat datang! Anda masuk dalam Mode Tamu (Publik).", "info");
        });

        btnGateMember()?.addEventListener("click", () => {
            if (currentUser && currentUser.role === "user") {
                routeByRole();
            } else {
                UI.openAuthModal("login", "member");
            }
        });

        btnGateAdmin()?.addEventListener("click", () => {
            if (currentUser && currentUser.role === "admin") {
                routeByRole();
            } else {
                UI.openAuthModal("login", "admin");
                UI.els.loginEmail().value = "";
                UI.els.loginPassword().value = "";
                UI.els.loginEmail().focus();
            }
        });

        btnGuestUpgrade()?.addEventListener("click", () => UI.openAuthModal("register", "member"));

        btnBrandHome()?.addEventListener("click", () => {
            if (!currentUser) {
                UI.showWelcomeGate();
            } else if (currentUser.role === "admin") {
                UI.switchToAdminView(currentUser);
                loadAdminAllData();
            } else {
                UI.switchToMemberView(currentUser);
            }
        });
    }


    // ── Autentikasi (Login & Register) ────────────────────────────────

    function bindAuthEvents() {
        const {
            btnCloseAuth, authModal, tabAuthLogin, tabAuthRegister,
            formLogin, formRegister, loginEmail, loginPassword,
            regName, regEmail, regPhone, regPassword,
            btnRegModeEmail, btnRegModePhone, btnDemoAdmin, btnDemoMember
        } = UI.els;

        btnCloseAuth()?.addEventListener("click", () => UI.closeAuthModal());
        authModal()?.addEventListener("click", (e) => {
            if (e.target === authModal()) UI.closeAuthModal();
        });

        tabAuthLogin()?.addEventListener("click", () => UI.switchAuthTab("login"));
        tabAuthRegister()?.addEventListener("click", () => UI.switchAuthTab("register"));
        btnRegModeEmail()?.addEventListener("click", () => UI.switchRegisterMode("email"));
        btnRegModePhone()?.addEventListener("click", () => UI.switchRegisterMode("phone"));

        btnDemoAdmin()?.addEventListener("click", () => {
            UI.switchAuthTab("login");
            loginEmail().value = "admin@aquahealth.id";
            loginPassword().value = "admin123";
        });

        btnDemoMember()?.addEventListener("click", () => {
            UI.switchAuthTab("login");
            loginEmail().value = "user@aquahealth.id";
            loginPassword().value = "user123";
        });

        // Submit Login
        formLogin()?.addEventListener("submit", async (e) => {
            e.preventDefault();
            UI.clearAuthAlert();

            try {
                const res = await fetch(AUTH_LOGIN_ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        identifier: loginEmail().value.trim(),
                        password: loginPassword().value
                    })
                });
                const data = await res.json();
                if (!res.ok) {
                    UI.showAuthAlert(data.detail || "Email/No. Telepon atau password salah.", true);
                    return;
                }

                clearSessionState();
                setToken(data.access_token);
                currentUser = data.user;
                renderNavAuth();
                UI.closeAuthModal();
                formLogin().reset();

                UI.showToast(
                    currentUser.role === "admin"
                        ? `Selamat datang di Admin Command Center, ${currentUser.name}!`
                        : `Selamat datang di Portal Member, ${currentUser.name}!`,
                    "success"
                );
                routeByRole();
            } catch (err) {
                UI.showAuthAlert(`Gagal terhubung ke server: ${err.message}`, true);
            }
        });

        // Submit Register
        formRegister()?.addEventListener("submit", async (e) => {
            e.preventDefault();
            UI.clearAuthAlert();

            try {
                const res = await fetch(AUTH_REGISTER_ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: regName().value.trim(),
                        email: regEmail()?.value.trim() || null,
                        phone: regPhone()?.value.trim() || null,
                        password: regPassword().value
                    })
                });
                const data = await res.json();
                if (!res.ok) {
                    UI.showAuthAlert(data.detail || "Pendaftaran gagal.", true);
                    return;
                }

                clearSessionState();
                setToken(data.access_token);
                currentUser = data.user;
                renderNavAuth();
                UI.closeAuthModal();
                formRegister().reset();
                UI.switchRegisterMode("email");

                UI.showToast(`Akun Member berhasil dibuat! Selamat datang, ${currentUser.name}.`, "success");
                routeByRole();
            } catch (err) {
                UI.showAuthAlert(`Gagal terhubung ke server: ${err.message}`, true);
            }
        });

        // Lupa Kata Sandi (Forgot Password)
        UI.els.btnOpenForgot()?.addEventListener("click", () => UI.switchAuthTab("forgot"));
        UI.els.btnBackToLogin()?.addEventListener("click", () => UI.switchAuthTab("login"));

        UI.els.formForgot()?.addEventListener("submit", async (e) => {
            e.preventDefault();
            UI.clearAuthAlert();

            try {
                const res = await fetch(AUTH_FORGOT_ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        identifier: UI.els.forgotEmail().value.trim(),
                        name: UI.els.forgotName().value.trim(),
                        new_password: UI.els.forgotNewPassword().value
                    })
                });
                const data = await res.json();
                if (!res.ok) {
                    UI.showAuthAlert(data.detail || "Gagal mereset kata sandi.", true);
                    return;
                }

                const resetEmail = UI.els.forgotEmail().value.trim();
                UI.els.formForgot().reset();
                UI.switchAuthTab("login");
                UI.els.loginEmail().value = resetEmail;
                UI.showAuthAlert(data.message || "Kata sandi berhasil direset! Silakan masuk.", false);
                UI.showToast("Kata sandi berhasil direset!", "success");
            } catch (err) {
                UI.showAuthAlert(`Gagal terhubung ke server: ${err.message}`, true);
            }
        });
    }


    // ── Portal Member Events, Cloud History & Pengaturan Akun ─────────

    function bindMemberPortalEvents() {
        const {
            memberTabScanner, memberTabRecords, memberTabWiki, memberTabSettings,
            btnRefreshMemberRecords, resTabTreatment, resTabChat,
            formProfileInfo, profileName, profileEmail, profilePhone,
            formProfilePassword, profileCurrPass, profileNewPass
        } = UI.els;

        memberTabScanner()?.addEventListener("click", () => UI.switchMemberTab("scanner"));
        memberTabRecords()?.addEventListener("click", () => {
            UI.switchMemberTab("records");
            loadMemberCloudRecords();
        });
        memberTabWiki()?.addEventListener("click", () => UI.switchMemberTab("wiki"));
        memberTabSettings()?.addEventListener("click", () => {
            UI.switchMemberTab("settings");
            if (currentUser) {
                if (profileName()) profileName().value = currentUser.name || "";
                if (profileEmail()) profileEmail().value = currentUser.email || "";
                if (profilePhone()) profilePhone().value = currentUser.phone || "";
            }
        });

        btnRefreshMemberRecords()?.addEventListener("click", () => {
            loadMemberCloudRecords();
            UI.showToast("Rekam medis Cloud diperbarui.", "info");
        });

        // Results Sub-Tabs (Treatment vs AquaBot Chat)
        resTabTreatment()?.addEventListener("click", () => UI.switchResultsTab("treatment"));
        resTabChat()?.addEventListener("click", () => UI.switchResultsTab("chat"));

        // Submit Ubah Nama, Email & No. Telepon
        formProfileInfo()?.addEventListener("submit", async (e) => {
            e.preventDefault();
            await submitProfileUpdate({
                name: profileName().value.trim(),
                email: profileEmail()?.value.trim() || "",
                phone: profilePhone()?.value.trim() || ""
            });
        });

        // Submit Ganti Kata Sandi
        formProfilePassword()?.addEventListener("submit", async (e) => {
            e.preventDefault();
            const ok = await submitProfileUpdate({
                current_password: profileCurrPass().value,
                new_password: profileNewPass().value
            });
            if (ok) formProfilePassword().reset();
        });

        // Search & Filter Rekam Medis Member
        UI.els.memberSearchInput()?.addEventListener("input", () => renderFilteredMemberRecords());
        UI.els.memberSeverityFilter()?.addEventListener("change", () => renderFilteredMemberRecords());
    }

    function renderFilteredMemberRecords() {
        const q = UI.els.memberSearchInput()?.value || "";
        const sev = UI.els.memberSeverityFilter()?.value || "all";
        UI.renderMemberCloudRecords(memberCloudRecords, handleDeleteMemberHistory, q, sev);
    }

    async function handleDeleteMemberHistory(record) {
        if (!confirm(`Hapus riwayat #AH-${record.id} (${record.image_filename || 'foto ikan'}) dari rekam medis Anda?`)) return;
        const token = getToken();
        if (!token) return;
        try {
            const res = await fetch(`${USER_HISTORY_ENDPOINT}/${record.id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                UI.showToast(data.message || "Riwayat berhasil dihapus.", "success");
                await loadMemberCloudRecords();
            } else {
                UI.showToast(data.detail || "Gagal menghapus riwayat.", "error");
            }
        } catch (err) {
            UI.showToast(`Kesalahan jaringan: ${err.message}`, "error");
        }
    }

    async function submitProfileUpdate(payload) {
        const token = getToken();
        if (!token) return false;
        try {
            const res = await fetch(AUTH_PROFILE_ENDPOINT, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) {
                UI.showToast(data.detail || "Gagal memperbarui profil.", "error");
                return false;
            }
            setToken(data.access_token);
            currentUser = data.user;
            renderNavAuth();
            if (UI.els.memberGreetingName()) UI.els.memberGreetingName().textContent = currentUser.name;
            UI.showToast(data.message || "Profil akun berhasil diperbarui!", "success");
            return true;
        } catch (err) {
            UI.showToast(`Kesalahan jaringan: ${err.message}`, "error");
            return false;
        }
    }

    async function loadMemberCloudRecords() {
        const token = getToken();
        if (!token || !currentUser) {
            memberCloudRecords = [];
            renderFilteredMemberRecords();
            return [];
        }

        try {
            const res = await fetch(USER_HISTORY_ENDPOINT, {
                cache: "no-store",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const payload = await res.json();
                memberCloudRecords = payload.data || [];
                renderFilteredMemberRecords();
                return memberCloudRecords;
            }
        } catch (err) {
            console.error("Gagal memuat rekam medis member:", err);
        }
        memberCloudRecords = [];
        renderFilteredMemberRecords();
        return [];
    }


    // ── Admin Command Center Events, Dataset ZIP & Full User CRUD ─────

    function bindAdminPortalEvents() {
        const {
            adminNavOverview, adminNavValidations, adminNavUsers, adminNavReports,
            btnAdminTryScanner, btnBackToAdmin,
            btnAdminRefresh, btnGotoAllValidations,
            btnExportZipAll, btnExportZipValid, btnAdminAddUser,
            correctionModal, btnCloseCorrection, btnCancelCorrection, formCorrection,
            correctionRecordId, correctionSeverity, correctionNotes,
            adminUserModal, btnCloseAdminUser, btnCancelAdminUser, formAdminUser,
            adminUserId, adminUserName, adminUserEmail, adminUserPhone, adminUserRole, adminUserPassword,
            imageLightboxModal, btnCloseLightbox
        } = UI.els;

        adminNavOverview()?.addEventListener("click", () => { UI.switchAdminTab("overview"); loadAdminAllData(); });
        adminNavValidations()?.addEventListener("click", () => { UI.switchAdminTab("validations"); loadAdminAllData(); });
        adminNavUsers()?.addEventListener("click", () => { UI.switchAdminTab("users"); loadAdminAllData(); });
        adminNavReports()?.addEventListener("click", () => { UI.switchAdminTab("reports"); loadAdminAllData(); });

        btnGotoAllValidations()?.addEventListener("click", () => UI.switchAdminTab("validations"));
        btnAdminRefresh()?.addEventListener("click", async () => {
            await loadAdminAllData();
            UI.showToast("Data statistik & database diperbarui.", "success");
        });

        btnAdminTryScanner()?.addEventListener("click", () => UI.switchAdminToScannerTest(currentUser));
        btnBackToAdmin()?.addEventListener("click", () => { UI.switchToAdminView(currentUser); loadAdminAllData(); });

        // Dataset ZIP & CSV Export
        btnExportZipAll()?.addEventListener("click", () => downloadDatasetZip(false));
        btnExportZipValid()?.addEventListener("click", () => downloadDatasetZip(true));
        UI.els.btnAdminExportCsv()?.addEventListener("click", () => downloadAdminCsv());

        // Search & Filter Stadium in Admin Log tab
        UI.els.adminSearchInput()?.addEventListener("input", () => renderAdminValidationsTable());
        UI.els.adminSeverityFilter()?.addEventListener("change", () => renderAdminValidationsTable());

        // Filter buttons in Validations tab
        document.querySelectorAll(".admin-filter-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                adminValidationFilter = btn.getAttribute("data-filter") || "all";
                document.querySelectorAll(".admin-filter-btn").forEach(b => {
                    const active = b === btn;
                    b.classList.toggle("bg-white", active);
                    b.classList.toggle("text-slate-900", active);
                    b.classList.toggle("shadow-2xs", active);
                    b.classList.toggle("text-slate-500", !active);
                });
                renderAdminValidationsTable();
            });
        });

        // Correction Modal Events
        btnCloseCorrection()?.addEventListener("click", () => UI.closeCorrectionModal());
        btnCancelCorrection()?.addEventListener("click", () => UI.closeCorrectionModal());
        correctionModal()?.addEventListener("click", (e) => { if (e.target === correctionModal()) UI.closeCorrectionModal(); });

        formCorrection()?.addEventListener("submit", async (e) => {
            e.preventDefault();
            await submitValidation(correctionRecordId().value, false, correctionSeverity().value, correctionNotes().value.trim());
            UI.closeCorrectionModal();
        });

        UI.els.btnModalAgreeAi()?.addEventListener("click", async () => {
            const id = correctionRecordId().value;
            if (!id) return;
            const note = correctionNotes().value.trim() || "Hasil diagnosa AI disetujui oleh pakar.";
            await submitValidation(id, true, null, note);
            UI.closeCorrectionModal();
        });

        // Admin User CRUD Modal Events
        btnAdminAddUser()?.addEventListener("click", () => UI.openAdminUserModal(null));
        btnCloseAdminUser()?.addEventListener("click", () => UI.closeAdminUserModal());
        btnCancelAdminUser()?.addEventListener("click", () => UI.closeAdminUserModal());
        adminUserModal()?.addEventListener("click", (e) => { if (e.target === adminUserModal()) UI.closeAdminUserModal(); });

        formAdminUser()?.addEventListener("submit", async (e) => {
            e.preventDefault();
            const uid = adminUserId().value;
            const name = adminUserName().value.trim();
            const email = adminUserEmail().value.trim();
            const phone = adminUserPhone()?.value.trim() || "";
            const role = adminUserRole().value;
            const password = adminUserPassword().value;

            if (!email && !phone) {
                UI.showToast("Harap isi minimal Email atau Nomor Telepon.", "error");
                return;
            }

            const token = getToken();
            if (!token) return;

            try {
                let res;
                if (!uid) {
                    // Create User
                    res = await fetch(ADMIN_USERS_API, {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                        body: JSON.stringify({
                            name,
                            email: email || null,
                            phone: phone || null,
                            role,
                            password
                        })
                    });
                } else {
                    // Update User / Reset Password
                    const body = { name, email, phone, role };
                    if (password) body.new_password = password;
                    res = await fetch(`${ADMIN_USERS_API}/${uid}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                        body: JSON.stringify(body)
                    });
                }

                const data = await res.json();
                if (!res.ok) {
                    UI.showToast(data.detail || "Gagal menyimpan akun pengguna.", "error");
                    return;
                }

                UI.closeAdminUserModal();
                UI.showToast(data.message || "Data akun berhasil disimpan!", "success");
                await loadAdminAllData();
            } catch (err) {
                UI.showToast(`Kesalahan jaringan: ${err.message}`, "error");
            }
        });

        // Lightbox Preview Close Events
        btnCloseLightbox()?.addEventListener("click", () => UI.closeImageLightbox());
        imageLightboxModal()?.addEventListener("click", (e) => { if (e.target === imageLightboxModal()) UI.closeImageLightbox(); });
    }

    async function downloadAuthenticatedFile(url, fallbackFilename, loadingMsg, successMsg) {
        const token = getToken();
        if (!token) return;
        UI.showToast(loadingMsg, "info");
        try {
            const res = await fetch(url, { headers: { "Authorization": `Bearer ${token}` } });
            if (!res.ok) {
                let msg = "Gagal mengunduh berkas.";
                try { msg = (await res.json()).detail || msg; } catch {}
                UI.showToast(msg, "error");
                return;
            }
            const blob = await res.blob();
            const objUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = objUrl;
            a.download = fallbackFilename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(objUrl);
            UI.showToast(successMsg, "success");
        } catch (err) {
            UI.showToast(`Gagal mengunduh berkas: ${err.message}`, "error");
        }
    }

    function downloadDatasetZip(validatedOnly) {
        downloadAuthenticatedFile(
            `${ADMIN_EXPORT_ZIP_API}?validated_only=${validatedOnly}`,
            `aquahealth_dataset_${validatedOnly ? 'terkurasi' : 'semua'}.zip`,
            "Menyiapkan paket dataset ZIP untuk pelatihan AI...",
            "Dataset ZIP siap! Folder sudah dikelompokkan per kelas untuk Google Colab."
        );
    }

    function downloadAdminCsv() {
        downloadAuthenticatedFile(
            ADMIN_EXPORT_CSV_API,
            `aquahealth_rekap_pemeriksaan.csv`,
            "Menyiapkan berkas CSV untuk Microsoft Excel...",
            "Rekap CSV berhasil diunduh! Siap dibuka di Excel."
        );
    }

    async function loadAdminAllData() {
        const token = getToken();
        if (!token || !currentUser || currentUser.role !== "admin") return;

        try {
            const headers = { "Authorization": `Bearer ${token}` };
            const [statsRes, detRes, usersRes] = await Promise.all([
                fetch(ADMIN_STATS_ENDPOINT, { cache: "no-store", headers }),
                fetch(ADMIN_DETECTIONS_API, { cache: "no-store", headers }),
                fetch(ADMIN_USERS_API, { cache: "no-store", headers })
            ]);

            if (statsRes.ok) adminCacheStats = (await statsRes.json()).stats;
            if (detRes.ok) adminCacheDetections = (await detRes.json()).data || [];
            if (usersRes.ok) adminCacheUsers = (await usersRes.json()).data || [];

            UI.renderAdminOverview(adminCacheStats, adminCacheDetections);
            renderAdminValidationsTable();
            UI.renderAdminUsers(adminCacheUsers, currentUser.id, {
                onEditUser: (u) => UI.openAdminUserModal(u),
                onDeleteUser: (u) => handleDeleteUser(u),
            });
        } catch (err) {
            console.error("Gagal memuat data admin:", err);
            UI.showToast("Gagal memuat data dashboard admin.", "error");
        }
    }

    function renderAdminValidationsTable() {
        const q = UI.els.adminSearchInput()?.value || "";
        const sev = UI.els.adminSeverityFilter()?.value || "all";
        UI.renderAdminValidations(adminCacheDetections, adminValidationFilter, {
            onAgree: (id) => submitValidation(id, true, null, "Hasil diagnosa AI disetujui oleh pakar."),
            onOpenCorrection: (record) => UI.openCorrectionModal(record),
            onDeleteDetection: (record) => handleDeleteDetection(record),
        }, q, sev);
    }

    async function handleDeleteDetection(record) {
        if (!confirm(`Hapus rekaman #${record.id} (${record.image_filename || 'foto'}) beserta arsip fotonya secara permanen?`)) return;
        const token = getToken();
        if (!token) return;
        try {
            const res = await fetch(`${ADMIN_DETECTIONS_API}/${record.id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                UI.showToast(data.message || "Rekaman berhasil dihapus.", "success");
                await loadAdminAllData();
            } else {
                UI.showToast(data.detail || "Gagal menghapus rekaman.", "error");
            }
        } catch (err) {
            UI.showToast(`Kesalahan jaringan: ${err.message}`, "error");
        }
    }

    async function handleDeleteUser(user) {
        if (!confirm(`Yakin ingin menghapus akun "${user.name}" (${user.email || user.phone || "-"}) beserta seluruh riwayatnya secara permanen?`)) return;
        const token = getToken();
        if (!token) return;
        try {
            const res = await fetch(`${ADMIN_USERS_API}/${user.id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                UI.showToast(data.message || "Akun berhasil dihapus.", "success");
                await loadAdminAllData();
            } else {
                UI.showToast(data.detail || "Gagal menghapus pengguna.", "error");
            }
        } catch (err) {
            UI.showToast(`Kesalahan jaringan: ${err.message}`, "error");
        }
    }

    async function submitValidation(id, isAgreed, correctedSeverity, notes) {
        const token = getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_BASE_URL}/api/v1/admin/detections/${id}/validate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    is_agreed: isAgreed,
                    corrected_severity: correctedSeverity,
                    expert_notes: notes
                })
            });

            if (res.ok) {
                UI.showToast(
                    isAgreed ? `Foto #${id} ditandai layak untuk dataset AI.` : `Label dataset foto #${id} dikoreksi menjadi ${correctedSeverity}.`,
                    "success"
                );
                await loadAdminAllData();
            } else {
                UI.showToast("Gagal menyimpan kurasi dataset.", "error");
            }
        } catch (err) {
            UI.showToast(`Kesalahan jaringan: ${err.message}`, "error");
        }
    }


    // ── Guest Modals & Print Events ───────────────────────────────────

    function bindGuestModalEvents() {
        const { btnOpenEncyclopedia, btnCloseEncyclopedia, encyclopediaModal } = UI.els;

        // Bersihkan sisa riwayat lokal lama agar Mode Tamu 100% bebas bentrok
        try { localStorage.removeItem(STORAGE_KEY_HISTORY); } catch {}

        btnOpenEncyclopedia()?.addEventListener("click", () => UI.openEncyclopediaModal());
        btnCloseEncyclopedia()?.addEventListener("click", () => UI.closeEncyclopediaModal());
        encyclopediaModal()?.addEventListener("click", (e) => { if (e.target === encyclopediaModal()) UI.closeEncyclopediaModal(); });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                UI.closeEncyclopediaModal();
                UI.closeAuthModal();
                UI.closeCorrectionModal();
                UI.closeAdminUserModal();
                UI.closeImageLightbox();
            }
        });
    }

    function bindPrintEvents() {
        const { btnPrintMedicalRecord, btnMemberPrintSummary, btnAdminPrintBatch } = UI.els;

        // Cetak PDF dari Results Bar (Member -> Rekapitulasi Keseluruhan, Guest -> Hasil Cek)
        btnPrintMedicalRecord()?.addEventListener("click", async () => {
            if (currentUser && currentUser.role === "user") {
                const records = await loadMemberCloudRecords();
                if (!records || records.length === 0) {
                    UI.showToast("Belum ada riwayat pemeriksaan untuk direkap.", "error");
                    return;
                }
                UI.preparePrintMemberSummaryReport(records, currentUser);
                return;
            }
            if (!latestDetectionResult) {
                UI.showToast("Belum ada hasil diagnosa untuk dicetak.", "error");
                return;
            }
            UI.preparePrintMedicalRecord(latestDetectionResult, currentUser);
        });

        // Cetak Rekapitulasi PDF Keseluruhan di Tab Rekam Medis Member
        btnMemberPrintSummary()?.addEventListener("click", async () => {
            const records = await loadMemberCloudRecords();
            if (!records || records.length === 0) {
                UI.showToast("Belum ada riwayat pemeriksaan di akun Anda untuk dicetak.", "error");
                return;
            }
            UI.preparePrintMemberSummaryReport(records, currentUser);
        });

        // Cetak Laporan Rekapitulasi Farm (Admin)
        btnAdminPrintBatch()?.addEventListener("click", () => {
            if (!adminCacheStats) {
                UI.showToast("Memuat data laporan farm terlebih dahulu...", "info");
                return;
            }
            UI.preparePrintBatchReport(adminCacheStats, adminCacheDetections, currentUser);
        });
    }


    // ── Pembuat Pratinjau Thumbnail ───────────────────────────────────

    function createThumbnail(file, maxDimension = 120) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement("canvas");
                    let w = img.width, h = img.height;
                    if (w > h && w > maxDimension) { h = Math.round((h * maxDimension) / w); w = maxDimension; }
                    else if (h >= w && h > maxDimension) { w = Math.round((w * maxDimension) / h); h = maxDimension; }
                    canvas.width = w; canvas.height = h;
                    canvas.getContext("2d").drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL("image/jpeg", 0.65));
                };
                img.onerror = () => resolve("");
                img.src = e.target.result;
            };
            reader.onerror = () => resolve("");
            reader.readAsDataURL(file);
        });
    }


    // ── Upload & AI Prediction ────────────────────────────────────────

    function bindUploadEvents() {
        const { dropZone, btnBrowse, fileInput, cameraInput } = UI.els;

        dropZone()?.addEventListener("click", (e) => {
            if (e.target.closest("#action-buttons")) return;
            fileInput().click();
        });
        btnBrowse()?.addEventListener("click", (e) => {
            e.stopPropagation();
            fileInput().click();
        });
        fileInput()?.addEventListener("change", (e) => {
            if (e.target.files[0]) handleFileSelection(e.target.files[0]);
        });
        cameraInput()?.addEventListener("change", (e) => {
            if (e.target.files[0]) handleFileSelection(e.target.files[0]);
        });
    }

    function bindDragAndDrop() {
        const { dropZone } = UI.els;
        if (!dropZone()) return;

        ["dragenter", "dragover"].forEach(evt => dropZone().addEventListener(evt, (e) => {
            e.preventDefault(); e.stopPropagation(); UI.setDragOver(true);
        }));
        ["dragleave", "drop"].forEach(evt => dropZone().addEventListener(evt, (e) => {
            e.preventDefault(); e.stopPropagation(); UI.setDragOver(false);
        }));
        dropZone().addEventListener("drop", (e) => {
            if (e.dataTransfer?.files?.[0]) handleFileSelection(e.dataTransfer.files[0]);
        });
    }

    function bindActionEvents() {
        const { btnAnalyze, btnReset, btnRetry, btnNewAnalysis } = UI.els;
        btnAnalyze()?.addEventListener("click", () => { if (selectedFile) analyzeImage(selectedFile); });
        btnReset()?.addEventListener("click", () => { selectedFile = null; UI.resetUpload(); });
        btnRetry()?.addEventListener("click", () => { if (selectedFile) analyzeImage(selectedFile); else resetToStart(); });
        btnNewAnalysis()?.addEventListener("click", () => resetToStart());
    }

    function handleFileSelection(file) {
        if (!ALLOWED_TYPES.has(file.type)) {
            UI.showError(`Format file "${file.type}" tidak didukung. Harap unggah JPEG, PNG, atau WEBP.`);
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            UI.showError(`Ukuran file terlalu besar (${(file.size / 1024 / 1024).toFixed(1)} MB). Maksimum 10 MB.`);
            return;
        }
        selectedFile = file;
        UI.showUpload();
        UI.showImagePreview(file);
    }

    async function analyzeImage(file) {
        UI.showLoading();
        try {
            const formData = new FormData();
            formData.append("file", file);

            const headers = {};
            const token = getToken();
            if (token) headers["Authorization"] = `Bearer ${token}`;

            const res = await fetch(PREDICT_ENDPOINT, { method: "POST", headers, body: formData });
            if (!res.ok) {
                let msg = `Kesalahan server (${res.status})`;
                try { msg = (await res.json()).detail || msg; } catch {}
                UI.showError(msg);
                return;
            }

            const data = await res.json();
            if (data.success) {
                latestDetectionResult = data;
                chatConversationHistory = [];

                const thumb = await createThumbnail(file, 360);
                const previewSrc = (UI.els.imagePreview() && UI.els.imagePreview().src) || thumb;
                UI.renderResults(data, currentUser, previewSrc, file.name);
                UI.showToast(`Diagnosa selesai: ${data.severity_level} (${data.confidence_score.toFixed(1)}%)`, "success");

                if (currentUser && currentUser.role === "user") {
                    loadMemberCloudRecords();
                }
            } else {
                UI.showError(data.detail || "Analisis gagal.");
            }
        } catch (err) {
            UI.showError(`Terjadi kesalahan koneksi: ${err.message}`);
        }
    }

    function resetToStart() {
        selectedFile = null;
        latestDetectionResult = null;
        chatConversationHistory = [];
        UI.resetUpload();
        UI.showUpload();
    }


    // ── Chatbot AquaBot ───────────────────────────────────────────────

    function bindChatEvents() {
        const { chatForm, chatInput, quickPrompts } = UI.els;
        chatForm()?.addEventListener("submit", (e) => {
            e.preventDefault();
            const msg = chatInput().value.trim();
            if (msg) { sendMessageToAquaBot(msg); chatInput().value = ""; }
        });
        quickPrompts()?.addEventListener("click", (e) => {
            const btn = e.target.closest(".quick-btn");
            if (btn) sendMessageToAquaBot(btn.textContent.trim());
        });
    }

    async function sendMessageToAquaBot(userText) {
        UI.appendChatMessage("user", userText);
        UI.showChatTypingIndicator();
        try {
            const detectionContext = latestDetectionResult ? {
                severity_level: latestDetectionResult.severity_level,
                confidence_score: latestDetectionResult.confidence_score,
                summary: latestDetectionResult.condition?.summary || "",
                treatment_steps: latestDetectionResult.recommendations?.treatment_steps || []
            } : null;

            const res = await fetch(CHAT_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userText,
                    detection_context: detectionContext,
                    chat_history: chatConversationHistory
                })
            });
            UI.removeChatTypingIndicator();

            if (res.ok) {
                const data = await res.json();
                UI.appendChatMessage("assistant", data.reply);
                chatConversationHistory.push({ role: "user", content: userText });
                chatConversationHistory.push({ role: "assistant", content: data.reply });
            } else {
                UI.appendChatMessage("assistant", "Maaf, terjadi gangguan pada layanan AquaBot.");
            }
        } catch (err) {
            UI.removeChatTypingIndicator();
            UI.appendChatMessage("assistant", `Kesalahan koneksi: ${err.message}`);
        }
    }

    async function checkBackendHealth() {
        try {
            const res = await fetch(HEALTH_ENDPOINT);
            if (res.ok) console.log("AquaHealth 3.0 API & SQLite: Connected.");
        } catch {
            console.warn("Backend AquaHealth belum aktif.");
        }
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
