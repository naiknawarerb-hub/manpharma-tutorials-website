/* MANPHARMA Tutorials auth + admin. Security is enforced server-side by
   Supabase RLS (see schema.sql). This file only drives the UI. */
(function () {
  const status = document.getElementById("authStatus");
  const adminSection = document.getElementById("admin");
  const navAdmin = document.getElementById("navAdmin");
  const logoutBtn = document.getElementById("logoutBtn");
  const subjectSel = document.getElementById("upSubject");
  if (subjectSel && window.SITE_DATA) {
    subjectSel.innerHTML = window.SITE_DATA.subjects
      .map(s => `<option value="${s.id}">${s.name}</option>`).join("");
  }
  if (!window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) {
    status.textContent = "Login system is built and ready. It activates after the free Supabase project is connected.";
    return;
  }
  const sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  const email = () => document.getElementById("authEmail").value.trim().toLowerCase();
  const password = () => document.getElementById("authPassword").value;

  async function refresh() {
    const { data } = await sb.auth.getUser();
    const user = data && data.user;
    const isAdmin = !!user && user.email === window.ADMIN_EMAIL;
    adminSection.hidden = !isAdmin;
    navAdmin.hidden = !isAdmin;
    logoutBtn.hidden = !user;
    status.textContent = user
      ? `Logged in as ${user.email}${isAdmin ? " (Admin)" : ""}`
      : "Login to read free notes, save bookmarks and track progress.";
  }
  document.getElementById("authForm").addEventListener("submit", async e => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword({ email: email(), password: password() });
    status.textContent = error ? "Login failed. Check email/password." : "Welcome back!";
    refresh();
  });
  document.getElementById("registerBtn").addEventListener("click", async () => {
    const { error } = await sb.auth.signUp({ email: email(), password: password() });
    status.textContent = error ? error.message : "Account created. Verify your email, then login.";
  });
  document.getElementById("resetBtn").addEventListener("click", async () => {
    const { error } = await sb.auth.resetPasswordForEmail(email());
    status.textContent = error ? error.message : "Password reset link sent to your email.";
  });
  logoutBtn.addEventListener("click", async () => { await sb.auth.signOut(); refresh(); });

  document.getElementById("uploadForm").addEventListener("submit", async e => {
    e.preventDefault();
    const out = document.getElementById("adminStatus");
    const file = document.getElementById("upFile").files[0];
    if (!file || file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      out.textContent = "Only PDF files are allowed."; return;
    }
    if (file.size > 20 * 1024 * 1024) { out.textContent = "File is larger than 20 MB."; return; }
    const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    if (String.fromCharCode(...head) !== "%PDF-") { out.textContent = "File is not a valid PDF."; return; }
    const path = `${subjectSel.value}/${Date.now()}-${crypto.randomUUID()}.pdf`;
    const up = await sb.storage.from("notes").upload(path, file, { contentType: "application/pdf" });
    if (up.error) { out.textContent = "Upload blocked: " + up.error.message; return; }
    const ins = await sb.from("chapters").insert({
      subject_id: subjectSel.value,
      number: Number(document.getElementById("upNumber").value),
      title: document.getElementById("upTitle").value.trim(),
      status: document.getElementById("upStatus").value,
      pdf_path: path
    });
    out.textContent = ins.error ? "Saved file but chapter entry failed: " + ins.error.message
                                 : "Chapter uploaded successfully.";
  });
  refresh();
})();
