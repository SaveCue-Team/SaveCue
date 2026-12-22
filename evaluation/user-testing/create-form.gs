/**
 * Tạo Google Form "Bảng hỏi sau khi dùng thử SaveCue" từ questionnaire.md,
 * kèm Google Sheet nhận câu trả lời và trang "SUS" tự tính điểm.
 *
 * Cách chạy:
 *   1. Mở https://script.google.com → New project
 *   2. Xóa code mẫu, dán toàn bộ file này vào, bấm Save
 *   3. Chọn hàm createSaveCueForm → Run → cấp quyền (Google Forms, Sheets)
 *   4. Mở Execution log: có link sửa form, link gửi người tham gia, link Sheet
 *
 * Chạy lại sẽ tạo một form MỚI (không ghi đè form cũ).
 */

const SCALE_1_5 = ['1', '2', '3', '4', '5'];

function createSaveCueForm() {
  const form = FormApp.create('SaveCue: Bảng hỏi sau khi dùng thử');
  form
    .setDescription(
      'Cảm ơn bạn đã dùng thử SaveCue. Bảng hỏi mất khoảng 5 phút.\n' +
        'Câu trả lời ẩn danh, chỉ dùng cho bài tập môn học. Không có câu trả lời đúng hay sai: ' +
        'chúng mình đánh giá ứng dụng, không đánh giá bạn.'
    )
    .setCollectEmail(false)
    .setLimitOneResponsePerUser(false)
    .setAllowResponseEdits(false)
    .setProgressBar(true)
    .setConfirmationMessage('Cảm ơn bạn! Câu trả lời đã được ghi lại.');

  // ── Phần A: thông tin buổi test ─────────────────────────────────────────────
  form
    .addTextItem()
    .setTitle('Mã người tham gia')
    .setHelpText('Nhóm điền giúp, ví dụ P3.')
    .setRequired(true)
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Nhập dạng P + số, ví dụ P3.')
        .requireTextMatchesPattern('^[Pp][0-9]+$')
        .build()
    );

  const consent = form
    .addMultipleChoiceItem()
    .setTitle('Bạn đồng ý cho nhóm dùng câu trả lời ẩn danh trong báo cáo môn học?')
    .setRequired(true);

  // ── Phần B: SUS ─────────────────────────────────────────────────────────────
  const susPage = form
    .addPageBreakItem()
    .setTitle('Phần 1: Mức độ dễ sử dụng')
    .setHelpText('1 = Hoàn toàn không đồng ý · 5 = Hoàn toàn đồng ý');

  consent.setChoices([
    consent.createChoice('Đồng ý', susPage),
    consent.createChoice('Không đồng ý', FormApp.PageNavigationType.SUBMIT),
  ]);

  // Giữ nguyên thứ tự S1–S10: công thức SUS dựa vào câu lẻ/câu chẵn.
  form
    .addGridItem()
    .setTitle('Bạn đồng ý với các nhận định sau ở mức nào?')
    .setRows([
      'S1. Tôi nghĩ tôi sẽ muốn dùng ứng dụng này thường xuyên.',
      'S2. Tôi thấy ứng dụng phức tạp một cách không cần thiết.',
      'S3. Tôi thấy ứng dụng dễ sử dụng.',
      'S4. Tôi nghĩ tôi cần người hỗ trợ kỹ thuật mới dùng được ứng dụng này.',
      'S5. Tôi thấy các chức năng trong ứng dụng được kết hợp tốt với nhau.',
      'S6. Tôi thấy ứng dụng có quá nhiều điểm không nhất quán.',
      'S7. Tôi nghĩ hầu hết mọi người sẽ học cách dùng ứng dụng này rất nhanh.',
      'S8. Tôi thấy ứng dụng rất rườm rà, khó dùng.',
      'S9. Tôi cảm thấy rất tự tin khi dùng ứng dụng.',
      'S10. Tôi cần học nhiều thứ trước khi có thể dùng được ứng dụng này.',
    ])
    .setColumns(SCALE_1_5)
    .setRequired(true);

  // ── Phần C: hữu ích và hài lòng ─────────────────────────────────────────────
  form
    .addPageBreakItem()
    .setTitle('Phần 2: Mức độ hữu ích')
    .setHelpText('1 = Hoàn toàn không đồng ý · 5 = Hoàn toàn đồng ý');

  form
    .addGridItem()
    .setTitle('Bạn đồng ý với các nhận định sau ở mức nào?')
    .setRows([
      'U1. SaveCue giúp tôi gom nội dung từ nhiều ứng dụng vào một chỗ.',
      'U2. Tôi tìm lại nội dung đã lưu nhanh hơn so với cách tôi đang dùng.',
      'U3. Tính năng nhắc giúp tôi nhớ xem lại nội dung.',
      'U4. Việc gắn tên gợi nhớ / thẻ là đáng công bỏ ra.',
      'U5. Thông báo nhắc không gây phiền.',
      'U6. Tôi yên tâm về quyền riêng tư khi dùng SaveCue.',
      'U7. Nhìn chung, tôi hài lòng với SaveCue.',
    ])
    .setColumns(SCALE_1_5)
    .setRequired(true);

  form
    .addScaleItem()
    .setTitle('Bạn có giới thiệu SaveCue cho bạn bè không?')
    .setBounds(0, 10)
    .setLabels('Chắc chắn không', 'Chắc chắn có');

  form
    .addMultipleChoiceItem()
    .setTitle('Trong tuần tới bạn có muốn tiếp tục dùng SaveCue không?')
    .setChoiceValues(['Có', 'Có thể', 'Không'])
    .setRequired(true);

  // ── Phần D: câu hỏi mở ─────────────────────────────────────────────────────
  form.addPageBreakItem().setTitle('Phần 3: Góp ý');

  form.addParagraphTextItem().setTitle('Tính năng nào hữu ích nhất với bạn? Vì sao?');
  form.addParagraphTextItem().setTitle('Lúc nào bạn thấy khó hoặc bối rối khi dùng?');
  form.addParagraphTextItem().setTitle('Có gì khiến bạn KHÔNG muốn dùng SaveCue?');
  form.addParagraphTextItem().setTitle('Bạn muốn thêm hoặc sửa gì?');

  // ── Phần E: hồ sơ (tùy chọn, không định danh) ──────────────────────────────
  form
    .addPageBreakItem()
    .setTitle('Phần 4: Về bạn (tùy chọn)')
    .setHelpText('Không bắt buộc. Không hỏi tên, email hay số điện thoại.');

  form
    .addMultipleChoiceItem()
    .setTitle('Bạn là')
    .setChoiceValues(['Sinh viên', 'Vừa học vừa làm'])
    .showOtherOption(true);

  form
    .addCheckboxItem()
    .setTitle('Bạn hay lưu nội dung từ')
    .setChoiceValues(['YouTube', 'TikTok', 'Facebook', 'Trình duyệt'])
    .showOtherOption(true);

  form
    .addCheckboxItem()
    .setTitle('Cách bạn đang lưu nội dung')
    .setChoiceValues([
      'Nút Lưu trong app gốc',
      'Chụp màn hình',
      'Gửi tin nhắn cho bản thân',
      'Ghi chú',
      'Không lưu',
    ])
    .showOtherOption(true);

  // ── Google Sheet nhận câu trả lời + trang tính SUS ─────────────────────────
  const ss = SpreadsheetApp.create('SaveCue: Kết quả bảng hỏi user test');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(3000); // chờ Forms tạo trang tính câu trả lời

  const susNote = addSusSheet_(ss);

  Logger.log('Sửa form:              ' + form.getEditUrl());
  Logger.log('Gửi người tham gia:    ' + form.getPublishedUrl());
  Logger.log('Google Sheet kết quả:  ' + ss.getUrl());
  Logger.log(susNote);
}

