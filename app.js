const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbxoBCaKbWB8h0bD-BxjdgHltEBSh-Su4WAYLJKmCzC9xkfYc4x_4YBlwIzzdUVyCXIG8A/exec";

// ດຶງ PIN ຈາກ LocalStorage
let correct_pin = localStorage.getItem('user_pin') || "123456";
let admin_pin = localStorage.getItem('admin_pin') || "676767";

let currentIndex = 0;
const slides = document.querySelectorAll('.slide');
const fills = document.querySelectorAll('.progress-fill');
const card = document.querySelector('.story-card');

let isPinUnlocked = false;
let startX = 0;
let endX = 0;

// 1. ສ້າງ ໂຄງສ້າງຂໍ້ມູນເລີ່ມຕົ້ນ (ກຳນົດຄ່າ default ໃຫ້ຄົບທຸກຈຸດຈຳເມັດ)
let appData = {
    user_pin: correct_pin,
    admin_pin: admin_pin,
    videoSrc: "",
    // Slide 1
    s1_title: "💖 Happy Anniversary",
    // Slide 2
    s2_h2: "ຄວາມຊົງຈຳຖືກລ໋ອກ",
    s2_h3: "ໃສ່ລະຫັດ PIN 6 ຫຼັກເພື່ອປົດລ໋ອກ",
    s2_p: "ວັນເດືອນປີທີ່ຄົບກັນ",
    // Header ຂອງ Slide 3-13
    s3_header: "💖 Happy Anniversary",
    s4_header: "💖 Happy Anniversary",
    s5_header: "💖 Happy Anniversary",
    s6_header: "💖 Happy Anniversary",
    s7_header: "💖 Happy Anniversary",
    s8_header: "💖 Happy Anniversary",
    s9_header: "💖 Happy Anniversary",
    s10_header: "💖 Happy Anniversary",
    s11_header: "💖 Happy Anniversary",
    s12_header: "💖 Happy Anniversary",
    s13_header: "💖 Happy Anniversary",
    // Slide 4 Main Card
    s4_h1: "....", s4_p: "......",
    // Slide 14 Main Card (ໜ້າສຸດທ້າຍ)
    s14_h1: "....", s14_p: "......"
};

// ເພີ່ມ Top/Bottom ໃຫ້ Slide 5 - 13
for (let i = 5; i <= 13; i++) {
    appData[`s${i}_top`] = "💖....";
    appData[`s${i}_bottom`] = "......";
}

// ເພີ່ມ Key img1 -> img41
for (let i = 1; i <= 41; i++) {
    appData[`img${i}`] = "";
}

