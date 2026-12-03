// KS에너지 랜딩페이지 무료 진단 접수 — 구글 Apps Script 웹 앱
// 실제 배포본: 구글 드라이브 > "KS에너지 무료 진단 접수" 프로젝트
// (배포 > 새 배포 > 웹 앱 / 실행 계정: 나 / 액세스: 모든 사용자)
// 이 파일은 백업용 사본입니다. 수정하면 Apps Script 편집기에 붙여넣고
// "새 버전"으로 다시 배포해야 실제 수신에 반영됩니다.

function doPost(e) {
  var p = {};
  try { p = JSON.parse(e.postData.contents); } catch (err) { p = e.parameter || {}; }
  var skip = { _subject: 1, _template: 1, _captcha: 1, _honey: 1 };
  var html = '<h2>지붕·대지 태양광 무료 진단 신청</h2><table border="0" cellpadding="6">';
  for (var k in p) {
    if (skip[k]) continue;
    var v = String(p[k]).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    html += '<tr><th align="left" style="background:#f2f5f9">' + k + '</th><td>' + v + '</td></tr>';
  }
  html += '</table><p style="color:#667">KS에너지 랜딩페이지 접수</p>';
  MailApp.sendEmail({
    to: 'osung02012@gmail.com',
    subject: '[KS에너지] 지붕·대지 태양광 무료 진단 신청',
    htmlBody: html,
    name: 'KS에너지 랜딩페이지'
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('KS solar endpoint ready');
}
