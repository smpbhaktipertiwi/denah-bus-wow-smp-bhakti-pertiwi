/**
 * Backend login admin dashboard Denah Duduk Bus WoW SMP Bhakti Pertiwi 2027.
 *
 * Pasang script ini di akun Google sekolah. Isi Script Properties:
 * ADMIN_PASS_HASH  SHA-256 hex dari kode akses admin
 * TOKEN_SECRET     teks acak panjang untuk menandatangani token sesi
 * SPREADSHEET_ID   ID spreadsheet database sekolah, kosongkan hanya bila
 *                  script ini terikat langsung pada spreadsheet database
 *
 * Kata sandi asli tidak ditulis di kode ini.
 */

var TOKEN_UMUR_MS = 8 * 60 * 60 * 1000;
var STATUS_VALID = ["Terisi", "Guru", "Perlu Dicek", "Kosong"];

function doGet() {
  return balasJson_({
    ok: true,
    message: "Backend admin Denah Bus WoW aktif. Login dan edit data memakai POST dari dashboard."
  });
}

function doPost(e) {
  try {
    var isi = e && e.postData && e.postData.contents ? e.postData.contents : "";
    var data = JSON.parse(isi || "{}");

    if (data.action === "login") {
      return balasJson_(loginAdmin_(data));
    }
    if (data.action === "update") {
      return balasJson_(updateKursi_(data));
    }
    return balasJson_({ ok: false, message: "Action tidak dikenal." });
  } catch (err) {
    return balasJson_({
      ok: false,
      message: "Permintaan gagal diproses. " + pesanAman_(err)
    });
  }
}

function loginAdmin_(data) {
  var props = PropertiesService.getScriptProperties();
  var adminPassHash = (props.getProperty("ADMIN_PASS_HASH") || "").toLowerCase();
  var tokenSecret = props.getProperty("TOKEN_SECRET") || "";

  if (!adminPassHash || !tokenSecret) {
    return {
      ok: false,
      message: "Backend admin belum lengkap. Script Properties ADMIN_PASS_HASH dan TOKEN_SECRET wajib diisi."
    };
  }

  var password = String(data.password || "");
  var passwordHash = sha256Hex_(password);

  if (!samaAman_(passwordHash, adminPassHash)) {
    return { ok: false, message: "Kode akses admin salah." };
  }

  return {
    ok: true,
    message: "Login admin berhasil.",
    token: buatToken_("admin", tokenSecret),
    expiresInHours: 8
  };
}

function updateKursi_(data) {
  var props = PropertiesService.getScriptProperties();
  var tokenSecret = props.getProperty("TOKEN_SECRET") || "";
  if (!tokenSecret) {
    return { ok: false, message: "Backend admin belum lengkap. TOKEN_SECRET belum diisi." };
  }
  if (!tokenValid_(String(data.token || ""), tokenSecret)) {
    return { ok: false, message: "Sesi admin tidak valid atau sudah kedaluwarsa. Silakan login lagi." };
  }

  var bus = Number(data.bus);
  var kursi = String(data.kursi || "").trim().toUpperCase();
  var nama = String(data.nama || "").trim();
  var kelas = String(data.kelas || "").trim();
  var status = String(data.status || "").trim();
  var catatan = String(data.catatan || "").trim();

  if (!(bus >= 1 && bus <= 5 && Math.floor(bus) === bus)) {
    return { ok: false, message: "Nomor bus harus 1 sampai 5." };
  }
  if (kursi !== "TL" && !(/^[1-9]$|^[1-5][0-9]$/.test(kursi) && Number(kursi) <= 59)) {
    return { ok: false, message: "Kursi harus 1 sampai 59 atau TL." };
  }
  if (STATUS_VALID.indexOf(status) === -1) {
    return { ok: false, message: "Status harus Terisi, Guru, Perlu Dicek, atau Kosong." };
  }
  if (nama.length > 120 || kelas.length > 30 || catatan.length > 500) {
    return { ok: false, message: "Nama, kelas, atau catatan terlalu panjang." };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sheet = ambilSheetPeserta_(props);
    var nilai = sheet.getDataRange().getValues();
    if (nilai.length < 2) {
      return { ok: false, message: "Tab Peserta masih kosong." };
    }

    var kolom = petaKolom_(nilai[0]);
    var wajib = ["Bus", "Kursi", "Nama", "Kelas", "Status", "Catatan"];
    for (var i = 0; i < wajib.length; i++) {
      if (kolom[wajib[i]] === undefined) {
        return { ok: false, message: "Judul kolom " + wajib[i] + " tidak ditemukan di tab Peserta." };
      }
    }

    for (var r = 1; r < nilai.length; r++) {
      var busBaris = Number(nilai[r][kolom.Bus]);
      var kursiBaris = String(nilai[r][kolom.Kursi] || "").trim().toUpperCase();
      if (busBaris === bus && kursiBaris === kursi) {
        var nomorBaris = r + 1;
        sheet.getRange(nomorBaris, kolom.Nama + 1).setValue(nama);
        sheet.getRange(nomorBaris, kolom.Kelas + 1).setValue(kelas);
        sheet.getRange(nomorBaris, kolom.Status + 1).setValue(status);
        sheet.getRange(nomorBaris, kolom.Catatan + 1).setValue(catatan);
        SpreadsheetApp.flush();
        return {
          ok: true,
          message: "Data Bus " + bus + " Kursi " + kursi + " berhasil disimpan.",
          bus: bus,
          kursi: kursi,
          nama: nama,
          kelas: kelas,
          status: status,
          catatan: catatan
        };
      }
    }

    return { ok: false, message: "Baris Bus " + bus + " Kursi " + kursi + " tidak ditemukan di tab Peserta." };
  } finally {
    lock.releaseLock();
  }
}