// ຟັງຊັນແປງ Link YouTube
function getYouTubeEmbedUrl(url) {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?autoplay=1&enablejsapi=1` : null;
}

// ໂຫຼດຂໍ້ມູນຈາກ Google Sheet
async function loadSavedData() {
    if (!GOOGLE_SHEET_URL || GOOGLE_SHEET_URL.includes("YOUR_SCRIPT_ID")) {
        console.warn("ກະລຸນາໃສ່ GOOGLE_SHEET_URL ຢູ່ເທິງສຸດຂອງ app.js");
        return;
    }

    try {
        Swal.fire({
            title: "ກຳລັງໂຫຼດຂໍ້ມູນ",
            allowOutsideClick: false,
            html: `<img style="width: 50px; height: 50px;" src="https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExcGt2MTZzbmZydGVwZ3UybThwaXhiY3BjNXJha2huZTRwNTNsangyNyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/EADTT88AK7YUNY7qaq/giphy.gif" >`,
            didOpen: () => Swal.showLoading()
        });

        const response = await fetch(GOOGLE_SHEET_URL);
        const data = await response.json();

        if (data && Object.keys(data).length > 0) {
            appData = { ...appData, ...data };
            applyDataToUI();
        }
        Swal.close();
    } catch (e) {
        console.error("ໂຫຼດຂໍ້ມູນຈາກ Google Sheet ບໍ່ໄດ້:", e);
        Swal.close();
    }
}

// ບັນທຶກຂໍ້ມູນ
async function saveDataToSheet(newData) {
    try {
        Swal.fire({ title: 'ກຳລັງບັນທຶກຂໍ້ມູນ...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        await fetch(GOOGLE_SHEET_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newData)
        });

        appData = newData;
        applyDataToUI();

        Swal.fire({ icon: 'success', title: 'ບັນທຶກລົງ Google Sheet ສຳເລັດ!', timer: 2000, showConfirmButton: false });
    } catch (e) {
        Swal.fire({ icon: 'error', title: 'ເກີດຂໍ້ຜິດພາດ!', text: e.message });
    }
}

// ລົບຂໍ້ມູນທັງໝົດ
async function deleteDataFromSheet() {
    const confirmDelete = await Swal.fire({
        title: '⚠️ ທ່ານຕ້ອງການລົບຂໍ້ມູນທັງໝົດແທ້ບໍ?',
        text: "ຂໍ້ມູນທັງໝົດຈະຖືກລົບອອກ (PIN ຈະກັບໄປເປັນ 123456 / 676767)!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'ລົບຂໍ້ມູນ!',
        cancelButtonText: 'ຍົກເລີກ'
    });

    if (confirmDelete.isConfirmed) {
        try {
            Swal.fire({ title: 'ກຳລັງລົບ...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

            await fetch(GOOGLE_SHEET_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete' })
            });

            localStorage.removeItem('user_pin');
            localStorage.removeItem('admin_pin');
            correct_pin = "123456";
            admin_pin = "676767";

            location.reload();
        } catch (e) {
            Swal.fire({ icon: 'error', title: 'ເກີດຂໍ້ຜິດພາດ!', text: e.message });
        }
    }
}

// ປ່ຽນ PIN Modal
async function changePinModal() {
    const { value: formValues } = await Swal.fire({
        title: '🔑 ປ່ຽນລະຫັດ PIN',
        html: `
            <div style="text-align: left; font-size: 13px;">
                <label><b>1. User PIN:</b></label>
                <input id="swal-new-user-pin" class="swal2-input" type="number" value="${correct_pin}" style="margin: 5px 0 15px 0; height: 35px;">
                <label><b>2. Admin PIN:</b></label>
                <input id="swal-new-admin-pin" class="swal2-input" type="number" value="${admin_pin}" style="margin: 5px 0 10px 0; height: 35px;">
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'ບັນທຶກ',
        preConfirm: () => {
            const newUserPin = document.getElementById('swal-new-user-pin').value.trim();
            const newAdminPin = document.getElementById('swal-new-admin-pin').value.trim();
            if (newUserPin.length !== 6 || newAdminPin.length !== 6) {
                Swal.showValidationMessage('ກະລຸນາໃສ່ PIN 6 ຕົວເລກ!');
                return false;
            }
            return { newUserPin, newAdminPin };
        }
    });

    if (formValues) {
        correct_pin = String(formValues.newUserPin);
        admin_pin = String(formValues.newAdminPin);
        localStorage.setItem('user_pin', correct_pin);
        localStorage.setItem('admin_pin', admin_pin);
        saveDataToSheet({ ...appData, user_pin: correct_pin, admin_pin: admin_pin });
    }
}

