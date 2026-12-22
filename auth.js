/* MANPHARMA Tutorials auth + admin. Security is enforced server-side by
   Supabase RLS (see schema.sql). This file only drives the UI.
   Every action shows a clear visible message — never silent. */
(function () {
  const status = document.getElementById("authStatus");
  const msg = document.getElementById("authMsg");
  const adminSection = document.getElementById("admin");
  const navAdmin = document.getElementById("navAdmin");
  const logoutBtn = document.getElementById("logoutBtn");
  const subjectSel = document.getElementById("upSubject");
  const SITE = "https://manpharmatutorials.online";
  // Course / Year / Semester / Subject (future-proof upload taxonomy)
  const courseSel = document.getElementById("upCourse");
  const yearSel = document.getElementById("upYear");
  const semSel = document.getElementById("upSemester");
  const SUBJECTS = {
    "D.Pharm|1": (window.SITE_DATA ? window.SITE_DATA.subjects.map(s => [s.id, s.name]) : []),
    "D.Pharm|2": [["pharmacology","Pharmacology"],["community-pharmacy","Community Pharmacy and Management"],["biochemistry-clinical-pathology","Biochemistry and Clinical Pathology"],["pharmacotherapeutics","Pharmacotherapeutics"],["hospital-clinical-pharmacy","Hospital and Clinical Pharmacy"],["pharmacy-law-ethics","Pharmacy Law and Ethics"]],
    "B.Pharm|1": [["pharmaceutical-chemistry-bpharm","Pharmaceutical Chemistry"],["pharmaceutics-bpharm","Pharmaceutics"],["pharmaceutical-analysis","Pharmaceutical Analysis"],["human-anatomy-physiology-bpharm","Human Anatomy and Physiology"]],
    "B.Pharm|2": [["pharmacology-bpharm","Pharmacology"],["pharmacognosy-bpharm","Pharmacognosy"],["pharmaceutical-microbiology","Pharmaceutical Microbiology"],["physical-pharmaceutics","Physical Pharmaceutics"]],
    "B.Pharm|3": [["pharmacology-advanced","Pharmacology (Advanced)"],["medicinal-chemistry","Medicinal Chemistry"],["pharmaceutical-jurisprudence","Pharmaceutical Jurisprudence"],["herbal-drug-technology","Herbal Drug Technology"]],
    "B.Pharm|4": [["pharmacology-clinical","Clinical Pharmacology"],["pharmaceutical-biotechnology","Pharmaceutical Biotechnology"],["quality-assurance","Quality Assurance"],["pharmacy-practice","Pharmacy Practice"]]
  };
  function fillUploadOptions() {
    if (!courseSel) return;
    const course = courseSel.value;
    const years = course === "D.Pharm" ? [1,2] : [1,2,3,4];
    const curYear = Number(yearSel.value) || 1;
    yearSel.innerHTML = years.map(y => `<option value="${y}">${y}${y===1?"st":y===2?"nd":y===3?"rd":"th"} Year</option>`).join("");
    yearSel.value = years.includes(curYear) ? curYear : 1;
    if (course === "D.Pharm") {
      semSel.innerHTML = `<option value="Annual">Annual</option>`;
    } else {
      const base = (Number(yearSel.value)-1)*2;
      semSel.innerHTML = [base+1, base+2].map(n => `<option value="Semester ${n}">Semester ${n}</option>`).join("");
    }
    const list = SUBJECTS[course+"|"+yearSel.value] || [];
    subjectSel.innerHTML = list.map(([id,name]) => `<option value="${id}">${name}</option>`).join("")
      + `<option value="custom">Other (type custom subject below)</option>`;
  }
  if (courseSel) { courseSel.addEventListener("change", fillUploadOptions); yearSel.addEventListener("change", fillUploadOptions); fillUploadOptions(); }
  function show(text, ok) {
    msg.hidden = false;
    msg.textContent = text;
    msg.style.cssText = "padding:12px 14px;border-radius:10px;font-weight:600;margin:10px 0;" +
      (ok ? "background:#e6f4ea;color:#14532d;border:1px solid #34a853;"
          : "background:#fdecea;color:#7f1d1d;border:1px solid #d93025;");
    msg.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) {
    show("Login system could not load. Please check your internet connection and refresh the page.", false);
    return;
  }
  const sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  const email = () => document.getElementById("authEmail").value.trim().toLowerCase();
  const password = () => document.getElementById("authPassword").value;

  function validEmail() {
    const e = email();
    if (!e) { show("Please enter your email address first.", false); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) {
      show("That email does not look correct. Please check it and try again.", false); return false;
    }
    return true;
  }
  function validPassword() {
    if (!password()) { show("Please enter a password.", false); return false; }
    if (password().length < 6) {
      show("Password is too short. Use at least 6 characters.", false); return false;
    }
    return true;
  }
  function plainError(error, action) {
    const m = (error && error.message || "").toLowerCase();
    if (m.includes("invalid login credentials"))
      return "Login failed: email or password is wrong. If you just created the account, first click the confirmation link sent to your email, then login.";
    if (m.includes("email not confirmed"))
      return "Your email is not confirmed yet. Open your inbox, click the confirmation link from MANPHARMA Tutorials, then login. Check Spam/Promotions if you cannot see it.";
    if (m.includes("already registered") || m.includes("already exists"))
      return "This email already has an account. Please use Login instead — or Forgot Password if you do not remember the password.";
    if (m.includes("rate limit") || m.includes("too many") || (error && error.status === 429))
      return "Too many emails were requested in a short time, so the email service has paused sending for a while. Please wait about one hour and try again. (Free email limit — your account is safe.)";
    if (m.includes("password"))
      return "Password problem: " + error.message + " Use at least 6 characters.";
    if (m.includes("fetch") || m.includes("network"))
      return "Network problem. Check your internet connection and try again.";
    return action + " failed: " + (error && error.message ? error.message : "unknown error") + ". Please try again.";
  }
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
    return user;
  }
  document.getElementById("authForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!validEmail() || !validPassword()) return;
    show("Logging in… please wait.", true);
    const { data, error } = await sb.auth.signInWithPassword({ email: email(), password: password() });
    if (error) { show(plainError(error, "Login"), false); return; }
    show(`Welcome back, ${data.user.email}! You are logged in.`, true);
    refresh();
  });
  document.getElementById("registerBtn").addEventListener("click", async () => {
    if (!validEmail() || !validPassword()) return;
    show("Creating your free account… please wait.", true);
    const { data, error } = await sb.auth.signUp({
      email: email(), password: password(),
      options: { emailRedirectTo: SITE }
    });
    if (error) { show(plainError(error, "Account creation"), false); return; }
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      show("This email already has an account. Please use Login instead — or Forgot Password if you do not remember the password.", false);
      return;
    }
    if (data.session) {
      show("Account created and you are logged in. Welcome to MANPHARMA Tutorials!", true);
      refresh(); return;
    }
    show("Account created! We sent a confirmation link to " + email() +
         ". Open your inbox (check Spam/Promotions too), click the link, then come back and Login.", true);
  });
  document.getElementById("resetBtn").addEventListener("click", async () => {
    if (!validEmail()) return;
    show("Sending password reset link… please wait.", true);
    const { error } = await sb.auth.resetPasswordForEmail(email(), { redirectTo: SITE });
    if (error) { show(plainError(error, "Password reset"), false); return; }
    show("If an account exists for " + email() +
         ", a password reset link has been sent to that inbox. Check Spam/Promotions too. The link can take a few minutes.", true);
  });
  logoutBtn.addEventListener("click", async () => {
    await sb.auth.signOut();
    show("You have been logged out.", true);
    refresh();
  });
  // Handle confirmation / recovery return links
  sb.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      const np = prompt("Enter your new password (at least 6 characters):");
      if (np && np.length >= 6) {
        sb.auth.updateUser({ password: np }).then(({ error }) =>
          show(error ? plainError(error, "Password update")
                     : "Password updated. You are logged in with your new password.", !error));
      } else if (np !== null) {
        show("Password was too short, so it was not changed. Use Forgot Password again with at least 6 characters.", false);
      }
    }
    if (event === "SIGNED_IN" && session) refresh();
  });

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
    const custom = document.getElementById("upSubjectCustom").value.trim();
    const subjectName = custom || subjectSel.options[subjectSel.selectedIndex].text;
    const subjectId = custom ? custom.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") : subjectSel.value;
    const course = courseSel.value, year = Number(yearSel.value), semester = semSel.value;
    const path = `${course.replace(".","")}/year-${year}/${semester.replace(/\s+/g,"-").toLowerCase()}/${subjectId}/${Date.now()}-${crypto.randomUUID()}.pdf`;
    const up = await sb.storage.from("notes").upload(path, file, { contentType: "application/pdf" });
    if (up.error) { out.textContent = "Upload blocked: " + up.error.message; return; }
    // Ensure subject row exists (admin-only write, enforced by RLS)
    await sb.from("subjects").upsert({ id: subjectId, name: subjectName, year: year }, { onConflict: "id" });
    const ins = await sb.from("chapters").insert({
      subject_id: subjectId, subject_name: subjectName,
      course: course, year: year, semester: semester,
      number: Number(document.getElementById("upNumber").value),
      title: document.getElementById("upTitle").value.trim(),
      status: document.getElementById("upStatus").value,
      pdf_path: path
    });
    if (ins.error && /course|year|semester|subject_name|column/i.test(ins.error.message)) {
      out.textContent = "Upload stopped: database needs the new course/year/semester columns. Run the Round-2 SQL from schema.sql in Supabase SQL Editor, then upload again. File was saved to storage but chapter entry was not created.";
    } else {
      out.textContent = ins.error ? "Saved file but chapter entry failed: " + ins.error.message
                                   : `Chapter uploaded successfully (${course}, Year ${year}, ${semester}, ${subjectName}).`;
    }
  });
  refresh();
})();
