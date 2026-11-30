/* 디지트 사이트 공용 폼 전송 (문의, 인터뷰 신청)
   보내는 곳: 디지트 구글 계정 Apps Script 웹앱 → 디지트 네이버 메일로 발송
   설치 방법: ../_메일장치/00_설치_방법.md
   ENDPOINT 가 비어 있으면 시험 모드: 실제로 보내지 않고 1초 뒤 성공으로 처리한다(배포 전 반드시 채울 것). */
(function(){
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbwClJo_qOFHx9ssLWh988nbTIzNIQZxhBsq0tsT95tQ4f_yzPVESOOyfFPIx5rp8g33yw/exec";
  const MAX_FILES = 5, MAX_TOTAL = 10 * 1024 * 1024; // 첨부 최대 5개, 합계 10MB
  const OK_EXT = /\.(pdf|jpe?g|png|webp|heic)$/i;      // 첨부는 PDF와 사진만 (바이러스 통로 막기, 11-30)
  const t0 = Date.now();

  function readFile(f){
    return new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok({ name: f.name, type: f.type || "application/octet-stream", data: String(r.result).split(",")[1] });
      r.onerror = () => no(new Error("파일을 읽지 못했습니다: " + f.name));
      r.readAsDataURL(f);
    });
  }

  /* 첨부 파일 검사. 문제 있으면 사람이 읽을 문장, 없으면 "" */
  function checkFiles(files){
    files = [...(files || [])];
    if (files.length > MAX_FILES) return "파일은 " + MAX_FILES + "개까지 올릴 수 있습니다.";
    const bad = files.find(f => !OK_EXT.test(f.name));
    if (bad) return "PDF와 사진(JPG, PNG, WEBP, HEIC)만 올릴 수 있습니다. " + bad.name + " 은 PDF로 바꾸거나 링크로 적어 주세요.";
    const total = files.reduce((s, f) => s + f.size, 0);
    if (total > MAX_TOTAL) return "파일 합계가 10MB를 넘습니다. 큰 파일은 구글 드라이브 같은 링크로 적어 주세요.";
    return "";
  }

  /* opts = { form:"contact"|"interview", subject, email, name, fields:[[라벨, 값], ...], files:[File], hp:"(숨은 칸 값)" } */
  async function send(opts){
    const err = checkFiles(opts.files);
    if (err) throw new Error(err);
    const files = await Promise.all([...(opts.files || [])].map(readFile));
    const body = {
      form: opts.form, subject: opts.subject, email: opts.email || "", name: opts.name || "",
      fields: (opts.fields || []).filter(([k, v]) => v !== undefined && v !== null && String(v).trim() !== ""),
      files, hp: opts.hp || "", slot: opts.slot || "", elapsed: Date.now() - t0, page: location.href
    };
    if (!ENDPOINT){
      console.info("[시험 모드] 실제로 보내지 않음", body);
      await new Promise(r => setTimeout(r, 900));
      return { ok: true, test: true };
    }
    // text/plain 으로 보내야 브라우저 사전 요청 없이 Apps Script 에 바로 닿는다
    const res = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify(body) });
    let j = {};
    try { j = await res.json(); } catch(e) {}
    if (!j.ok) throw new Error(j.err === "slot_taken" ? "방금 다른 분이 그 시간을 먼저 고르셨습니다. 다른 시간을 골라 주세요." : j.err === "file_type" ? "PDF와 사진(JPG, PNG, WEBP, HEIC)만 올릴 수 있습니다." : j.err === "file_size" ? "파일 합계가 10MB를 넘습니다." : "보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
    return j;
  }

  window.DigitSend = { send, checkFiles, MAX_FILES, MAX_TOTAL, isTest: !ENDPOINT, ENDPOINT };
})();