// 2. ສະແດງຂໍ້ມູນລົງ Interface UI (ອັບເດດຂໍ້ຄວາມທຸກຈຸດ)
function applyDataToUI() {
    if (appData.user_pin) correct_pin = String(appData.user_pin);
    if (appData.admin_pin) admin_pin = String(appData.admin_pin);

    // Slide 1
    const s1_title = document.querySelector('.slide:nth-child(1) h2');
    if (s1_title && appData.s1_title) s1_title.textContent = appData.s1_title;

    // Slide 2
    const s2_h2 = document.querySelector('.slide:nth-child(2) .con_title h2');
    const s2_h3 = document.querySelector('.slide:nth-child(2) .con_title h3');
    const s2_p = document.querySelector('.slide:nth-child(2) .con_title p');
    if (s2_h2 && appData.s2_h2) s2_h2.textContent = appData.s2_h2;
    if (s2_h3 && appData.s2_h3) s2_h3.textContent = appData.s2_h3;
    if (s2_p && appData.s2_p) s2_p.childNodes[0].nodeValue = appData.s2_p + " ";

    // Dynamic Header Slide 3 ຫາ 13 (.ap-title h2)
    for (let i = 3; i <= 13; i++) {
        const headerElem = document.querySelector(`.slide:nth-child(${i}) .ap-title h2`);
        if (headerElem && appData[`s${i}_header`]) {
            headerElem.textContent = appData[`s${i}_header`];
        }
    }

    // Video Slide 3
    const videoElem = document.querySelector('.con-video');
    const iframeElem = document.querySelector('.con-iframe');
    if (appData.videoSrc) {
        const youtubeEmbedUrl = getYouTubeEmbedUrl(appData.videoSrc);
        if (youtubeEmbedUrl) {
            if (videoElem) videoElem.style.display = "none";
            if (iframeElem) { iframeElem.src = youtubeEmbedUrl; iframeElem.style.display = "block"; }
        } else {
            if (iframeElem) { iframeElem.style.display = "none"; iframeElem.src = ""; }
            if (videoElem) { videoElem.src = appData.videoSrc; videoElem.style.display = "block"; videoElem.load(); }
        }
    }

    // Slide 4 Main Card
    const s4_h1 = document.querySelector('.slide:nth-child(4) .title-main-h1');
    const s4_p = document.querySelector('.slide:nth-child(4) .title-main-p');
    if (s4_h1 && appData.s4_h1) s4_h1.textContent = appData.s4_h1;
    if (s4_p && appData.s4_p) s4_p.textContent = appData.s4_p;

    // Slide 5-13 Top/Bottom Moment Text
    for (let i = 5; i <= 13; i++) {
        const topText = document.querySelector(`.slide:nth-child(${i}) .title-moment-top`);
        const botText = document.querySelector(`.slide:nth-child(${i}) .title-moment-bottom`);
        if (topText && appData[`s${i}_top`]) topText.textContent = appData[`s${i}_top`];
        if (botText && appData[`s${i}_bottom`]) botText.textContent = appData[`s${i}_bottom`];
    }

    // Slide 14 Main Card
    const s14_h1 = document.querySelector('.slide:nth-child(14) .title-main-h1');
    const s14_p = document.querySelector('.slide:nth-child(14) .title-main-p');
    if (s14_h1 && appData.s14_h1) s14_h1.textContent = appData.s14_h1;
    if (s14_p && appData.s14_p) s14_p.textContent = appData.s14_p;

    // ຮູບ 1-41
    for (let i = 1; i <= 41; i++) {
        const imgElem = document.querySelector(`.img${i}`);
        if (imgElem && appData[`img${i}`]) {
            imgElem.src = appData[`img${i}`];
        }
    }
}

// Swipe Control
card.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; });
card.addEventListener('touchend', (e) => { endX = e.changedTouches[0].clientX; handleSwipe(); });

function handleSwipe() {
    const threshold = 90;
    if (startX - endX > threshold) nextSlide();
    else if (endX - startX > threshold) prevSlide();
}

function updateSlide(index) {
    if (index < 0 || index >= slides.length) return;
    if (index > 1 && !isPinUnlocked) {
        Swal.fire({ icon: "warning", title: "ກະລຸນາໃສ່ລະຫັດ PIN ໃຫ້ຖືກຕ້ອງກ່ອນ!" });
        return;
    }
    currentIndex = index;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === currentIndex));
    fills.forEach((fill, i) => fill.style.width = i <= currentIndex ? '100%' : '0%');
}

