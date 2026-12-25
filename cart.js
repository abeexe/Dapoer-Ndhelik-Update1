const CART_KEY = "keranjang-ndhelik";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) {}

// ===== ATURAN ONGKIR (silakan sesuaikan) =====
const PUSAT_KOTA = [-7.8713, 111.4625]; // kira-kira Alun-alun Ponorogo
const RADIUS_KOTA_KM = 3;               // batas "Ponorogo kota"
const ONGKIR_KOTA = 10000;
const ONGKIR_PER_KM = 5000;

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const total = () => cart.reduce((t, i) => t + i.price * i.qty, 0);
const save = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} };

// Jarak garis lurus antara dua titik (km)
function jarakKm([a, b], [c, d]) {
    const r = x => x * Math.PI / 180;
    const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
}
const hitungOngkir = km => ONGKIR_KOTA + Math.ceil(Math.max(0, km - RADIUS_KOTA_KM)) * ONGKIR_PER_KM;

// Pilihan tambahan sesuai isi menu
function options(name, desc) {
    const o = [];
    if (desc.includes("Nasi Putih/Tiwul")) o.push(["Nasi", ["Putih", "Tiwul"]]);
    if (desc.includes("Es Teh/Jeruk")) o.push(["Minum", ["Es Teh", "Es Jeruk"]]);
    if (desc.includes("Jus Jambu")) o.push(["Jus", ["Jambu Merah", "Semangka", "Melon"]]);
    if (name.includes("Goreng / Bakar")) o.push(["Masak", ["Goreng", "Bakar"]]);
    if (/^(Milo|Jeruk|Teh)$/.test(name)) o.push(["Sajian", ["Es", "Hangat"]]);
    return o;
}

