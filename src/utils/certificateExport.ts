import { CertificateRecord, PlatformSettings } from '../types/lms';

export function downloadCertificateDocument(
  cert: CertificateRecord,
  settings: PlatformSettings
): void {
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Certificate — ${escapeHtml(cert.certificateCode)}</title>
  <style>
    body {
      margin: 0;
      padding: 36px;
      background: #F7F6F2;
      color: #252821;
      font-family: 'Inter', 'Manrope', Arial, sans-serif;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 2px solid ${escapeHtml(settings.primaryColor)};
      padding: 48px 56px;
      border-radius: 6px;
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #E5E3DC;
      padding-bottom: 18px;
      margin-bottom: 32px;
    }
    .brand {
      font-size: 18px;
      font-weight: 700;
      color: ${escapeHtml(settings.primaryColor)};
    }
    .cert-id {
      font-size: 12px;
      color: #77796F;
    }
    .kicker {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: ${escapeHtml(settings.secondaryColor)};
      font-weight: 600;
      margin-bottom: 10px;
    }
    h1 {
      margin: 0 0 12px 0;
      font-size: 28px;
      color: #252821;
    }
    .recipient {
      font-size: 24px;
      font-weight: 700;
      color: ${escapeHtml(settings.primaryColor)};
      margin: 18px 0 10px 0;
    }
    .course {
      font-size: 18px;
      font-weight: 600;
      color: #252821;
      margin: 8px 0 28px 0;
    }
    .meta {
      border-top: 1px solid #E5E3DC;
      padding-top: 18px;
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: #77796F;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header-row">
      <div class="brand">${escapeHtml(settings.academyName)}</div>
      <div class="cert-id">Certificate ID: ${escapeHtml(cert.certificateCode)}</div>
    </div>
    <div class="kicker">Certificate of Course Completion</div>
    <h1>This certifies that</h1>
    <div class="recipient">${escapeHtml(cert.studentName)}</div>
    <p>has successfully completed the required lessons and assessment for</p>
    <div class="course">${escapeHtml(cert.courseTitle)}</div>
    <div class="meta">
      <div>Issued Date: <strong>${escapeHtml(cert.issuedAt)}</strong></div>
      <div>Verified by ${escapeHtml(settings.academyName)}</div>
    </div>
  </div>
  <script>
    window.onload = function () { window.print(); };
  </script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${cert.certificateCode}-Certificate.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
