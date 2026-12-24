const CART_KEY = "keranjang-ndhelik";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) {}

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const total = () => cart.reduce((t, i) => t + i.price * i.qty, 0);
const save = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} };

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
                <small>Belum termasuk ongkos kirim.</small>
                <input id="buyer" placeholder="Nama pemesan">
                <select id="type"><option>Makan di tempat</option><option>Bawa pulang</option><option>Diantar</option></select>
                <textarea id="address" placeholder="Alamat lengkap" hidden></textarea>
                <textarea id="orderNote" placeholder="Catatan pesanan, mis. diambil jam 12"></textarea>
                <button class="buy" data-act="buy">Beli lewat WhatsApp</button>
                <button class="more" data-act="photo">Kirim foto rincian</button>
                <small>Untuk foto: pilih WhatsApp, lalu kontak Dapoer Ndhelik (0856-0280-8948).</small>
                <button class="more" data-act="more">+ Tambah menu lain</button>
                <button class="more" data-act="clear">Kosongkan keranjang</button>
            </div>
        </div>`);

    const $ = id => document.getElementById(id);
    const box = $("cartBox");

    function render() {
        const count = cart.reduce((t, i) => t + i.qty, 0);
        $("cartBtn").textContent = `🛒 Keranjang (${count})`;
        $("cartTotal").textContent = formatRupiah(total());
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
        const buyer = $("buyer").value.trim();
        const type = $("type").value;
        const address = $("address").value.trim();
        if (!cart.length) return alert("Keranjang masih kosong.");
        if (!buyer) return alert("Isi nama pemesan dulu ya.");
        if (type === "Diantar" && !address) return alert("Isi alamat pengantaran dulu ya.");
        return { buyer, type, address, note: $("orderNote").value.trim(), date: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) };
    }

    const info = o => [["Nama", o.buyer], ["Jenis", o.type], ["Alamat", o.type === "Diantar" ? o.address : ""], ["Catatan", o.note], ["Waktu", o.date]].filter(x => x[1]);

    function buy() {
        const o = order();
        if (!o) return;
        const line = "━━━━━━━━━━━━━━";
        const items = cart.map((i, n) => [
            `*${n + 1}. ${i.name}*`,
            `    ${i.qty} x ${formatRupiah(i.price)} = ${formatRupiah(i.price * i.qty)}`,
            ...i.opts.map(([label], k) => `    • ${label}: ${i.pick[k]}`),
            i.note ? `    • Catatan: ${i.note}` : ""
        ].filter(Boolean).join("\n"));
        const text = [
            "*PESANAN BARU - DAPOER NDHELIK*", line,
            ...info(o).map(([k, v]) => `*${k}:* ${v}`), line,
            items.join("\n\n"), line,
            `*TOTAL: ${formatRupiah(total())}*`,
            "_Belum termasuk ongkos kirim_"
        ].join("\n");
        location.href = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(text)}`;
    }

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
        wrap("TOTAL", 32, true, formatRupiah(total()));
        wrap("Belum termasuk ongkos kirim", 20);

        c.width = W;
        c.height = 150 + rows.reduce((h, r) => h + r.size * 1.5, 0) + P;
        x.fillStyle = "#FFFDF9"; x.fillRect(0, 0, W, c.height);
        x.fillStyle = "#4A3426"; x.fillRect(0, 0, W, 112);
        x.fillStyle = "#FFFDF9"; x.textAlign = "center";
        x.font = "bold 36px sans-serif"; x.fillText("Dapoer Ndhe’lik", W / 2, 54);
        x.font = "22px sans-serif"; x.fillText("Rincian Pesanan", W / 2, 90);
        let y = 140;
        rows.forEach(r => {
            y += r.size * 1.5;
            x.fillStyle = "#4A3426";
            if (r.rule) { x.fillStyle = "#B8935A"; x.fillRect(P, y - 12, W - P * 2, 2); return; }
            x.font = `${r.bold ? "bold " : ""}${r.size}px sans-serif`;
            x.textAlign = "left"; x.fillText(r.t, P, y - 8);
            x.textAlign = "right"; x.fillText(r.right, W - P, y - 8);
        });
        return c;
    }

    function sendPhoto() {
        const o = order();
        if (!o) return;
        // Dibuat langsung (tanpa menunggu) agar menu "Bagikan" tidak diblokir HP
        const data = atob(receipt(o).toDataURL("image/png").split(",")[1]);
        const file = new File([Uint8Array.from(data, ch => ch.charCodeAt(0))], "pesanan-ndhelik.png", { type: "image/png" });
        const download = () => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(file);
            a.download = file.name;
            a.click();
            alert("Foto pesanan diunduh. Lampirkan di chat WhatsApp Dapoer Ndhelik (0856-0280-8948).");
        };
        if (navigator.canShare?.({ files: [file] })) {
            navigator.share({ files: [file] }).catch(e => { if (e.name !== "AbortError") download(); });
        } else download();
    }

    $("cartBtn").onclick = () => { box.hidden = false; };
    $("type").onchange = () => { $("address").hidden = $("type").value !== "Diantar"; };

    box.addEventListener("click", e => {
        if (e.target === box) box.hidden = true;
        const act = e.target.dataset.act;
        if (!act) return;
        const n = +e.target.closest(".cart-item")?.dataset.n;
        if (act === "close") box.hidden = true;
        if (act === "more") { box.hidden = true; goToSlide("buku"); }
        if (act === "buy") return buy();
        if (act === "photo") return sendPhoto();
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