document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("beforeend", `
        <button class="cart-btn" id="cartBtn"></button>
        <div class="cart-overlay" id="cartBox" hidden>
            <div class="cart-panel">
                <div class="cart-head"><h3>Keranjang Saya</h3><button data-act="close">Tutup</button></div>
                <div id="cartList"></div>
                             <div class="cart-total"><span>Total</span><span id="cartTotal"></span></div>
                <input id="buyer" type="text" placeholder="Nama pemesan (wajib)" required>
                <input id="phone" type="tel" placeholder="Nomor WhatsApp (wajib), mis. 081234567890">
                 <select id="type"><option>Reservasi</option><option>Bawa pulang</option><option>Diantar</option></select>
                <input id="time" placeholder="Hari & jam, mis. Sabtu 12.00">
                <input id="people" type="number" min="1" placeholder="Jumlah orang">
                <input id="place" placeholder="Tempat yang diinginkan, mis. dekat jendela">
                <div id="delivery" hidden>
                    <p><small>Ketuk peta di titik rumahmu.</small></p>
                    <button data-act="gps">📍 Lokasi saya</button>
                    <div id="map" style="height:240px;margin-top:8px;border-radius:12px"></div>
                    <p id="fee"><small>Lokasi belum dipilih.</small></p>
                    <textarea id="address" placeholder="No. rumah, RT/RW, dan patokan"></textarea>
                </div>
                <textarea id="orderNote" placeholder="Catatan tambahan"></textarea>
                <button class="buy" data-act="photo">📤 Kirim Foto ke Admin (Otomatis)</button><button class="more" data-act="wa">💬 Buka Chat WA (Teks Saja)</button>
                <small>Pilih WhatsApp, lalu kontak Dapoer Ndhelik (0856-0280-8948).</small>
                <button class="more" data-act="more">+ Tambah menu lain</button>
                <button class="more" data-act="clear">Kosongkan keranjang</button>
            </div>
        </div>`);

    const $ = id => document.getElementById(id);
    const box = $("cartBox");
    let map, pin, lokasi, km = 0, alamatPeta = "";
    const ongkir = () => $("type").value === "Diantar" && lokasi ? hitungOngkir(km) : 0;
    const mapsLink = () => `https://maps.google.com/?q=${lokasi[0].toFixed(6)},${lokasi[1].toFixed(6)}`;

    function pilihLokasi(lat, lng) {
        lokasi = [lat, lng];
        km = jarakKm(PUSAT_KOTA, lokasi);
        if (map) {
            if (pin) pin.setLatLng(lokasi);
            else pin = L.circleMarker(lokasi, { radius: 10, color: "#b3261e", fillOpacity: .8 }).addTo(map);
        }
        const info = `Jarak ±${km.toFixed(1)} km. Estimasi ongkir ${formatRupiah(hitungOngkir(km))}`;
        $("fee").textContent = `${info}. Mencari alamat...`;
        alamatPeta = "";
        render();

        const titik = lokasi;
        const selesai = alamat => {
            if (titik !== lokasi) return; // pembeli sudah pindah titik
            alamatPeta = alamat;
            $("fee").textContent = `${info}. Alamat: ${alamat}`;
        };
        fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=id&lat=${lat}&lon=${lng}`)
            .then(r => r.ok ? r.json() : Promise.reject())
            .then(d => selesai(d.display_name || "Tidak terbaca, lihat titik peta"))
            .catch(() => selesai("Tidak terbaca, lihat titik peta"));
    }

    function bukaPeta() {
        if (!window.L) return;
        if (!map) {
            map = L.map("map").setView(PUSAT_KOTA, 13);
            L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
            map.on("click", e => pilihLokasi(e.latlng.lat, e.latlng.lng));
        }
        setTimeout(() => map.invalidateSize(), 100);
    }

    function gps() {
        if (!navigator.geolocation) return alert("HP ini tidak mendukung deteksi lokasi.");
        navigator.geolocation.getCurrentPosition(p => {
            pilihLokasi(p.coords.latitude, p.coords.longitude);
            if (map) map.setView(lokasi, 16);
        }, () => alert("Lokasi tidak terbaca. Izinkan akses lokasi atau ketuk peta."), { enableHighAccuracy: true });
    }

    function render() {
        const count = cart.reduce((t, i) => t + i.qty, 0);
        $("cartBtn").textContent = `🛒 Keranjang (${count})`;
        $("cartTotal").textContent = formatRupiah(total() + ongkir());
        $("cartList").innerHTML = cart.length ? cart.map((i, n) => `
            <div class="cart-item" data-n="${n}">
                <div class="cart-line"><strong>${esc(i.name)}</strong><span>${formatRupiah(i.price * i.qty)}</span></div>
                ${i.opts.map(([label, list], k) => `
                    <select data-k="${k}" aria-label="${label}">
                        ${list.map(v => `<option value="${v}" ${i.pick[k] === v ? "selected" : ""}>${label}: ${v}</option>`).join("")}
                    </select>`).join("")}
                <input data-note placeholder="Catatan, mis. sambal dipisah" value="${esc(i.note)}">
                <div class="qty">
                    <button data-act="minus">−</button><b>${i.qty}</b><button data-act="plus">+</button>
                    <button data-act="copy">Varian lain</button><button data-act="del">Hapus</button>
                </div>
            </div>`).join("") : "<p>Keranjang masih kosong.</p>";
        save();
    }

    // Ubah tombol "Pesan" menjadi "+ Keranjang"
    document.querySelectorAll(".item").forEach(el => {
        const sheetTitle = el.closest(".sheet").querySelector(".sheet-title").textContent;
        let name = el.querySelector(".item-name").textContent;
        const desc = el.querySelector(".desc")?.textContent || "";
        const price = +el.querySelector(".price").textContent.replace(/\D/g, "");
        const opts = options(name, desc);
        if (sheetTitle.startsWith("Paket Premium")) name += " (Premium)";
        if (sheetTitle.startsWith("Paket Single")) name += " (Single)";

        const btn = document.createElement("button");
        btn.className = "order";
        btn.textContent = "+ Keranjang";
        btn.onclick = () => {
            const pick = opts.map(o => o[1][0]);
            const same = cart.find(i => i.name === name && !i.note && i.pick.join() === pick.join());
            if (same) same.qty++;
            else cart.push({ name, price, opts, pick, qty: 1, note: "" });
            render();
            btn.textContent = "✓ Ditambahkan";
            setTimeout(() => btn.textContent = "+ Keranjang", 1000);
        };
        el.querySelector(".order").replaceWith(btn);
    });

       function order() {
        const val = id => $(id).value.trim().replace(/\n/g, ", ");
        const o = {
            buyer: val("buyer"), phone: val("phone").replace(/[\s-]/g, ""),
            type: val("type"), time: val("time"),
            people: val("people"), place: val("place"), address: val("address"), note: val("orderNote"),
            date: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })
        };
        if (!cart.length) return alert("Keranjang masih kosong.");
        if (!o.buyer) return alert("Isi nama pemesan dulu ya.");
        if (!/^(\+62|62|0)8\d{7,12}$/.test(o.phone)) return alert("Isi nomor WhatsApp yang benar, mis. 081234567890.");
        if (!o.time) return alert("Isi hari dan jamnya dulu ya.");
        if (o.type === "Reservasi" && !(+o.people >= 1)) return alert("Isi jumlah orang dulu ya.");
        if (o.type === "Diantar" && !lokasi) return alert("Pilih lokasi di peta dulu ya.");
        if (o.type === "Diantar" && !alamatPeta) return alert("Alamat masih dicari, tunggu sebentar ya.");
        if (o.type === "Diantar" && !o.address) return alert("Isi nomor rumah atau patokan dulu ya.");
        if (o.type !== "Reservasi") o.people = o.place = "";
        if (o.type !== "Diantar") o.address = "";
        return o;
    }

    const info = o => {
        const antar = o.type === "Diantar";
        return [
            ["Nama", o.buyer], ["No. WhatsApp", o.phone], ["Jenis", o.type],
            [o.type === "Reservasi" ? "Datang" : antar ? "Diantar jam" : "Diambil", o.time],
            ["Jumlah orang", o.people], ["Tempat", o.place],
            ["Alamat sesuai peta", antar ? alamatPeta : ""],
            ["Detail / patokan", o.address],
            ["Titik peta", antar ? `${lokasi[0].toFixed(6)}, ${lokasi[1].toFixed(6)}` : ""],
            ["Jarak", antar ? `±${km.toFixed(1)} km dari pusat kota` : ""],
            ["Catatan", o.note], ["Dipesan", o.date]
        ].filter(x => x[1]);
    };

    // Membuat gambar rincian pesanan
    function receipt(o) {
        const W = 720, P = 40;
        const c = document.createElement("canvas");
        const x = c.getContext("2d");
        const rows = [];
        const wrap = (text, size, bold, right = "") => {
            x.font = `${bold ? "bold " : ""}${size}px sans-serif`;
            const max = W - P * 2 - (right ? 180 : 0);
            let cur = "";
            const out = [];
            for (const ch of String(text)) {
                if (x.measureText(cur + ch).width > max) {
                    const cut = cur.lastIndexOf(" ");
                    out.push(cut > 0 ? cur.slice(0, cut) : cur);
                    cur = (cut > 0 ? cur.slice(cut + 1) : "") + ch;
                } else cur += ch;
            }
            out.push(cur);
            out.forEach((t, n) => rows.push({ t, size, bold, right: n ? "" : right }));
        };
        const rule = () => rows.push({ rule: true, size: 16 });
        info(o).forEach(([k, v]) => wrap(`${k}: ${v}`, 24));
        rule();
        cart.forEach((i, n) => {
            wrap(`${n + 1}. ${i.name}`, 26, true, formatRupiah(i.price * i.qty));
            wrap(`${i.qty} x ${formatRupiah(i.price)}`, 22);
            i.opts.forEach(([label], k) => wrap(`${label}: ${i.pick[k]}`, 22));
            if (i.note) wrap(`Catatan: ${i.note}`, 22);
            rule();
        });
        if (o.type === "Diantar") {
            wrap("Subtotal", 24, false, formatRupiah(total()));
            wrap("Estimasi ongkir", 24, false, formatRupiah(ongkir()));
        }
        wrap("TOTAL", 32, true, formatRupiah(total() + ongkir()));

        c.width = W;
        c.height = 150 + rows.reduce((h, r) => h + r.size * 1.5, 0) + P;
        x.fillStyle = "#FFFDF9"; x.fillRect(0, 0, W, c.height);
        x.fillStyle = "#4A3426"; x.fillRect(0, 0, W, 112);
        x.fillStyle = "#FFFDF9"; x.textAlign = "center";
        x.font = "bold 36px sans-serif"; x.fillText("Dapoer Ndhe’lik", W / 2, 54);
        x.font = "22px sans-serif";
        x.fillText(o.type === "Reservasi" ? "Rincian Reservasi" : "Rincian Pesanan", W / 2, 90);
        let y = 140;
        rows.forEach(r => {
            y += r.size * 1.5;
            if (r.rule) { x.fillStyle = "#B8935A"; x.fillRect(P, y - 12, W - P * 2, 2); return; }
            x.fillStyle = "#4A3426";
            x.font = `${r.bold ? "bold " : ""}${r.size}px sans-serif`;
            x.textAlign = "left"; x.fillText(r.t, P, y - 8);
            x.textAlign = "right"; x.fillText(r.right, W - P, y - 8);
        });
        return c;
    }

           // ===== FUNGSI 1: Kirim foto + teks langsung ke admin via Web Share =====
    function kirimFotoKeAdmin() {
        const o = order();
        if (!o) return;

        const dataUrl = receipt(o).toDataURL("image/png");
        if (!dataUrl || dataUrl.length < 100) {
            alert("Gagal membuat gambar nota. Coba lagi.");
            return;
        }

        const data = atob(dataUrl.split(",")[1]);
        const file = new File(
            [Uint8Array.from(data, ch => ch.charCodeAt(0))],
            "pesanan-ndhelik.png",
            { type: "image/png" }
        );

        const link = o.type === "Diantar" ? mapsLink() : "";
        const pesan = [
            "Halo Dapoer Ndhelik, saya mau pesan:",
            `Nama: ${o.buyer}`,
            `No. WA: ${o.phone}`,
            `Jenis: ${o.type}`,
            `Waktu: ${o.time}`,
            o.people ? `Jumlah orang: ${o.people}` : "",
            o.address ? `Alamat: ${o.address}` : "",
            link ? `Lokasi: ${link}` : "",
            "Foto nota terlampir."
        ].filter(Boolean).join("\n");

        // Cek dukungan Web Share API dengan file
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({
                files: [file],
                text: pesan
            }).then(() => {
                // Share sukses → user sudah pilih WhatsApp, foto + teks terkirim
            }).catch(err => {
                if (err.name === "AbortError") return; // user batal
                // Share gagal → fallback ke wa.me
                alert("Share gagal. Membuka WhatsApp dengan teks saja — silakan lampirkan foto nota secara manual.");
                window.location.href = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan)}`;
            });
            return;
        }

        // Fallback: browser tidak dukung file share (desktop / browser lama)
        alert("Browser ini belum mendukung kirim foto otomatis. Foto nota akan diunduh — silakan lampirkan manual di chat WhatsApp.");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        window.location.href = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan)}`;
    }

    // ===== FUNGSI 2: Buka chat WA dengan teks saja (fallback manual) =====
    function bukaChatWA() {
        const o = order();
        if (!o) return;

        const link = o.type === "Diantar" ? mapsLink() : "";
        const pesan = [
            "Halo Dapoer Ndhelik, saya mau pesan:",
            `Nama: ${o.buyer}`,
            `No. WA: ${o.phone}`,
            `Jenis: ${o.type}`,
            `Waktu: ${o.time}`,
            o.people ? `Jumlah orang: ${o.people}` : "",
            o.address ? `Alamat: ${o.address}` : "",
            link ? `Lokasi: ${link}` : ""
        ].filter(Boolean).join("\n");

        window.location.href = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan)}`;
    }

    $("cartBtn").onclick = () => {
        box.hidden = false;
        if ($("type").value === "Diantar") bukaPeta();
    };
    $("type").onchange = () => {
        const type = $("type").value;
        $("people").hidden = $("place").hidden = type !== "Reservasi";
        $("delivery").hidden = type !== "Diantar";
        if (type === "Diantar") bukaPeta();
        render();
    };

    box.addEventListener("click", e => {
        if (e.target === box) box.hidden = true;
        const act = e.target.dataset.act;
        if (!act) return;
        const n = +e.target.closest(".cart-item")?.dataset.n;
        if (act === "close") box.hidden = true;
        if (act === "more") { box.hidden = true; goToSlide("buku"); }
        if (act === "gps") return gps();
        if (act === "photo") return kirimFotoKeAdmin();
        if (act === "wa") return bukaChatWA();
        if (act === "plus") cart[n].qty++;
        if (act === "minus" && cart[n].qty > 1) cart[n].qty--;
        if (act === "del") cart.splice(n, 1);
        if (act === "copy") cart.splice(n + 1, 0, { ...cart[n], pick: [...cart[n].pick], qty: 1, note: "" });
        if (act === "clear" && confirm("Kosongkan keranjang?")) cart = [];
        render();
    });

    box.addEventListener("input", e => {
        const row = e.target.closest(".cart-item");
        if (!row) return;
        const item = cart[+row.dataset.n];
        if (e.target.dataset.k) item.pick[+e.target.dataset.k] = e.target.value;
        if ("note" in e.target.dataset) item.note = e.target.value;
        save();
    });

    window.addEventListener("hashchange", () => { box.hidden = true; });
    render();
});