/** Thêm trang "SUS" tính điểm 0–100 cho từng câu trả lời. */
function addSusSheet_(ss) {
  const responses = ss.getSheets().find((sh) => sh.getFormUrl());
  if (!responses) {
    return 'Chưa thấy trang câu trả lời. Chạy hàm addSusSheetLater sau 1 phút.';
  }

  const headers = responses.getRange(1, 1, 1, responses.getLastColumn()).getValues()[0];
  const col = (prefix) => {
    const idx = headers.findIndex((h) => String(h).includes('[' + prefix + '.'));
    return idx < 0 ? null : columnLetter_(idx + 1);
  };
  const codeIdx = headers.findIndex((h) => String(h).startsWith('Mã người tham gia'));
  const s = [];
  for (let i = 1; i <= 10; i++) s.push(col('S' + i));
  if (codeIdx < 0 || s.includes(null)) {
    return 'Không tìm đủ cột S1–S10. Tính SUS thủ công theo questionnaire.md.';
  }

  const src = "'" + responses.getName() + "'!";
  const code = src + columnLetter_(codeIdx + 1) + '2:' + columnLetter_(codeIdx + 1);
  const r = (c) => 'VALUE(' + src + c + '2:' + c + ')';
  // Câu lẻ: điểm − 1; câu chẵn: 5 − điểm; tổng × 2,5
  const sum = s
    .map((c, i) => (i % 2 === 0 ? '(' + r(c) + '-1)' : '(5-' + r(c) + ')'))
    .join('+');

  // setFormula luôn dùng cú pháp tiếng Anh (dấu phẩy, dấu chấm thập phân), bất kể ngôn ngữ tài khoản.
  const sheet = ss.getSheetByName('SUS') || ss.insertSheet('SUS');
  sheet.getRange('A1:B1').setValues([['Mã người tham gia', 'Điểm SUS (0–100)']]).setFontWeight('bold');
  sheet.getRange('A2').setFormula('=ARRAYFORMULA(' + code + ')');
  sheet.getRange('B2').setFormula('=ARRAYFORMULA(IF(' + code + '="",,(' + sum + ')*2.5))');
  sheet.getRange('D1').setValue('Trung bình SUS').setFontWeight('bold');
  sheet.getRange('D2').setFormula('=IFERROR(AVERAGE(B2:B),"Chưa có dữ liệu")');
  sheet.getRange('D4').setValue('~68 là mức trung bình; với n = 5 chỉ là chỉ báo.');
  return 'Đã thêm trang SUS vào Sheet.';
}

/** Chạy riêng nếu lần đầu chưa kịp tạo trang SUS: điền ID Sheet vào dưới. */
function addSusSheetLater() {
  const SHEET_ID = 'DÁN_ID_GOOGLE_SHEET_VÀO_ĐÂY';
  Logger.log(addSusSheet_(SpreadsheetApp.openById(SHEET_ID)));
}

function columnLetter_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
