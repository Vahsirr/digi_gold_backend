const express = require('express');
const router = express.Router();

const DELETE_ACCOUNT_CSS = `
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  line-height: 1.6;
}
.hero {
  background: linear-gradient(135deg, #000d21 0%, #002b5b 100%);
  color: #ffffff;
  padding: 40px 20px 56px;
  text-align: center;
}
.badge {
  display: inline-block;
  background: rgba(255, 215, 0, 0.16);
  color: #ffd700;
  border: 1px solid rgba(255, 215, 0, 0.35);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}
.hero h1 {
  margin: 14px 0 8px;
  font-size: 28px;
  font-weight: 800;
}
.hero p {
  margin: 0 auto;
  max-width: 620px;
  color: #cbd5e1;
  font-size: 15px;
}
.container {
  max-width: 760px;
  margin: -28px auto 48px;
  padding: 0 16px;
}
.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 18px;
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.05);
}
.card h2 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
}
.card p, .card li {
  font-size: 14px;
  color: #475569;
}
.card ol, .card ul {
  margin: 8px 0 0;
  padding-left: 20px;
}
.card li { margin-bottom: 6px; }
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.tab-btn {
  flex: 1;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #475569;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
}
.tab-btn.active {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}
.field { margin-bottom: 14px; }
.field label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  margin-bottom: 6px;
}
.field input, .field select, .field textarea {
  width: 100%;
  padding: 11px 12px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  font-size: 14px;
  color: #0f172a;
  background: #ffffff;
}
.row {
  display: flex;
  gap: 10px;
  align-items: stretch;
}
.row input { flex: 1; }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 18px;
  border-radius: 10px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  width: 100%;
}
.btn-primary { background: #1e40af; color: #ffffff; }
.btn-secondary { background: #e2e8f0; color: #0f172a; width: auto; white-space: nowrap; }
.btn-danger { background: #dc2626; color: #ffffff; }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.alert {
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 14px;
  display: none;
}
.alert.error { display: block; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
.alert.success { display: block; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
.alert.info { display: block; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
.danger-box {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 14px;
  font-size: 13px;
  color: #7f1d1d;
}
.hidden { display: none; }
.footer-note {
  text-align: center;
  font-size: 13px;
  color: #64748b;
  margin-top: 8px;
}
`;