function nextSlide() { if (currentIndex < slides.length - 1) updateSlide(currentIndex + 1); }
function prevSlide() { if (currentIndex > 0) updateSlide(currentIndex - 1); }
function backSilde() { updateSlide(0); }

// PIN Control
let inputPin = [];
function pressNum(num) { if (inputPin.length < 6) { inputPin.push(num); updatedisplay(); } }
function updatedisplay() {
    for (let i = 0; i < 6; i++) {
        const box = document.getElementById(`b${i}`);
        if (box) {
            box.textContent = i < inputPin.length ? inputPin[i] : "";
            box.style.border = i < inputPin.length ? "2px solid pink" : "2px solid #cfcfcf";
        }
    }
}
function clearPin() { inputPin = []; updatedisplay(); }
function backspace() { inputPin.pop(); updatedisplay(); }

function checkPin() {
    const enteredPin = String(inputPin.join(""));
    if (enteredPin === String(correct_pin)) {
        setTimeout(() => { clearPin(); effectPaper(); isPinUnlocked = true; nextSlide(); }, 300);
    } else if (enteredPin === String(admin_pin)) {
        setTimeout(() => { clearPin(); openAdminModal(); }, 300);
    } else {
        setTimeout(() => { clearPin(); Swal.fire({ icon: "error", title: "ລະຫັດຜິດ..." }); }, 300);
    }
}