function ambilSheetPeserta_(props) {
  var spreadsheetId = props.getProperty("SPREADSHEET_ID") || "";
  var spreadsheet = spreadsheetId
    ? SpreadsheetApp.openById(spreadsheetId)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("Spreadsheet database tidak ditemukan. Isi Script Property SPREADSHEET_ID.");
  }
  var sheet = spreadsheet.getSheetByName("Peserta");
  if (!sheet) {
    throw new Error("Tab Peserta tidak ditemukan di spreadsheet database.");
  }
  return sheet;
}

function petaKolom_(judul) {
  var kolom = {};
  for (var i = 0; i < judul.length; i++) {
    var nama = String(judul[i] || "").trim();
    if (nama && kolom[nama] === undefined) {
      kolom[nama] = i;
    }
  }
  return kolom;
}

function buatToken_(username, secret) {
  var payload = {
    u: username,
    exp: Date.now() + TOKEN_UMUR_MS
  };
  var payloadB64 = base64Url_(JSON.stringify(payload));
  var tandaTangan = tandaTanganToken_(payloadB64, secret);
  return payloadB64 + "." + tandaTangan;
}

function tokenValid_(token, secret) {
  var bagian = token.split(".");
  if (bagian.length !== 2) return false;
  var payloadB64 = bagian[0];
  var tandaTangan = bagian[1];
  if (!samaAman_(tandaTangan, tandaTanganToken_(payloadB64, secret))) return false;

  try {
    var teks = Utilities.newBlob(Utilities.base64DecodeWebSafe(payloadB64)).getDataAsString();
    var payload = JSON.parse(teks);
    return Boolean(payload && payload.u && Number(payload.exp) > Date.now());
  } catch (err) {
    return false;
  }
}

function tandaTanganToken_(payloadB64, secret) {
  var bytes = Utilities.computeHmacSha256Signature(payloadB64, secret);
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, "");
}

function base64Url_(teks) {
  return Utilities.base64EncodeWebSafe(teks).replace(/=+$/, "");
}

function sha256Hex_(teks) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    teks,
    Utilities.Charset.UTF_8
  );
  var hex = "";
  for (var i = 0; i < bytes.length; i++) {
    var nilai = bytes[i] < 0 ? bytes[i] + 256 : bytes[i];
    hex += ("0" + nilai.toString(16)).slice(-2);
  }
  return hex;
}

function samaAman_(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (a.length !== b.length) return false;
  var beda = 0;
  for (var i = 0; i < a.length; i++) {
    beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return beda === 0;
}

function pesanAman_(err) {
  var pesan = err && err.message ? String(err.message) : "Terjadi kesalahan di server.";
  return pesan.slice(0, 240);
}

function balasJson_(objek) {
  return ContentService
    .createTextOutput(JSON.stringify(objek))
    .setMimeType(ContentService.MimeType.JSON);
}