const DELETE_ACCOUNT_JS = `
(function () {
  var authMode = 'password';
  var accessToken = null;

  var tabPassword = document.getElementById('tab-password');
  var tabOtp = document.getElementById('tab-otp');
  var passwordFields = document.getElementById('password-fields');
  var otpFields = document.getElementById('otp-fields');
  var sendOtpBtn = document.getElementById('send-otp-btn');
  var verifyBtn = document.getElementById('verify-btn');
  var deleteBtn = document.getElementById('delete-btn');
  var authSection = document.getElementById('auth-section');
  var confirmSection = document.getElementById('confirm-section');
  var doneSection = document.getElementById('done-section');
  var statusBox = document.getElementById('status-box');
  var accountLabel = document.getElementById('account-label');
  var confirmInput = document.getElementById('confirm-text');
  var reasonSelect = document.getElementById('reason-select');
  var reasonCustom = document.getElementById('reason-custom');

  function showStatus(type, msg) {
    statusBox.className = 'alert ' + type;
    statusBox.textContent = msg;
  }

  function clearStatus() {
    statusBox.className = 'alert';
    statusBox.textContent = '';
  }

  function setMode(mode) {
    authMode = mode;
    clearStatus();
    if (mode === 'password') {
      tabPassword.classList.add('active');
      tabOtp.classList.remove('active');
      passwordFields.classList.remove('hidden');
      otpFields.classList.add('hidden');
      verifyBtn.textContent = 'Verify & Continue';
    } else {
      tabOtp.classList.add('active');
      tabPassword.classList.remove('active');
      otpFields.classList.remove('hidden');
      passwordFields.classList.add('hidden');
      verifyBtn.textContent = 'Verify OTP & Continue';
    }
  }

  tabPassword.addEventListener('click', function () { setMode('password'); });
  tabOtp.addEventListener('click', function () { setMode('otp'); });

  reasonSelect.addEventListener('change', function () {
    if (reasonSelect.value === 'Other') {
      reasonCustom.classList.remove('hidden');
    } else {
      reasonCustom.classList.add('hidden');
    }
  });

  confirmInput.addEventListener('input', function () {
    deleteBtn.disabled = confirmInput.value.trim().toUpperCase() !== 'DELETE';
  });

  sendOtpBtn.addEventListener('click', async function () {
    clearStatus();
    var mobile = document.getElementById('mobile-input').value.replace(/\\D/g, '');
    if (mobile.length !== 10) {
      showStatus('error', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    sendOtpBtn.disabled = true;
    sendOtpBtn.textContent = 'Sending...';
    try {
      var res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: mobile })
      });
      var data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Could not send OTP.');
      }
      showStatus('info', 'OTP sent to +91 ' + mobile + '. Enter the 6-digit code below.');
    } catch (err) {
      showStatus('error', err.message || 'Failed to send OTP.');
    } finally {
      sendOtpBtn.disabled = false;
      sendOtpBtn.textContent = 'Send OTP';
    }
  });

  verifyBtn.addEventListener('click', async function () {
    clearStatus();
    var mobile = document.getElementById('mobile-input').value.replace(/\\D/g, '');
    if (mobile.length !== 10) {
      showStatus('error', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    verifyBtn.disabled = true;
    try {
      var res;
      if (authMode === 'password') {
        var password = document.getElementById('password-input').value;
        if (!password) {
          throw new Error('Please enter your account password.');
        }
        res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile: mobile, password: password })
        });
      } else {
        var otp = document.getElementById('otp-input').value.replace(/\\D/g, '');
        if (otp.length !== 6) {
          throw new Error('Please enter the 6-digit OTP.');
        }
        res = await fetch('/api/auth/otp/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile: mobile, otp: otp })
        });
      }

      var data = await res.json();
      if (!res.ok || !data.success || !data.data || !data.data.accessToken) {
        throw new Error(data.message || 'Verification failed.');
      }

      accessToken = data.data.accessToken;
      var u = data.data.user || {};
      accountLabel.textContent = (u.fullName || 'Account') + ' (' + (u.mobile || mobile) + ')';
      authSection.classList.add('hidden');
      confirmSection.classList.remove('hidden');
      showStatus('info', 'Identity verified. Type DELETE below to permanently remove your account.');
    } catch (err) {
      showStatus('error', err.message || 'Verification failed.');
    } finally {
      verifyBtn.disabled = false;
    }
  });

  deleteBtn.addEventListener('click', async function () {
    clearStatus();
    if (!accessToken) {
      showStatus('error', 'Please verify your account first.');
      return;
    }
    if (confirmInput.value.trim().toUpperCase() !== 'DELETE') {
      showStatus('error', 'Please type DELETE to confirm.');
      return;
    }

    var reason = reasonSelect.value === 'Other'
      ? (reasonCustom.value.trim() || 'Other')
      : reasonSelect.value;

    deleteBtn.disabled = true;
    deleteBtn.textContent = 'Deleting Account...';
    try {
      var res = await fetch('/api/users/account', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + accessToken
        },
        body: JSON.stringify({
          confirmation: 'DELETE',
          reason: reason
        })
      });
      var data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Account deletion failed.');
      }

      accessToken = null;
      confirmSection.classList.add('hidden');
      doneSection.classList.remove('hidden');
      showStatus('success', 'Your account and associated personal data have been permanently deleted.');
    } catch (err) {
      showStatus('error', err.message || 'Account deletion failed.');
      deleteBtn.disabled = false;
      deleteBtn.textContent = 'Permanently Delete Account';
    }
  });
})();
`;

router.get('/delete-account.css', (req, res) => {
    res.type('text/css').send(DELETE_ACCOUNT_CSS);
});

router.get('/delete-account.js', (req, res) => {
    res.type('application/javascript').send(DELETE_ACCOUNT_JS);
});