function compressImage(file, callback) {
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement('canvas');
            let width = img.width, height = img.height, max_size = 400;
            if (width > height) { if (width > max_size) { height *= max_size / width; width = max_size; } }
            else { if (height > max_size) { width *= max_size / height; height = max_size; } }
            canvas.width = width; canvas.height = height;
            canvas.getContext('2d').drawImage(img, 0, 0, width, height);
            callback(canvas.toDataURL('image/jpeg', 0.6));
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// 3. Admin Modal (ໃຫ້ປ່ຽນຂໍ້ຄວາມໄດ້ຄົບທຸກ Header, Body, ຂໍ້ຄວາມ, ແລະ ຮູບ 1-41)
function openAdminModal() {
    // Generate ຂໍ້ຄວາມ Slide 5 - 13
    let momentTextHTML = '';
    for (let s = 5; s <= 13; s++) {
        momentTextHTML += `
            <h4 style="color: #ff4757; margin: 10px 0 5px 0;">--- Slide ${s} ---</h4>
            <label><b>ຫົວຂໍ້ໃຫຍ່ (Header):</b></label>
            <input id="swal-s${s}-header" class="swal2-input" value="${appData[`s${s}_header`] || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
            <label><b>ຂໍ້ຄວາມເທິງ:</b></label>
            <input id="swal-s${s}-top" class="swal2-input" value="${appData[`s${s}_top`] || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
            <label><b>ຂໍ້ຄວາມລຸ່ມ:</b></label>
            <input id="swal-s${s}-bottom" class="swal2-input" value="${appData[`s${s}_bottom`] || ''}" style="margin: 3px 0 8px 0; height: 30px; font-size: 12px;">
        `;
    }

    // Generate ຮູບ 1 - 41
    let imgInputsHTML = '';
    for (let i = 1; i <= 41; i++) {
        imgInputsHTML += `
            <div style="margin-bottom: 8px; border-bottom: 1px dashed #ccc; padding-bottom: 5px;">
                <label><b>ຮູບທີ ${i}:</b></label> 
                ${appData[`img${i}`] ? `<span style="color: green;">(ມີຮູບ)</span>` : ''}<br>
                <input type="file" id="file-img${i}" accept="image/*" style="font-size: 11px;">
                ${appData[`img${i}`] ? `<button type="button" onclick="clearSpecificItem('img${i}')" style="background:#ff4d4d; color:white; border:none; border-radius:3px; font-size:10px; padding:2px 5px; cursor:pointer;">ລົບ</button>` : ''}
            </div>
        `;
    }

    Swal.fire({
        title: '⚙️ ຈັດການຂໍ້ມູນ (Admin)',
        width: '90%',
        html: `
            <div style="text-align: left; font-size: 12px; max-height: 60vh; overflow-y: auto; padding-right: 5px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <button type="button" id="btn-change-pin" style="background:#ffa502; color:white; border:none; padding:6px; border-radius:5px; font-size:11px;">🔑 ປ່ຽນ PIN</button>
                    <button type="button" id="btn-delete-all" style="background:#ff4757; color:white; border:none; padding:6px; border-radius:5px; font-size:11px;">🗑️ ລົບຂໍ້ມູນ</button>
                </div>

                <h4 style="color: #ff4757; margin-bottom: 5px;">--- Slide 1 (ໜ້າທຳອິດ) ---</h4>
                <label><b>ຫົວຂໍ້:</b></label>
                <input id="swal-s1-title" class="swal2-input" value="${appData.s1_title || ''}" style="margin: 3px 0 8px 0; height: 30px; font-size: 12px;">

                <h4 style="color: #ff4757; margin-bottom: 5px;">--- Slide 2 (ໜ້າລະຫັດ PIN) ---</h4>
                <label><b>ຫົວຂໍ້ 1:</b></label>
                <input id="swal-s2-h2" class="swal2-input" value="${appData.s2_h2 || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
                <label><b>ຫົວຂໍ້ 2:</b></label>
                <input id="swal-s2-h3" class="swal2-input" value="${appData.s2_h3 || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
                <label><b>ຂໍ້ຄວາມລຸ່ມ:</b></label>
                <input id="swal-s2-p" class="swal2-input" value="${appData.s2_p || ''}" style="margin: 3px 0 8px 0; height: 30px; font-size: 12px;">

                <h4 style="color: #ff4757; margin-bottom: 5px;">--- Slide 3 (ວິດີໂອ / YouTube) ---</h4>
                <label><b>ຫົວຂໍ້ໃຫຍ່ (Header):</b></label>
                <input id="swal-s3-header" class="swal2-input" value="${appData.s3_header || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
                <label><b>1. ເລືອກວິດີໂອ:</b></label><input type="file" id="file-video" accept="video/*" style="font-size: 11px;"><br>
                <label><b>2. ຫຼື ໃສ່ Link YouTube:</b></label>
                <input id="swal-video-url" class="swal2-input" value="${appData.videoSrc && !appData.videoSrc.startsWith('blob:') ? appData.videoSrc : ''}" style="margin: 3px 0 8px 0; height: 30px; font-size: 12px;">

                <h4 style="color: #ff4757; margin: 10px 0 5px 0;">--- Slide 4 ---</h4>
                <label><b>ຫົວຂໍ້ໃຫຍ່ (Header):</b></label>
                <input id="swal-s4-header" class="swal2-input" value="${appData.s4_header || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
                <label><b>ຫົວຂໍ້:</b></label>
                <input id="swal-s4-h1" class="swal2-input" value="${appData.s4_h1 || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
                <label><b>ຂໍ້ຄວາມ:</b></label>
                <input id="swal-s4-p" class="swal2-input" value="${appData.s4_p || ''}" style="margin: 3px 0 8px 0; height: 30px; font-size: 12px;">

                ${momentTextHTML}

                <h4 style="color: #ff4757; margin: 10px 0 5px 0;">--- Slide 14 (ໜ້າສຸດທ້າຍ) ---</h4>
                <label><b>ຫົວຂໍ້:</b></label>
                <input id="swal-s14-h1" class="swal2-input" value="${appData.s14_h1 || ''}" style="margin: 3px 0 5px 0; height: 30px; font-size: 12px;">
                <label><b>ຂໍ້ຄວາມ:</b></label>
                <input id="swal-s14-p" class="swal2-input" value="${appData.s14_p || ''}" style="margin: 3px 0 8px 0; height: 30px; font-size: 12px;">

                <h4 style="color: #ff4757; margin: 15px 0 5px 0;">--- ເລືອກຮູບພາບ (1 - 41) ---</h4>
                ${imgInputsHTML}
            </div>
        `,
        didOpen: () => {
            document.getElementById('btn-delete-all').addEventListener('click', deleteDataFromSheet);
            document.getElementById('btn-change-pin').addEventListener('click', changePinModal);
        },
        showCancelButton: true,
        confirmButtonText: 'ບັນທຶກ & ອັບເດດ',
        preConfirm: async () => {
            const newData = {
                user_pin: correct_pin,
                admin_pin: admin_pin,
                s1_title: document.getElementById('swal-s1-title').value,
                s2_h2: document.getElementById('swal-s2-h2').value,
                s2_h3: document.getElementById('swal-s2-h3').value,
                s2_p: document.getElementById('swal-s2-p').value,
                s3_header: document.getElementById('swal-s3-header').value,
                s4_header: document.getElementById('swal-s4-header').value,
                s4_h1: document.getElementById('swal-s4-h1').value,
                s4_p: document.getElementById('swal-s4-p').value,
                s14_h1: document.getElementById('swal-s14-h1').value,
                s14_p: document.getElementById('swal-s14-p').value,
            };

            for (let s = 5; s <= 13; s++) {
                newData[`s${s}_header`] = document.getElementById(`swal-s${s}-header`).value;
                newData[`s${s}_top`] = document.getElementById(`swal-s${s}-top`).value;
                newData[`s${s}_bottom`] = document.getElementById(`swal-s${s}-bottom`).value;
            }

            const videoInput = document.getElementById('file-video');
            const videoUrlInput = document.getElementById('swal-video-url').value;
            if (videoInput && videoInput.files[0]) {
                newData.videoSrc = URL.createObjectURL(videoInput.files[0]);
            } else if (videoUrlInput) {
                newData.videoSrc = videoUrlInput;
            } else {
                newData.videoSrc = appData.videoSrc || "";
            }

            // ດຶງຮູບ 1 - 41
            for (let i = 1; i <= 41; i++) {
                const fileInput = document.getElementById(`file-img${i}`);
                if (fileInput && fileInput.files[0]) {
                    const base64Img = await new Promise((resolve) => compressImage(fileInput.files[0], resolve));
                    newData[`img${i}`] = base64Img;
                } else {
                    newData[`img${i}`] = appData[`img${i}`] || "";
                }
            }
            return newData;
        }
    }).then((result) => {
        if (result.isConfirmed) {
            saveDataToSheet(result.value);
        }
    });
}

function clearSpecificItem(key) {
    appData[key] = "";
    applyDataToUI();
    saveDataToSheet(appData);
    setTimeout(openAdminModal, 1000);
}

function effectPaper() {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
}

function createHeart() {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.style.zIndex = ['0', '1'][Math.floor(Math.random() * 2)];
    heart.innerText = ['💖', '💗', '🌸', '✨', '💕'][Math.floor(Math.random() * 5)];
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = Math.random() * 2 + 3 + 's';
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 4000);
}

// Lightbox Modal
document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("imageModal");
    const modalImg = document.getElementById("modalImage");
    const closeBtn = document.querySelector(".close-modal");

    document.querySelectorAll(".moment-img img:not(.img6)").forEach(img => {
        img.addEventListener("click", function (e) {
            e.stopPropagation();
            if (this.src && this.src !== window.location.href) {
                modal.style.display = "flex";
                modalImg.src = this.src;
            }
        });
    });

    if (closeBtn) closeBtn.addEventListener("click", () => modal.style.display = "none");
});

loadSavedData();
updateSlide(0);
setInterval(createHeart, 300);