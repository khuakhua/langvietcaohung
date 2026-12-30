/**
 * 越村 Viet Village — Google Apps Script Sync for CRM Users & Care Notes (v19.3)
 * Cách dùng:
 * 1. Tạo Google Sheet mới -> Mở Extensions -> Apps Script -> Dán code này vào.
 * 2. Bấm Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 * 3. Copy URL .../exec dán vào biến môi trường Vercel GOOGLE_SHEETS_WEBHOOK_URL (hoặc trong client-portal.html).
 */
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents || "{}");
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var type = body.type || "CRM_EVENT";

    if (type === "CRM_USER_REGISTER") {
      var sh = ss.getSheetByName("CRM_Users") || ss.insertSheet("CRM_Users");
      if (sh.getLastRow() === 0) {
        sh.appendRow(["Time", "UserID", "Company", "Name", "Email", "Phone", "Tier"]);
      }
      sh.appendRow([new Date(), body.id || "", body.company || "", body.name || "", body.email || "", body.phone || "", body.tier || "Đối tác mới"]);
    } else if (type === "CRM_CARE_NOTE") {
      var sh2 = ss.getSheetByName("CRM_CareNotes") || ss.insertSheet("CRM_CareNotes");
      if (sh2.getLastRow() === 0) {
        sh2.appendRow(["Time", "NoteID", "UserID", "Company", "Name", "Phone", "BookingCode", "Type", "Text", "Status"]);
      }
      sh2.appendRow([new Date(), body.id || "", body.userId || "", body.company || "", body.name || "", body.phone || "", body.code || "", body.typeName || "", body.text || "", body.status || "Chờ CSKH"]);
    } else {
      var sh3 = ss.getSheetByName("Bookings") || ss.insertSheet("Bookings");
      if (sh3.getLastRow() === 0) {
        sh3.appendRow(["Time", "Event", "Payload"]);
      }
      sh3.appendRow([new Date(), type, JSON.stringify(body)]);
    }

    return ContentService.createTextOutput(JSON.stringify({ status: "ok" })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var out = { status: "ok", users: [], careNotes: [] };
  var shU = ss.getSheetByName("CRM_Users");
  if (shU && shU.getLastRow() > 1) {
    var rowsU = shU.getRange(2, 1, shU.getLastRow() - 1, 7).getValues();
    out.users = rowsU.map(function(r) {
      return { createdAt: r[0], id: r[1], company: r[2], name: r[3], email: r[4], phone: r[5], tier: r[6] };
    });
  }
  var shC = ss.getSheetByName("CRM_CareNotes");
  if (shC && shC.getLastRow() > 1) {
    var rowsC = shC.getRange(2, 1, shC.getLastRow() - 1, 10).getValues();
    out.careNotes = rowsC.map(function(r) {
      return { time: r[0], id: r[1], userId: r[2], company: r[3], name: r[4], phone: r[5], code: r[6], type: r[7], text: r[8], status: r[9] };
    });
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