router.get('/delete-account', (req, res) => {
    res.type('text/html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Delete Account — Srivishva jewellers</title>
  <link rel="stylesheet" href="/delete-account.css" />
</head>
<body>
  <header class="hero">
    <span class="badge">Srivishva jewellers</span>
    <h1>Account &amp; Data Deletion</h1>
    <p>Request permanent deletion of your Srivishva jewellers (Gold &amp; Life) account and personal data directly from the app or below on the web.</p>
  </header>

  <main class="container">
    <section class="card">
      <h2>Delete Your Account Online</h2>
      <div id="status-box" class="alert" role="alert"></div>

      <div id="auth-section">
        <div class="tabs">
          <button type="button" id="tab-password" class="tab-btn active">Mobile &amp; Password</button>
          <button type="button" id="tab-otp" class="tab-btn">Mobile &amp; OTP</button>
        </div>

        <div class="field">
          <label for="mobile-input">Registered 10-Digit Mobile Number</label>
          <input id="mobile-input" type="tel" maxlength="10" placeholder="9876543210" autocomplete="tel" />
        </div>

        <div id="password-fields" class="field">
          <label for="password-input">Account Password</label>
          <input id="password-input" type="password" placeholder="Enter your password" autocomplete="current-password" />
        </div>

        <div id="otp-fields" class="field hidden">
          <label for="otp-input">6-Digit OTP</label>
          <div class="row">
            <input id="otp-input" type="text" maxlength="6" placeholder="123456" inputmode="numeric" />
            <button type="button" id="send-otp-btn" class="btn btn-secondary">Send OTP</button>
          </div>
        </div>

        <button type="button" id="verify-btn" class="btn btn-primary">Verify &amp; Continue</button>
      </div>

      <div id="confirm-section" class="hidden">
        <div class="danger-box">
          <strong>Signed in as:</strong> <span id="account-label"></span><br />
          Deleting your account is <strong>permanent and irreversible</strong>. All profile information, KYC records, linked bank details, investments, and transaction history will be removed.
        </div>

        <div class="field">
          <label for="reason-select">Reason for leaving (optional)</label>
          <select id="reason-select">
            <option value="">Select a reason</option>
            <option value="No longer using the app">No longer using the app</option>
            <option value="Privacy concerns">Privacy concerns</option>
            <option value="Creating a new account">Creating a new account</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div class="field">
          <input id="reason-custom" class="hidden" type="text" placeholder="Tell us more (optional)" />
        </div>

        <div class="field">
          <label for="confirm-text">Type <strong>DELETE</strong> to confirm permanent deletion</label>
          <input id="confirm-text" type="text" placeholder="DELETE" />
        </div>

        <button type="button" id="delete-btn" class="btn btn-danger" disabled>Permanently Delete Account</button>
      </div>

      <div id="done-section" class="hidden">
        <p>Your account deletion is complete. You can close this page now.</p>
      </div>
    </section>

    <section class="card">
      <h2>How to Delete Inside the Mobile App</h2>
      <ol>
        <li>Open the <strong>Srivishva jewellers</strong> mobile app and sign in.</li>
        <li>Navigate to <strong>Profile</strong> (or <strong>Profile → Security / Settings</strong>).</li>
        <li>Tap <strong>Delete Account</strong>, optionally choose a reason, type <strong>DELETE</strong>, and confirm.</li>
      </ol>
    </section>

    <section class="card">
      <h2>What Data Is Deleted vs. Retained</h2>
      <ul>
        <li><strong>Permanently deleted immediately:</strong> Account profile, password and refresh tokens, KYC verification documents, linked bank account details, gold and silver ledger and investment records, payment records, service bookings, reviews, notifications, reminders, OTP records, and uploaded profile/KYC images.</li>
        <li><strong>Retained audit record:</strong> A minimal deletion audit log (user reference, name, contact details, metal balance snapshot at deletion, deletion source, reason, and timestamp) is retained for compliance and dispute auditing.</li>
      </ul>
    </section>

    <p class="footer-note">Need assistance? Contact Srivishva jewellers support at +91 80726 37538.</p>
  </main>

  <script src="/delete-account.js"></script>
</body>
</html>`);
});

module.exports = router;
