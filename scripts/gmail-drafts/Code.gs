// Saves reply drafts in this Gmail account for the contact form. It never sends and never reads mail.
// Setup: Project Settings, Script Properties, add KEY. Put the two PDFs below anywhere in this Google Drive.
const FILES = { guide: 'triptex-services-and-prices.pdf', audit: 'triptex-ai-security-audit.pdf' };

function doPost(e) {
  try {
    const r = JSON.parse(e.postData.contents), key = PropertiesService.getScriptProperties().getProperty('KEY');
    if (!key || key.length < 32 || r.key !== key) return answer({ ok: false });
    if (r.action === 'delete') { remove(r.id); return answer({ ok: true }); }
    if (r.action === 'save') return answer(Object.assign({ ok: true }, save(r)));
  } catch (err) { console.error(String(err)); }
  return answer({ ok: false });
}

function save(r) {
  const to = String(r.to), subject = String(r.subject).replace(/[\r\n]+/g, ' ');
  if (!/^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]+$/.test(to)) throw Error('bad address');
  const b64 = bytes => Utilities.base64Encode(bytes).replace(/.{76}/g, '$&\r\n'), utf8 = s => Utilities.newBlob(s).getBytes(), edge = 'tx' + Utilities.getUuid();
  const missing = [], files = (r.files || []).map(k => FILES[k]).filter(Boolean).map(name => {
    const found = DriveApp.getFilesByName(name);
    if (!found.hasNext()) { missing.push(name); return ''; }
    return `--${edge}\r\nContent-Type: application/pdf; name="${name}"\r\nContent-Disposition: attachment; filename="${name}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(found.next().getBlob().getBytes())}\r\n`;
  }).join('');
  // long subjects are split so that every encoded piece stays under the 75 characters mail allows
  const words = (Array.from(subject).join('').match(/[\s\S]{1,14}/gu) || ['']).map(p => `=?UTF-8?B?${Utilities.base64Encode(utf8(p))}?=`).join('\r\n ');
  const raw = `To: ${to}\r\nSubject: ${words}\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="${edge}"\r\n\r\n--${edge}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(utf8(String(r.body)))}\r\n${files}--${edge}--`;
  const draft = { message: { raw: Utilities.base64EncodeWebSafe(raw) } };
  // a draft that was sent or deleted can't be replaced, so a new one is made
  if (r.id) try { return { id: Gmail.Users.Drafts.update(draft, 'me', r.id).id, missing }; } catch (err) { console.warn('Making a new draft'); }
  return { id: Gmail.Users.Drafts.create(draft, 'me').id, missing };
}

function remove(id) { try { Gmail.Users.Drafts.remove('me', id); } catch (err) { console.warn('Already gone'); } }

function answer(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Choose this one and press Run. It asks for permission, then leaves one test draft in your Gmail.
function test() { console.log(JSON.stringify(save({ to: 'test@example.com', subject: 'Test draft, you can delete this', body: 'It works.', files: ['guide', 'audit'] }))); }
